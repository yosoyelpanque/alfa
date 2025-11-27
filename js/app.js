/* js/app.js */

// --- FUNCIONES DE HARDWARE (CÁMARA Y QR) ---

async function startCamera() {
    if (state.readOnlyMode) return;
    const { cameraStream, uploadContainer, cameraViewContainer } = elements.photo;
    
    stopCamera(); 

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
            const constraints = { video: { facingMode: "environment" } };
            state.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
            cameraStream.srcObject = state.cameraStream;
            uploadContainer.classList.add('hidden');
            cameraViewContainer.classList.remove('hidden');
        } catch (err) {
            showToast('No se pudo acceder a la cámara trasera. Revisa los permisos.', 'error');
            console.error("Error al acceder a la cámara: ", err);
        }
    } else {
        showToast('Tu navegador no soporta el acceso a la cámara.', 'error');
    }
}

function stopCamera() {
    if (state.cameraStream) {
        state.cameraStream.getTracks().forEach(track => track.stop());
        state.cameraStream = null;
    }
}

async function startQrScanner() {
    if (state.readOnlyMode) return;
    elements.qrScannerModal.classList.add('show');
    if (html5QrCode && html5QrCode.isScanning) {
        await html5QrCode.stop();
    }
    html5QrCode = new Html5Qrcode("qr-reader");

    const qrCodeSuccessCallback = (decodedText, decodedResult) => {
        stopQrScanner();
        elements.inventory.searchInput.value = decodedText;
        currentPage = 1;
        filterAndRenderInventory();
        showToast(`Bien con clave ${decodedText} encontrado.`);
        logActivity('Escaneo QR', `Se encontró la clave: ${decodedText}.`);
        changeTab('inventory');
    };

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
    
    html5QrCode.start(
        { facingMode: "environment" }, 
        config,
        qrCodeSuccessCallback
    ).catch(err => {
        showToast('Error al iniciar la cámara. Revisa los permisos.', 'error');
        console.error("Error al iniciar el escaner QR: ", err);
        stopQrScanner();
    });
}

function stopQrScanner() {
    if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(ignore => {
            elements.qrScannerModal.classList.remove('show');
        }).catch(err => {
            elements.qrScannerModal.classList.remove('show');
        });
    } else {
        elements.qrScannerModal.classList.remove('show');
    }
}

// --- FUNCIONES DE POBLADO DE UI (HELPER) ---

function populateAreaSelects() {
    const areasFromInventory = state.inventory.map(item => item.areaOriginal);
    const areasFromUsers = state.resguardantes.map(user => user.area);
    const persistentAreas = state.persistentAreas || [];
    state.areas = [...new Set([...areasFromInventory, ...areasFromUsers, ...persistentAreas])].filter(Boolean).sort();

    [elements.userForm.areaSelect, elements.reports.areaFilter, elements.inventory.areaFilter, elements.editUserModal.areaSelect, elements.adicionales.areaFilter].forEach(select => {
        const selectedValue = select.value;
        const firstOpt = select.id.includes('user-area-select') ? '<option value="">Seleccione</option>' : '<option value="all">Todas</option>';
        select.innerHTML = firstOpt + state.areas.map(area => `<option value="${area}" ${selectedValue === area ? 'selected' : ''}>${state.areaNames[area] || area}</option>`).join('');
        if (selectedValue && !select.querySelector(`option[value="${selectedValue}"]`)) {
            select.value = 'all'; 
        }
    });
}

function populateReportFilters() {
    const areaSelect = elements.reports.areaFilter;
    const userSelect = elements.reports.userFilter;
    const selectedArea = areaSelect.value;

    areaSelect.innerHTML = '<option value="all">Todas las áreas</option>' + 
        state.areas.map(area => `<option value="${area}">${state.areaNames[area] || area}</option>`).join('');
    areaSelect.value = selectedArea; 
    
    let usersToList = state.resguardantes;
    if (selectedArea !== 'all') {
        usersToList = usersToList.filter(user => user.area === selectedArea);
    }

    const selectedUser = userSelect.value; 

    userSelect.innerHTML = '<option value="all">Todos los usuarios</option>' +
        usersToList.sort((a,b) => a.name.localeCompare(b.name)).map(user => `<option value="${user.name}">${user.name}</option>`).join('');
    
    if (usersToList.some(user => user.name === selectedUser)) {
        userSelect.value = selectedUser;
    } else {
        userSelect.value = 'all';
    }
}

function populateAdicionalesFilters() {
    const areaSelect = elements.adicionales.areaFilter;
    const userSelect = elements.adicionales.userFilter;
    const selectedArea = areaSelect.value;
    
    areaSelect.innerHTML = '<option value="all">Todas las áreas</option>' + 
        state.areas.map(area => `<option value="${area}">${state.areaNames[area] || area}</option>`).join('');
    areaSelect.value = selectedArea; 
    
    let usersToList = state.resguardantes;
    if (selectedArea !== 'all') {
        usersToList = usersToList.filter(user => user.area === selectedArea);
    }

    const selectedUser = userSelect.value; 

    userSelect.innerHTML = '<option value="all">Todos los usuarios</option>' +
        usersToList.sort((a,b) => a.name.localeCompare(b.name)).map(user => `<option value="${user.name}">${user.name}</option>`).join('');
    
    if (usersToList.some(user => user.name === selectedUser)) {
        userSelect.value = selectedUser;
    } else {
        userSelect.value = 'all';
    }
}

function populateBookTypeFilter() {
    const bookTypes = [...new Set(state.inventory.map(item => item.listadoOriginal))].filter(Boolean).sort();
    const select = elements.inventory.bookTypeFilter;
    const staticOptions = Array.from(select.querySelectorAll('option[value]:not([value="all"])')).map(opt => opt.value);
    const allTypes = [...new Set([...staticOptions, ...bookTypes])].sort();
    
    select.innerHTML = '<option value="all">Todos los tipos</option>' + 
        allTypes.map(type => `<option value="${type}">${type}</option>`).join('');
}

// --- LÓGICA DEL CROQUIS (LAYOUT) ---

function createShapeOnCanvas(id, x, y, width, height, type = 'location', text = '', imageDataUrl = null, rotation = 0, areaId = null) {
    const canvas = elements.layoutEditor.canvas;
    if (canvas.querySelector(`[data-id="${id}"]`)) return;
    
    const el = document.createElement('div');
    el.className = 'layout-shape layout-on-canvas';
    el.dataset.id = id;
    
    let innerHtml = '';
    let colorDotHtml = ''; 
    let currentAreaId = areaId; 

    if (type === 'location') {
        const user = state.resguardantes.find(u => u.locationWithId === id);
        if (!user) return; 

        currentAreaId = user.area; 
        el.dataset.areaId = currentAreaId; 

        const usersInLoc = state.resguardantes
            .filter(u => u.locationWithId === id)
            .map(u => `<li>${u.name} (Área ${u.area})</li>`)
            .join('');
        const iconClass = getLocationIcon(user.location);
        const areaColor = getAreaColor(currentAreaId);
        colorDotHtml = `<div class="area-color-dot" style="background-color: ${areaColor};"></div>`;

        innerHtml = `<h5><i class="${iconClass} location-icon"></i>${id}</h5><ul>${usersInLoc}</ul>`;
    } 
    else if (type === 'tool') {
        const toolIconClass = { 'arrow': 'fa-solid fa-arrow-up' }[id.split('-')[0]] || 'fa-solid fa-square';
        el.classList.add('tool-shape');
        innerHtml = `<i class="${toolIconClass} tool-icon"></i>`;
        width = width || 50; height = height || 50;
    }
    else if (type === 'note') {
        el.classList.add('tool-note');
        innerHtml = `<textarea class="layout-shape-note-textarea" placeholder="Escribe una nota...">${text}</textarea>`;
        width = width || 200; height = height || 100;
    }
    else if (type === 'text') {
        el.classList.add('tool-text');
        innerHtml = `<textarea class="layout-shape-text-textarea" placeholder="Texto...">${text}</textarea>`;
        width = width || 150; height = height || 40;
    }
    else if (type === 'image') {
        el.classList.add('tool-image');
        if (imageDataUrl) el.style.backgroundImage = `url(${imageDataUrl})`;
        else innerHtml = `<span>Cargando...</span>`; 
        width = width || 300; height = height || 200;
    }

    el.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
    if (width) el.style.width = `${width}px`;
    if (height) el.style.height = `${height}px`;
    
    el.dataset.x = x;
    el.dataset.y = y;
    el.dataset.rotation = rotation; 
    el.dataset.type = type; 
    
    const controlsHtml = `
        <div class="layout-delete-btn" title="Eliminar"><i class="fa-solid fa-xmark"></i></div>
        <div class="layout-rotate-handle" title="Rotar"><i class="fa-solid fa-rotate-right"></i></div>
    `;
    el.innerHTML = colorDotHtml + innerHtml + controlsHtml; 
    canvas.appendChild(el);
    
    if (type === 'note' || type === 'text') { 
        el.querySelector('textarea').addEventListener('input', saveLayoutPositions);
    }
}

function saveLayoutPositions() {
    const currentPageLayout = {};
    document.querySelectorAll('#layout-canvas .layout-on-canvas').forEach(el => {
        const id = el.dataset.id;
        const x = parseFloat(el.dataset.x) || 0;
        const y = parseFloat(el.dataset.y) || 0;
        const width = parseFloat(el.style.width) || 100;
        const height = parseFloat(el.style.height) || 100;
        const type = el.dataset.type;
        const rotation = parseFloat(el.dataset.rotation) || 0;
        
        const itemData = { x, y, width, height, type, rotation };

        if (type === 'note' || type === 'text') itemData.text = el.querySelector('textarea').value;
        if (type === 'image') itemData.imageId = state.layoutImages[id];
        if (type === 'location') itemData.areaId = el.dataset.areaId;
        
        currentPageLayout[id] = itemData;
    });
    state.mapLayout[state.currentLayoutPage] = currentPageLayout;
}

async function loadSavedLayout() {
    const canvas = elements.layoutEditor.canvas;
    canvas.innerHTML = ''; 
    
    if (activeLayoutUrls.length > 0) {
        activeLayoutUrls.forEach(url => URL.revokeObjectURL(url));
        activeLayoutUrls = [];
    }
    
    const layoutData = state.mapLayout[state.currentLayoutPage] || {};
    
    for (const id in layoutData) {
        if (layoutData.hasOwnProperty(id)) {
            const item = layoutData[id];
            let dataUrl = null;
            
            if (item.type === 'image' && item.imageId) {
                try {
                    const blob = await photoDB.getItem('layoutImages', item.imageId);
                    if (blob) {
                        dataUrl = URL.createObjectURL(blob);
                        activeLayoutUrls.push(dataUrl);
                    }
                } catch(e) { console.error(e); }
            }
            createShapeOnCanvas(id, item.x, item.y, item.width, item.height, item.type, (item.text || ''), dataUrl, (item.rotation || 0), item.areaId);
        }
    }
}

function switchLayoutPage(newPageKey) {
    state.currentLayoutPage = newPageKey;
    loadSavedLayout(); 
    populateLayoutSidebar(); 
    updateLayoutPagination(); 
}

function resetCurrentLayoutPage() {
    if (state.readOnlyMode) return;
    showConfirmationModal('Restablecer Lienzo', `¿Seguro que quieres eliminar todos los elementos de la página?`, () => {
        state.mapLayout[state.currentLayoutPage] = {};
        elements.layoutEditor.canvas.innerHTML = '';
        populateLayoutSidebar();
        saveState();
        showToast('Lienzo restablecido.');
    });
}

async function printLayout() {
    logActivity('Impresión de Croquis', 'Generando impresión de croquis...');
    document.querySelectorAll('.print-page.layout-clone').forEach(el => el.remove());
    document.querySelectorAll('.print-page').forEach(page => page.classList.remove('active'));

    const masterTemplate = elements.printTemplates.layout;
    
    // Generar lista de usuarios
    const userListContainer = masterTemplate.querySelector('#print-layout-user-list');
    const usersByArea = state.resguardantes.reduce((acc, user) => {
        const areaKey = user.area || 'Sin Área';
        if (!acc[areaKey]) acc[areaKey] = [];
        acc[areaKey].push(user);
        return acc;
    }, {});
    
    const sortedAreas = Object.keys(usersByArea).sort();
    let userHtml = '<h2>Listado de Usuarios por Área</h2>';
    for (const area of sortedAreas) {
        const areaName = state.areaNames[area] || `Área ${area}`;
        userHtml += `<h3>${areaName}</h3><ul>`;
        userHtml += usersByArea[area].map(user => {
            const locs = (user.locations && user.locations.length > 0) ? user.locations.join(', ') : user.locationWithId;
            return `<li><strong>${user.name}</strong> (${locs})</li>`;
        }).join('');
        userHtml += '</ul>';
    }
    userListContainer.innerHTML = userHtml;

    const allPageKeys = Object.keys(state.layoutPageNames);
    const blobToBase64 = (blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
    
    const printDate = getLocalDate(); 

    for (let index = 0; index < allPageKeys.length; index++) {
        const pageKey = allPageKeys[index];
        const isFirstPage = index === 0;
        const pageTemplate = isFirstPage ? masterTemplate : masterTemplate.cloneNode(true);
        
        if (!isFirstPage) {
            pageTemplate.id = `print-layout-page-${index}`;
            pageTemplate.classList.add('layout-clone');
            pageTemplate.querySelector('#print-layout-user-list').innerHTML = '';
            elements.printContainer.appendChild(pageTemplate);
        }
        
        const pageName = state.layoutPageNames[pageKey] || pageKey;
        pageTemplate.querySelector('#print-layout-page-number').textContent = `Página ${index + 1}: ${pageName}`;
        pageTemplate.querySelector('#print-layout-date').textContent = `Fecha: ${printDate}`;

        const printCanvas = pageTemplate.querySelector('#print-layout-canvas');
        printCanvas.innerHTML = ''; 
        
        // Configurar canvas de impresión
        pageTemplate.querySelector('.print-layout-canvas-container').style.width = '720px'; 
        pageTemplate.querySelector('.print-layout-canvas-container').style.height = '960px'; 
        printCanvas.style.width = '100%';
        printCanvas.style.height = '100%';
        
        const layoutData = state.mapLayout[pageKey] || {};
        for (const id in layoutData) {
            if (layoutData.hasOwnProperty(id)) {
                const item = layoutData[id];
                const el = document.createElement('div');
                el.className = 'layout-shape'; 
                el.style.position = 'absolute';
                el.style.left = `${item.x}px`;
                el.style.top = `${item.y}px`;
                el.style.width = `${item.width}px`;
                el.style.height = `${item.height}px`;
                el.style.transform = `rotate(${item.rotation || 0}deg)`;
                el.style.transformOrigin = 'center center'; 
                el.style.fontSize = '0.8em'; 

                let innerHtml = '';
                let colorDotHtml = ''; 

                if (item.type === 'location') {
                    const usersInLocData = state.resguardantes.filter(u => (u.locations || [u.locationWithId]).includes(id));
                    if (usersInLocData.length === 0) continue; 
                    
                    const effectiveAreaId = item.areaId || usersInLocData[0].area;
                    const areaColor = getAreaColor(effectiveAreaId);
                    const baseName = id.match(/^(.*)\s\d+$/)?.[1] || id;
                    
                    colorDotHtml = `<div class="area-color-dot" style="background-color: ${areaColor}; border-color: #555;"></div>`;
                    innerHtml = `<h5><i class="${getLocationIcon(baseName)} location-icon"></i>${id}</h5><ul>${usersInLocData.map(u => `<li>${u.name}</li>`).join('')}</ul>`;
                } 
                else if (item.type === 'tool') innerHtml = `<i class="fa-solid fa-arrow-up tool-icon"></i>`;
                else if (item.type === 'note') innerHtml = `<textarea class="layout-shape-note-textarea" readonly>${item.text || ''}</textarea>`;
                else if (item.type === 'text') innerHtml = `<textarea class="layout-shape-text-textarea" readonly>${item.text || ''}</textarea>`;
                else if (item.type === 'image' && item.imageId) {
                    try {
                        const blob = await photoDB.getItem('layoutImages', item.imageId);
                        if(blob) el.style.backgroundImage = `url(${await blobToBase64(blob)})`;
                    } catch(e) {}
                }
                
                el.innerHTML = colorDotHtml + innerHtml; 
                el.classList.add(`tool-${item.type}`);
                printCanvas.appendChild(el); 
            }
        }
        pageTemplate.classList.add('active'); 
    }
    preparePrint('print-layout-view', { date: printDate });
}

window.dragMoveListener = function (event) {
    var target = event.target;
    var x = (parseFloat(target.dataset.x) || 0) + event.dx;
    var y = (parseFloat(target.dataset.y) || 0) + event.dy;
    var rotation = (parseFloat(target.dataset.rotation) || 0);
    target.style.transform = 'translate(' + x + 'px, ' + y + 'px) rotate(' + rotation + 'deg)';
    target.dataset.x = x;
    target.dataset.y = y;
}

// --- FLUJO DE LA APP ---

function showMainApp() {
    elements.loginPage.classList.add('hidden');
    elements.mainApp.classList.remove('hidden');
    elements.currentUserDisplay.textContent = state.currentUser.name;
    elements.settings.summaryAuthor.value = state.currentUser.name;

    updateTheme(state.theme);
    renderDashboard();
    populateAreaSelects();
    populateReportFilters();
    populateBookTypeFilter();
    currentPage = 1;
    filterAndRenderInventory();
    startAutosave();
    renderLoadedLists();
    renderDirectory();
    checkReadOnlyMode();
    changeTab('users');
}

function handleEmployeeLogin() {
    const employeeNumber = elements.employeeNumberInput.value;
    const employeeName = verifiers[employeeNumber];
    
    if (employeeName) {
        const newCurrentUser = { number: employeeNumber, name: employeeName };

        if (state.loggedIn && state.currentUser.number !== newCurrentUser.number) {
             showConfirmationModal(
                'Cambio de Usuario',
                `Actualmente hay un inventario en progreso. ¿Deseas continuar con el inventario actual como ${employeeName} o iniciar uno nuevo?`,
                () => {
                    logActivity('Cambio de usuario', `Sesión continuada por ${employeeName}.`);
                    state.currentUser = newCurrentUser;
                    showToast(`Bienvenido de nuevo, ${employeeName}. Continuando con la sesión actual.`);
                    saveState();
                    showMainApp();
                },
                { 
                    confirmText: 'Continuar', 
                    cancelText: 'Iniciar Nuevo',
                    onCancel: () => {
                         state.currentUser = newCurrentUser;
                         resetInventoryState();
                    }
                }
            );
        } else {
            state.loggedIn = true;
            state.currentUser = newCurrentUser;
            if (!state.sessionStartTime) {
                state.sessionStartTime = new Date().toISOString();
                logActivity('Inicio de sesión', `Usuario ${employeeName} ha iniciado sesión.`);
            }
            showToast(`Bienvenido, ${employeeName}`);
            saveState();
            showMainApp();
        }
    } else {
        showToast('Este sistema solo puede ser utilizado por personal de Almacén e inventarios.', 'error');
    }
    elements.employeeNumberInput.value = '';
}

async function resetInventoryState() {
    const currentUser = state.currentUser;
    const theme = state.theme;

    elements.loadingOverlay.text.textContent = 'Reiniciando sistema...';
    elements.loadingOverlay.overlay.classList.add('show');

    state = {
        loggedIn: true, currentUser, inventory: [], additionalItems: [],
        resguardantes: [], activeResguardante: null, locations: {}, areas: [], areaNames: {},
        lastAutosave: null, sessionStartTime: new Date().toISOString(), additionalPhotos: {}, locationPhotos: {},
        notes: {}, photos: {}, theme, inventoryFinished: false, areaDirectory: {}, closedAreas: {}, completedAreas: {},
        persistentAreas: [], serialNumberCache: new Set(), cameraStream: null, readOnlyMode: false, activityLog: [],
        institutionalReportCheckboxes: {}, actionCheckboxes: { labels: {}, notes: {}, additional: {}, mismatched: {}, personal: {} },
        reportCheckboxes: { notes: {}, mismatched: {} }, mapLayout: { 'page1': {} }, currentLayoutPage: 'page1',
        layoutPageNames: { 'page1': 'Página 1' }, layoutImages: {}, layoutPageColors: { 'page1': '#ffffff' }, layoutItemColors: {}
    };

    try {
        if (photoDB.db) { photoDB.db.close(); photoDB.db = null; }
        await new Promise((resolve) => {
            const req = indexedDB.deleteDatabase('InventarioProPhotosDB');
            req.onsuccess = resolve;
            req.onerror = resolve;
            req.onblocked = resolve;
        });
        await photoDB.init();
        showToast('Se ha iniciado un nuevo inventario.', 'info');
        logActivity('Sesión reiniciada', `Nuevo inventario iniciado por ${currentUser.name}.`);
        saveState();
        showMainApp();
    } catch (error) {
        console.error("Error crítico al reiniciar DB:", error);
        showToast('Error al limpiar base de datos. Recarga la página.', 'error');
        saveState();
        showMainApp();
    } finally {
        elements.loadingOverlay.overlay.classList.remove('show');
    }
}

function startAutosave() {
    const interval = (parseInt(elements.settings.autosaveInterval.value) || 30) * 1000;
    if (autosaveIntervalId) clearInterval(autosaveIntervalId);
    autosaveIntervalId = setInterval(() => { 
        if (!state.readOnlyMode) {
            saveState(); 
            showToast('Progreso guardado automáticamente.');
        }
    }, interval);
}

// --- INICIALIZACIÓN Y LISTENERS ---

function initialize() {
    photoDB.init().catch(err => console.error('No se pudo iniciar la base de datos de fotos:', err));

    // Listeners de Login
    elements.employeeLoginBtn.addEventListener('click', handleEmployeeLogin);
    elements.employeeNumberInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleEmployeeLogin(); });
    elements.clearSessionLink.addEventListener('click', (e) => {
        e.preventDefault();
        showConfirmationModal('Limpiar Sesión Completa', 'Esto borrará TODO el progreso. ¿Estás seguro?', () => {
            localStorage.removeItem('inventarioProState');
            deleteDB('InventarioProPhotosDB').finally(() => window.location.reload());
        });
    });
    elements.logoutBtn.addEventListener('click', () => {
         saveState(); elements.mainApp.classList.add('hidden'); elements.loginPage.classList.remove('hidden');
    });

    // Listeners de Archivos
    elements.uploadBtn.addEventListener('click', () => { elements.fileInput.value = ''; elements.fileInput.click(); });
    elements.fileInput.addEventListener('change', (e) => { [...e.target.files].forEach(file => processFile(file)); e.target.value = ''; });
    
    // Listeners de Navegación
    elements.tabsContainer.addEventListener('click', e => {
        const tabBtn = e.target.closest('.tab-btn');
        if(tabBtn && tabBtn.dataset.tab) changeTab(tabBtn.dataset.tab);
    });
    
    // Listeners de Inventario
    elements.inventory.searchInput.addEventListener('input', debounce(() => { currentPage = 1; filterAndRenderInventory(); }, 300));
    elements.inventory.tableBody.addEventListener('click', (e) => {
        if (state.inventoryEditMode && !e.target.closest('.action-btn, .camera-icon, .note-icon')) return;
        const target = e.target;
        const row = target.closest('tr');
        const clave = row?.dataset.clave;
        if (!clave) return;

        if (target.closest('.note-icon')) showNotesModal(clave);
        else if (target.closest('.camera-icon')) showPhotoModal('inventory', clave);
        else if (target.closest('.view-qr-btn')) showQrModal(clave);
        else if (target.closest('.view-details-btn')) showItemDetailsModal(clave);
        else if (!target.classList.contains('inventory-item-checkbox')) showItemDetailView(clave);
    });
    elements.inventory.statusFilter.addEventListener('change', () => { currentPage = 1; filterAndRenderInventory(); });
    elements.inventory.areaFilter.addEventListener('change', () => { currentPage = 1; filterAndRenderInventory(); });
    elements.inventory.bookTypeFilter.addEventListener('change', () => { currentPage = 1; filterAndRenderInventory(); });
    elements.inventory.selectAllCheckbox.addEventListener('change', e => document.querySelectorAll('.inventory-item-checkbox').forEach(cb => cb.checked = e.target.checked));
    elements.inventory.ubicadoBtn.addEventListener('click', () => handleInventoryActions('ubicar'));
    elements.inventory.reEtiquetarBtn.addEventListener('click', () => handleInventoryActions('re-etiquetar'));
    elements.inventory.desubicarBtn.addEventListener('click', () => handleInventoryActions('desubicar'));
    elements.inventory.addNoteBtn.addEventListener('click', () => showNotesModal());
    elements.inventory.qrScanBtn.addEventListener('click', startQrScanner);
    elements.inventory.clearSearchBtn.addEventListener('click', () => {
        elements.inventory.searchInput.value = ''; elements.inventory.statusFilter.value = 'all';
        elements.inventory.areaFilter.value = 'all'; elements.inventory.bookTypeFilter.value = 'all';
        currentPage = 1; filterAndRenderInventory();
    });
    elements.inventory.prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderInventoryTable(); }});
    elements.inventory.nextPageBtn.addEventListener('click', () => { 
        if (currentPage < Math.ceil(filteredItems.length / itemsPerPage)) { currentPage++; renderInventoryTable(); }
    });

    // Modo Edición
    const editModeToggle = document.getElementById('inventory-edit-mode-toggle');
    if (editModeToggle) editModeToggle.addEventListener('change', (e) => {
        state.inventoryEditMode = e.target.checked;
        showToast(state.inventoryEditMode ? 'Modo Edición ACTIVADO.' : 'Modo Edición DESACTIVADO.', state.inventoryEditMode ? 'warning' : 'info');
        renderInventoryTable();
    });
    
    elements.inventory.tableBody.addEventListener('focusout', (e) => {
        const cell = e.target;
        if (!state.inventoryEditMode || !cell.classList.contains('inventory-editable-cell')) return;
        const row = cell.closest('tr');
        const clave = row.dataset.clave;
        const field = cell.dataset.field;
        const newValue = cell.textContent.trim();
        const item = state.inventory.find(i => i['CLAVE UNICA'] === clave);
        
        if (item && item[field] !== newValue) {
            const oldValue = item[field];
            item[field] = newValue;
            if (field === 'SERIE') updateSerialNumberCache();
            saveState();
            logActivity('Edición rápida', `Bien ${clave}: ${field} cambiado.`);
            showToast('Cambio guardado.');
        }
    });

    // Listeners de Layout (Croquis)
    elements.layoutEditor.openBtn.addEventListener('click', () => {
        if(state.readOnlyMode) return showToast('Modo de solo lectura.', 'warning');
        switchLayoutPage(state.currentLayoutPage || 'page1');
        elements.layoutEditor.modal.classList.add('show');
        handleModalNavigation(elements.layoutEditor.modal);
    });
    elements.layoutEditor.saveBtn.addEventListener('click', () => { if(!state.readOnlyMode) { saveLayoutPositions(); saveState(); showToast('Croquis guardado.'); }});
    elements.layoutEditor.printBtn.addEventListener('click', printLayout);
    elements.layoutEditor.pageAdd.addEventListener('click', () => {
        const newPageKey = `page${Date.now()}`;
        state.mapLayout[newPageKey] = {};
        state.layoutPageNames[newPageKey] = `Página ${Object.keys(state.layoutPageNames).length + 1}`;
        switchLayoutPage(newPageKey); saveState();
    });
    elements.layoutEditor.pageReset.addEventListener('click', resetCurrentLayoutPage);
    elements.layoutEditor.sidebar.addEventListener('click', (e) => {
        const item = e.target.closest('.draggable-item');
        if (!item || state.readOnlyMode) return;
        const x = (elements.layoutEditor.canvasWrapper.scrollLeft + elements.layoutEditor.canvasWrapper.clientWidth / 2) - 90; 
        const y = (elements.layoutEditor.canvasWrapper.scrollTop + elements.layoutEditor.canvasWrapper.clientHeight / 2) - 30; 
        createShapeOnCanvas(item.dataset.locationId, Math.round(x/10)*10, Math.round(y/10)*10, null, null, 'location', '', null, 0, item.dataset.areaId); 
        item.classList.add('hidden'); saveLayoutPositions();
    });

    // Configurar InteractJS
    interact('.layout-on-canvas').draggable({
        listeners: {
            move(event) {
                if(state.readOnlyMode) return;
                const t = event.target;
                const x = (parseFloat(t.dataset.x) || 0) + event.dx;
                const y = (parseFloat(t.dataset.y) || 0) + event.dy;
                t.style.transform = `translate(${x}px, ${y}px) rotate(${parseFloat(t.dataset.rotation)||0}deg)`;
                t.dataset.x = x; t.dataset.y = y;
            }
        },
        modifiers: [ interact.modifiers.snap({ targets: [ interact.snappers.grid({ x: 10, y: 10 }) ], range: Infinity, relativePoints: [ { x: 0, y: 0 } ] }) ]
    }).resizable({
        edges: { left: true, right: true, bottom: true, top: true },
        listeners: {
            move (event) {
                if(state.readOnlyMode) return;
                let t = event.target;
                let x = (parseFloat(t.dataset.x) || 0);
                let y = (parseFloat(t.dataset.y) || 0);
                t.style.width = event.rect.width + 'px'; t.style.height = event.rect.height + 'px';
                x += event.deltaRect.left; y += event.deltaRect.top;
                t.style.transform = `translate(${x}px, ${y}px) rotate(${parseFloat(t.dataset.rotation)||0}deg)`;
                t.dataset.x = x; t.dataset.y = y;
            }
        }
    });
    
    interact('.draggable-item').draggable({ listeners: { move: window.dragMoveListener }, inertia: true });
    interact('.draggable-tool').draggable({ listeners: { move: window.dragMoveListener }, inertia: true });
    
    interact('#layout-canvas').dropzone({
        accept: '.draggable-item, .draggable-tool',
        ondrop: function(event) {
            if(state.readOnlyMode) return;
            const item = event.relatedTarget;
            const wrapper = elements.layoutEditor.canvasWrapper.getBoundingClientRect();
            const rect = item.getBoundingClientRect();
            const x = Math.round(((rect.left - wrapper.left) + elements.layoutEditor.canvasWrapper.scrollLeft)/10)*10;
            const y = Math.round(((rect.top - wrapper.top) + elements.layoutEditor.canvasWrapper.scrollTop)/10)*10;
            
            if (item.classList.contains('draggable-item')) {
                createShapeOnCanvas(item.dataset.locationId, x, y, null, null, 'location', '', null, 0, item.dataset.areaId);
                item.classList.add('hidden');
            } else if (item.classList.contains('draggable-tool')) {
                const type = item.dataset.toolType;
                const id = `${type}-${Date.now()}`;
                if(type==='note') createShapeOnCanvas(id, x, y, 200, 100, 'note');
                else if(type==='arrow') createShapeOnCanvas(id, x, y, 50, 50, 'tool');
                else if(type==='text') createShapeOnCanvas(id, x, y, 150, 40, 'text');
            }
            item.style.transform = 'none'; item.dataset.x = 0; item.dataset.y = 0;
            saveLayoutPositions();
        }
    });

    // Cargar Estado Inicial
    if (loadState()) {
        recalculateLocationCounts(); 
        if (state.loggedIn) showMainApp();
        else elements.loginPage.classList.remove('hidden');
    } else {
        elements.loginPage.classList.remove('hidden');
    }

    // REGISTRO DE SERVICE WORKER (PWA)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registrado', reg))
            .catch(err => console.log('Error al registrar Service Worker', err));
    }
}

// Arrancar aplicación
initialize();