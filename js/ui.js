/* js/ui.js */

// --- REFERENCIAS AL DOM (ELEMENTOS HTML) ---
const elements = {
    loginPage: document.getElementById('login-page'), mainApp: document.getElementById('main-app'),
    employeeNumberInput: document.getElementById('employee-number-input'),
    employeeLoginBtn: document.getElementById('employee-login-btn'),
    clearSessionLink: document.getElementById('clear-session-link'),
    currentUserDisplay: document.getElementById('current-user-name'),
    fileInput: document.getElementById('file-input'),
    uploadBtn: document.getElementById('upload-btn'), logoutBtn: document.getElementById('logout-btn'),
    dashboard: {
        headerAndDashboard: document.getElementById('header-and-dashboard'),
        toggleBtn: document.getElementById('dashboard-toggle-btn'),
        dailyProgressCard: document.getElementById('daily-progress-card'),
        progressTooltip: document.getElementById('progress-tooltip'),
    },
    totalItemsEl: document.getElementById('total-items'), locatedItemsEl: document.getElementById('located-items'),
    pendingItemsEl: document.getElementById('pending-items'), dailyProgressEl: document.getElementById('daily-progress'),
    workingAreasCountEl: document.getElementById('working-areas-count'),
    additionalItemsCountEl: document.getElementById('additional-items-count'),
    tabsContainer: document.getElementById('tabs-container'), tabContents: document.querySelectorAll('.tab-content'),
    mainContentArea: document.getElementById('main-content-area'),
    logo: {
        container: document.getElementById('logo-container'),
        img: document.getElementById('logo-img'),
        title: document.querySelector('#main-app header div:nth-child(1) > div:nth-child(2) > h2')
    },
    activeUserBanner: {
        banner: document.getElementById('active-user-banner'),
        name: document.getElementById('active-user-banner-name'),
        area: document.getElementById('active-user-banner-area'), 
        deactivateBtn: document.getElementById('deactivate-user-btn')
    },
    userForm: {
        name: document.getElementById('user-name'), locationSelect: document.getElementById('user-location-select'),
        locationManual: document.getElementById('user-location-manual'), areaSelect: document.getElementById('user-area-select'),
        createBtn: document.getElementById('create-user-btn'), list: document.getElementById('registered-users-list'),
        addLocationBtn: document.getElementById('add-location-btn'),
        locationsList: document.getElementById('new-user-locations-list')
    },
    editUserModal: {
        modal: document.getElementById('edit-user-modal'),
        name: document.getElementById('edit-user-name'),
        locationType: document.getElementById('edit-user-location-type'),
        locationManual: document.getElementById('edit-user-location-manual'),
        addLocationBtn: document.getElementById('edit-add-location-btn'),
        locationsList: document.getElementById('edit-user-locations-list'),
        areaSelect: document.getElementById('edit-user-area'),
        saveBtn: document.getElementById('edit-user-save-btn'),
        cancelBtn: document.getElementById('edit-user-cancel-btn')
    },
    inventory: {
        tableBody: document.getElementById('inventory-table-body'),
        searchInput: document.getElementById('search-input'), qrScanBtn: document.getElementById('qr-scan-btn'),
        clearSearchBtn: document.getElementById('clear-search-btn'), ubicadoBtn: document.getElementById('ubicado-btn'),
        reEtiquetarBtn: document.getElementById('re-etiquetar-btn'),
        desubicarBtn: document.getElementById('desubicar-btn'),
        addNoteBtn: document.getElementById('add-note-btn'),
        prevPageBtn: document.getElementById('prev-page-btn'),
        nextPageBtn: document.getElementById('next-page-btn'), pageInfo: document.getElementById('page-info'),
        statusFilter: document.getElementById('status-filter'), areaFilter: document.getElementById('area-filter-inventory'),
        bookTypeFilter: document.getElementById('book-type-filter'),
        selectAllCheckbox: document.getElementById('select-all-checkbox')
    },
    adicionales: {
        form: document.getElementById('adicional-form'),
        addBtn: document.getElementById('add-adicional-btn'), list: document.getElementById('adicionales-list'),
        areaFilter: document.getElementById('ad-area-filter'),
        userFilter: document.getElementById('ad-user-filter'),
        printResguardoBtn: document.getElementById('print-adicionales-resguardo-btn'),
        total: document.getElementById('additional-items-total')
    },
    reports: {
        areaProgressContainer: document.getElementById('area-progress-container'),
        stats: document.getElementById('general-stats'), 
        areaFilter: document.getElementById('report-area-filter'),
        userFilter: document.getElementById('report-user-filter'),
        reportButtons: document.querySelectorAll('.report-btn'),
        exportLabelsXlsxBtn: document.getElementById('export-labels-xlsx-btn'),
        exportXlsxBtn: document.getElementById('export-xlsx-btn'),
        reportViewModal: {
            modal: document.getElementById('report-view-modal'),
            title: document.getElementById('report-view-title'),
            closeBtn: document.getElementById('report-view-close-btn'),
            closeFooterBtn: document.getElementById('report-view-close-footer-btn'),
            content: document.getElementById('report-view-content'),
            tableHead: document.getElementById('report-view-table-head'),
            tableBody: document.getElementById('report-view-table-body')
        }
    },
    settings: {
        themes: document.querySelectorAll('[data-theme]'), autosaveInterval: document.getElementById('autosave-interval'),
        loadedListsContainer: document.getElementById('loaded-lists-container'),
        exportSessionBtn: document.getElementById('export-session-btn'),
        importSessionBtn: document.getElementById('import-session-btn'),
        importFileInput: document.getElementById('import-file-input'),
        finalizeInventoryBtn: document.getElementById('finalize-inventory-btn'),
        summaryAuthor: document.getElementById('summary-author'),
        summaryAreaResponsible: document.getElementById('summary-area-responsible'),
        summaryLocation: document.getElementById('summary-location'),
        directoryContainer: document.getElementById('directory-container'),
        directoryCount: document.getElementById('directory-count'),
        aboutHeader: document.getElementById('about-header'),
        aboutContent: document.getElementById('about-content'),
        importPhotosBtn: document.getElementById('import-photos-btn'),
        importPhotosInput: document.getElementById('import-photos-input'),
        restorePhotosBtn: document.getElementById('restore-photos-from-backup-btn'),
        restorePhotosInput: document.getElementById('restore-photos-input')
    },
    loadingOverlay: {
        overlay: document.getElementById('loading-overlay'),
        spinner: document.getElementById('loading-spinner'),
        text: document.getElementById('loading-text')
    },
    importProgress: {
        modal: document.getElementById('import-progress-modal'),
        text: document.getElementById('import-progress-text'),
        bar: document.getElementById('import-progress-bar')
    },
    confirmationModal: document.getElementById('confirmation-modal'), modalTitle: document.getElementById('modal-title'),
    modalText: document.getElementById('modal-text'), modalConfirmBtn: document.getElementById('modal-confirm'),
    modalCancelBtn: document.getElementById('modal-cancel'), toastContainer: document.getElementById('toast-container'),
    
    addAdicionalesConfirm: {
        modal: document.getElementById('add-adicionales-confirm-modal'),
        yesBtn: document.getElementById('add-adicionales-yes'),
        noBtn: document.getElementById('add-adicionales-no')
    },

    notesModal: document.getElementById('notes-modal'), noteTextarea: document.getElementById('note-textarea'),
    noteSaveBtn: document.getElementById('note-save-btn'), noteCancelBtn: document.getElementById('note-cancel-btn'),
    itemDetailsModal: {
        modal: document.getElementById('item-details-modal'),
        title: document.getElementById('item-details-title'),
        content: document.getElementById('item-details-content'),
        closeBtn: document.getElementById('item-details-close-btn')
    },
    qrDisplayModal: {
        modal: document.getElementById('qr-display-modal'),
        title: document.getElementById('qr-display-title'),
        container: document.getElementById('qr-code-display'),
        closeBtn: document.getElementById('qr-display-close-btn')
    },
    transferPhotoModal: {
        modal: document.getElementById('transfer-photo-modal'),
        title: document.getElementById('transfer-photo-title'),
        text: document.getElementById('transfer-photo-text'),
        preview: document.getElementById('transfer-photo-preview'),
        search: document.getElementById('transfer-photo-search'),
        select: document.getElementById('transfer-photo-select'),
        skipBtn: document.getElementById('transfer-photo-skip-btn'),
        cancelBtn: document.getElementById('transfer-photo-cancel-btn'),
        confirmBtn: document.getElementById('transfer-photo-confirm-btn')
    },
    formatoEntradaModal: {
        modal: document.getElementById('formato-entrada-modal'),
        siBtn: document.getElementById('formato-entrada-si'),
        noBtn: document.getElementById('formato-entrada-no')
    },
    editAdicionalModal: {
        modal: document.getElementById('edit-adicional-modal'),
        form: document.getElementById('edit-adicional-form'),
        saveBtn: document.getElementById('edit-adicional-save-btn'),
        cancelBtn: document.getElementById('edit-adicional-cancel-btn')
    },
    photo: {
        modal: document.getElementById('photo-modal'),
        title: document.getElementById('photo-modal-title'),
        input: document.getElementById('photo-input'),
        message: document.getElementById('photo-message'),
        closeBtn: document.getElementById('photo-close-btn'),
        viewContainer: document.getElementById('photo-view-container'),
        uploadContainer: document.getElementById('photo-upload-container'),
        img: document.getElementById('item-photo-img'),
        deleteBtn: document.getElementById('delete-photo-btn'),
        useCameraBtn: document.getElementById('use-camera-btn'),
        cameraViewContainer: document.getElementById('camera-view-container'),
        cameraStream: document.getElementById('camera-stream'),
        photoCanvas: document.getElementById('photo-canvas'),
        captureBtn: document.getElementById('capture-photo-btn'),
        switchToUploadBtn: document.getElementById('switch-to-upload-btn'),
        cameraSelect: document.getElementById('photo-camera-select')
    },
    qrScannerModal: document.getElementById('qr-scanner-modal'),
    qrReader: document.getElementById('qr-reader'), 
    qrScannerCloseBtn: document.getElementById('qr-scanner-close-btn'),
    qrCameraSelect: document.getElementById('qr-camera-select'),
    areaClosure: {
        modal: document.getElementById('area-closure-modal'),
        title: document.getElementById('area-closure-title'),
        responsibleInput: document.getElementById('area-closure-responsible'),
        locationInput: document.getElementById('area-closure-location'),
        confirmBtn: document.getElementById('area-closure-confirm-btn'),
        cancelBtn: document.getElementById('area-closure-cancel-btn')
    },
    reassignModal: {
        modal: document.getElementById('reassign-modal'),
        title: document.getElementById('reassign-title'),
        text: document.getElementById('reassign-text'),
        areaSelect: document.getElementById('reassign-area-select'),
        confirmBtn: document.getElementById('reassign-confirm-btn'),
        keepBtn: document.getElementById('reassign-keep-btn'),
        deleteAllBtn: document.getElementById('reassign-delete-all-btn'),
        cancelBtn: document.getElementById('reassign-cancel-btn'),
    },
    readOnlyOverlay: document.getElementById('read-only-mode-overlay'),
    log: {
        modal: document.getElementById('log-modal'),
        content: document.getElementById('log-content'),
        showBtn: document.getElementById('show-log-btn'),
        closeBtn: document.getElementById('log-close-btn')
    },
    detailView: {
        modal: document.getElementById('item-detail-view-modal'),
        title: document.getElementById('detail-view-title'),
        closeBtn: document.getElementById('detail-view-close-btn'),
        photoContainer: document.getElementById('detail-view-photo-container'),
        photo: document.getElementById('detail-view-photo'),
        noPhoto: document.getElementById('detail-view-no-photo'),
        clave: document.getElementById('detail-view-clave'),
        descripcion: document.getElementById('detail-view-descripcion'),
        marca: document.getElementById('detail-view-marca'),
        modelo: document.getElementById('detail-view-modelo'),
        serie: document.getElementById('detail-view-serie'),
        usuario: document.getElementById('detail-view-usuario'),
        ubicacionEspecifica: document.getElementById('detail-view-ubicacion-especifica'),
        area: document.getElementById('detail-view-area'),
        areaWarning: document.getElementById('detail-view-area-warning'),
        ubicarBtn: document.getElementById('detail-view-ubicar-btn'),
        reetiquetarBtn: document.getElementById('detail-view-reetiquetar-btn'),
        notaBtn: document.getElementById('detail-view-nota-btn'),
        fotoBtn: document.getElementById('detail-view-foto-btn')
    },
    userDetailView: {
        modal: document.getElementById('user-detail-view-modal'),
        title: document.getElementById('user-detail-view-title'),
        closeBtn: document.getElementById('user-detail-view-close-btn'),
        closeFooterBtn: document.getElementById('user-detail-view-close-footer-btn'),
        photoContainer: document.getElementById('user-detail-view-photo-container'),
        photo: document.getElementById('user-detail-view-photo'),
        noPhoto: document.getElementById('user-detail-view-no-photo'),
        name: document.getElementById('user-detail-view-name'),
        area: document.getElementById('user-detail-view-area'),
        location: document.getElementById('user-detail-view-location')
    },
    adicionalDetailView: {
        modal: document.getElementById('adicional-detail-view-modal'),
        title: document.getElementById('adicional-detail-view-title'),
        closeBtn: document.getElementById('adicional-detail-view-close-btn'),
        closeFooterBtn: document.getElementById('adicional-detail-view-close-footer-btn'),
        photoContainer: document.getElementById('adicional-detail-view-photo-container'),
        photo: document.getElementById('adicional-detail-view-photo'),
        noPhoto: document.getElementById('adicional-detail-view-no-photo'),
        descripcion: document.getElementById('adicional-detail-view-descripcion'),
        clave: document.getElementById('adicional-detail-view-clave'),
        claveAsignada: document.getElementById('adicional-detail-view-claveAsignada'),
        marca: document.getElementById('adicional-detail-view-marca'),
        modelo: document.getElementById('adicional-detail-view-modelo'),
        serie: document.getElementById('adicional-detail-view-serie'),
        area: document.getElementById('adicional-detail-view-area'),
        usuario: document.getElementById('adicional-detail-view-usuario'),
        ubicacionEspecifica: document.getElementById('adicional-detail-view-ubicacion-especifica'),
        tipo: document.getElementById('adicional-detail-view-tipo')
    },
    preprintModal: {
        modal: document.getElementById('preprint-edit-modal'),
        title: document.getElementById('preprint-title'),
        fieldsContainer: document.getElementById('preprint-fields'),
        dateInput: document.getElementById('preprint-date'),
        confirmBtn: document.getElementById('preprint-confirm-btn'),
        cancelBtn: document.getElementById('preprint-cancel-btn')
    },
    layoutEditor: { 
        modal: document.getElementById('layout-editor-modal'),
        openBtn: document.getElementById('open-layout-editor-btn'),
        closeBtn: document.getElementById('layout-close-btn'),
        saveBtn: document.getElementById('layout-save-btn'),
        printBtn: document.getElementById('layout-print-btn'),
        sidebar: document.getElementById('layout-sidebar-locations'),
        toolsSidebar: document.getElementById('layout-tools-sidebar'),
        canvas: document.getElementById('layout-canvas'),
        canvasWrapper: document.getElementById('layout-canvas-wrapper'),
        pagePrev: document.getElementById('layout-page-prev'),
        pageNext: document.getElementById('layout-page-next'),
        pageAdd: document.getElementById('layout-page-add'),
        pageReset: document.getElementById('layout-page-reset'),
        pageRemove: document.getElementById('layout-page-remove'),
        pageName: document.getElementById('layout-page-name'),
        addImageBtn: document.getElementById('layout-add-image-btn'),
        imageInput: document.getElementById('layout-image-input')
    }, 
    batchModal: {
        modal: document.getElementById('batch-print-modal'),
        closeBtn: document.getElementById('batch-close-btn'),
        cancelBtn: document.getElementById('batch-cancel-btn'),
        generateBtn: document.getElementById('batch-generate-btn'),
        dateInput: document.getElementById('batch-date'),
        entregaInput: document.getElementById('batch-entrega'),
        cargoInput: document.getElementById('batch-cargo-entrega'),
        includeAdditionals: document.getElementById('batch-include-additionals'),
        areaNameDisplay: document.getElementById('batch-area-name'),
        usersListContainer: document.getElementById('batch-users-list'),
        selectAllBtn: document.getElementById('batch-select-all'),
        deselectAllBtn: document.getElementById('batch-deselect-all'),
        countDisplay: document.getElementById('batch-selected-count')
    },
    printContainer: document.getElementById('print-view-container'),
    printTemplates: {
        sessionSummary: document.getElementById('print-session-summary'),
        areaClosure: document.getElementById('print-area-closure'),
        resguardo: document.getElementById('print-resguardo'),
        simplePending: document.getElementById('print-simple-pending'),
        tasksReport: document.getElementById('print-tasks-report'),
        layout: document.getElementById('print-layout-view')
    }
};

// --- FUNCIONES DE INTERFAZ DE USUARIO (RENDERIZADO Y MODALES) ---

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const bgColor = type === 'error' ? 'bg-red-500' : (type === 'warning' ? 'bg-yellow-500' : 'bg-green-500');
    toast.className = `toast-notification show rounded-lg p-4 text-white shadow-lg transition-all duration-300 transform translate-y-2 opacity-0 ${bgColor}`;
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);
    setTimeout(() => { toast.classList.remove('translate-y-2', 'opacity-0'); }, 10);
    setTimeout(() => {
        toast.classList.add('translate-y-2', 'opacity-0');
        toast.addEventListener('transitionend', () => toast.remove());
    }, 3000);
}

function showUndoToast(message, onUndo) {
    const toast = document.createElement('div');
    let timeoutId;

    const closeToast = () => {
        toast.classList.add('opacity-0');
        toast.addEventListener('transitionend', () => toast.remove());
        clearTimeout(timeoutId);
    };

    toast.className = 'toast-notification flex items-center justify-between show rounded-lg p-4 text-white shadow-lg transition-all duration-300 transform opacity-0 bg-slate-700';
    toast.innerHTML = `<span>${message}</span>`;

    const undoButton = document.createElement('button');
    undoButton.className = 'ml-4 font-bold underline';
    undoButton.textContent = 'Deshacer';
    undoButton.onclick = () => {
        onUndo();
        closeToast();
    };
    
    toast.appendChild(undoButton);
    elements.toastContainer.appendChild(toast);

    setTimeout(() => { toast.classList.remove('opacity-0'); }, 10);
    timeoutId = setTimeout(closeToast, 5000);
}

function handleModalNavigation(modalElement) {
    const focusableElements = modalElement.querySelectorAll('button, [href], input, select, textarea');
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    firstElement.focus();

    const keydownHandler = (e) => {
        if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === lastElement) {
                firstElement.focus();
                e.preventDefault();
            }
        } else if (e.key === 'Enter') {
            if (document.activeElement.tagName === 'TEXTAREA') return;

            const confirmBtn = modalElement.querySelector('#modal-confirm, #note-save-btn, #edit-adicional-save-btn, #edit-user-save-btn, #preprint-confirm-btn');
            if (confirmBtn && document.activeElement !== confirmBtn && document.activeElement.id !== 'add-location-btn' && document.activeElement.id !== 'edit-add-location-btn') {
                e.preventDefault();
                confirmBtn.click();;
            }
        } else if (e.key === 'Escape') {
            const cancelBtn = modalElement.querySelector('#modal-cancel, #note-cancel-btn, #photo-close-btn, #edit-adicional-cancel-btn, #edit-user-cancel-btn, #log-close-btn, #preprint-cancel-btn, #layout-close-btn');
            if (cancelBtn) cancelBtn.click();
        }
    };

    modalElement.addEventListener('keydown', keydownHandler);
    return () => modalElement.removeEventListener('keydown', keydownHandler);
}

function showConfirmationModal(title, text, onConfirm, options = {}) {
    const { confirmText = 'Confirmar', cancelText = 'Cancelar', onCancel = () => {} } = options;
    elements.modalCancelBtn.style.display = '';
    elements.modalTitle.textContent = title;
    elements.modalText.textContent = text;
    elements.modalConfirmBtn.textContent = confirmText;
    elements.modalCancelBtn.textContent = cancelText;
    elements.confirmationModal.classList.add('show');
    
    const cleanup = handleModalNavigation(elements.confirmationModal);

    const confirmHandler = () => {
        onConfirm();
        closeModal();
    };

    const cancelHandler = () => {
        onCancel();
        closeModal();
    };
    
    const closeModal = () => {
        elements.confirmationModal.classList.remove('show');
        elements.modalConfirmBtn.removeEventListener('click', confirmHandler);
        elements.modalCancelBtn.removeEventListener('click', cancelHandler);
        cleanup();
    };

    elements.modalConfirmBtn.addEventListener('click', confirmHandler, { once: true });
    elements.modalCancelBtn.addEventListener('click', cancelHandler, { once: true });
}

function updateActiveUserBanner() {
    const { banner, name, area } = elements.activeUserBanner;
    const selectDesktop = document.getElementById('active-user-location-select');
    const selectMobile = document.getElementById('active-user-location-select-mobile');
    
    const tabsToShowOn = ['users', 'inventory', 'adicionales'];
    const currentTab = document.querySelector('.tab-btn.active')?.dataset.tab;

    if (state.activeResguardante && tabsToShowOn.includes(currentTab)) {
        name.textContent = state.activeResguardante.name;
        const areaName = state.areaNames[state.activeResguardante.area] || `Área ${state.activeResguardante.area}`;
        area.textContent = areaName;
        
        const locations = state.activeResguardante.locations && state.activeResguardante.locations.length > 0 
                          ? state.activeResguardante.locations 
                          : [state.activeResguardante.locationWithId || 'Ubicación Única'];

        const optionsHtml = locations.map(loc => `<option value="${loc}">${loc}</option>`).join('');
        
        if(selectDesktop) {
            selectDesktop.innerHTML = optionsHtml;
            selectDesktop.onchange = (e) => { if(selectMobile) selectMobile.value = e.target.value; };
        }
        
        if(selectMobile) {
            selectMobile.innerHTML = optionsHtml;
            selectMobile.onchange = (e) => { if(selectDesktop) selectDesktop.value = e.target.value; };
        }

        banner.classList.remove('hidden');
    } else {
        banner.classList.add('hidden');
    }
}

function changeTab(tabName) {
    elements.tabContents.forEach(tab => tab.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
    
    const contentArea = elements.mainContentArea;
    contentArea.className = 'p-6 rounded-xl shadow-md glass-effect';
    contentArea.classList.add(`bg-tab-${tabName}`);

    // Importante: La lógica de cambio de tab depende de funciones globales que deben estar disponibles
    // Estas funciones se asume que están definidas globalmente (en logic.js o UI.js)
    updateActiveUserBanner();

    if (tabName === 'inventory') {
        currentPage = 1;
        if (typeof filterAndRenderInventory === 'function') {
            filterAndRenderInventory();
            setTimeout(() => elements.inventory.searchInput.focus(), 100);
        }
    }
    if (tabName === 'users') { if (typeof renderUserList === 'function') renderUserList(); }
    if (tabName === 'reports') {
        if (typeof renderAreaProgress === 'function') renderAreaProgress();
        if (typeof renderReportStats === 'function') renderReportStats();
        if (typeof populateReportFilters === 'function') populateReportFilters();
    }
    if (tabName === 'settings') {
        if (typeof renderLoadedLists === 'function') renderLoadedLists();
        if (typeof renderDirectory === 'function') renderDirectory();
    }
    if (tabName === 'adicionales') {
        if (typeof populateAdicionalesFilters === 'function') populateAdicionalesFilters();
        if (typeof renderAdicionalesList === 'function') renderAdicionalesList();
        setTimeout(() => document.getElementById('ad-clave').focus(), 100);
    }
}

function updateTheme(theme) {
    document.body.classList.toggle('dark-mode', theme === 'dark');
    state.theme = theme;
}

function renderDashboard() {
    const totalItems = state.inventory.length;
    const locatedItems = state.inventory.filter(item => item.UBICADO === 'SI').length;
    const todayStr = new Date().toISOString().slice(0, 10);
    
    const dailyInventoryProgress = state.inventory.filter(item => item.fechaUbicado && item.fechaUbicado.startsWith(todayStr)).length;
    const dailyAdditionalProgress = state.additionalItems.filter(item => item.fechaRegistro && item.fechaRegistro.startsWith(todayStr)).length;
    const dailyTotal = dailyInventoryProgress + dailyAdditionalProgress;

    elements.totalItemsEl.textContent = totalItems;
    elements.locatedItemsEl.textContent = locatedItems;
    elements.pendingItemsEl.textContent = totalItems - locatedItems;
    elements.dailyProgressEl.textContent = dailyTotal;
    elements.workingAreasCountEl.textContent = new Set(state.inventory.map(item => item.areaOriginal)).size;
    elements.additionalItemsCountEl.textContent = state.additionalItems.length;
}

function checkReadOnlyMode() {
    if (state.readOnlyMode) {
        elements.readOnlyOverlay.classList.remove('hidden');
        document.querySelectorAll(`
            #upload-btn, #file-input, #create-user-btn, .edit-user-btn, 
            .delete-user-btn, .activate-user-btn, #ubicado-btn, #re-etiquetar-btn, 
            #add-note-btn, .inventory-item-checkbox, #select-all-checkbox, #add-adicional-btn, 
            .edit-adicional-btn, .delete-adicional-btn, #note-save-btn, #delete-photo-btn, 
            #photo-input, #use-camera-btn, #capture-photo-btn, .delete-list-btn, 
            #finalize-inventory-btn, #import-session-btn, #import-file-input, 
            #summary-area-responsible, #summary-location, #generate-summary-btn,
            #user-name, #user-location-select, #user-location-manual, #user-area-select,
            #adicional-form input, #adicional-form button, #edit-adicional-form input,
            .save-new-clave-btn, .new-clave-input, .report-btn,
            #open-layout-editor-btn, #layout-save-btn, #layout-page-add, #layout-page-remove, #layout-page-name,
            #layout-add-image-btn, #layout-image-input, #layout-page-reset,
            #add-location-btn, #edit-add-location-btn
        `).forEach(el => {
            el.disabled = true;
            el.style.cursor = 'not-allowed';
            if (el.tagName === 'BUTTON' || el.tagName === 'LABEL') {
                el.style.opacity = '0.6';
            }
        });
        elements.noteTextarea.readOnly = true;
    } else {
        elements.readOnlyOverlay.classList.add('hidden');
    }
}

// --- RENDERIZADORES DE LISTAS Y TABLAS ---

function renderAreaProgress() {
    const container = elements.reports.areaProgressContainer;
    if (!container) return;

    const selectedArea = elements.reports.areaFilter.value;
    const selectedUser = elements.reports.userFilter.value;

    let itemsToStats = state.inventory;

    if (selectedArea !== 'all') {
        itemsToStats = itemsToStats.filter(i => i.areaOriginal === selectedArea);
    }
    if (selectedUser !== 'all') {
        itemsToStats = itemsToStats.filter(i => i['NOMBRE DE USUARIO'] === selectedUser);
    }

    container.innerHTML = '';
    const areas = [...new Set(itemsToStats.map(i => i.areaOriginal))].sort();

    if (areas.length === 0) {
        container.innerHTML = '<p class="text-sm text-gray-500 dark:text-slate-400">No hay áreas para los filtros seleccionados.</p>';
        return;
    }

    let progressHtml = '';
    areas.forEach(area => {
        const areaItems = itemsToStats.filter(i => i.areaOriginal === area);
        const total = areaItems.length;
        if (total === 0) return;
        
        const located = areaItems.filter(i => i.UBICADO === 'SI').length;
        const percent = Math.round((located / total) * 100);
        const areaName = state.areaNames[area] || `Área ${area}`;
        
        const barColor = percent === 100 ? 'bg-green-500' : 'bg-blue-600';

        progressHtml += `
            <div>
                <div class="flex justify-between mb-1">
                    <span class="text-sm font-medium text-gray-700 dark:text-slate-300">${areaName}</span>
                    <span class="text-sm font-medium text-gray-700 dark:text-slate-300">${located} / ${total} (${percent}%)</span>
                </div>
                <div class="progress-bar-container">
                    <div class="${barColor} h-2.5 rounded-full" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
    });
    container.innerHTML = progressHtml;
}

function renderUserList() {
    const list = elements.userForm.list;
    const searchInput = document.getElementById('user-search-input');
    const userCountBadge = document.getElementById('user-count-badge');
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filteredUsers = state.resguardantes.filter(user => {
        if (!searchTerm) return true;
        const locationsString = (user.locations || [user.locationWithId]).join(' ').toLowerCase();
        return (
            user.name.toLowerCase().includes(searchTerm) ||
            locationsString.includes(searchTerm) ||
            String(user.area).toLowerCase().includes(searchTerm)
        );
    });
    
    if (userCountBadge) {
        userCountBadge.textContent = `${filteredUsers.length} de ${state.resguardantes.length} Total`;
    }

    list.innerHTML = filteredUsers.length === 0 
        ? `<p class="text-gray-500">No se encontraron usuarios.</p>` 
        : '';
        
    filteredUsers.forEach((user) => {
        const originalIndex = state.resguardantes.findIndex(u => u.id === user.id);
        const isActive = state.activeResguardante?.id === user.id;
        const item = document.createElement('div');
        item.className = `flex items-center justify-between p-2 rounded-lg shadow-sm transition-colors cursor-pointer ${isActive ? 'active-user border-l-4 border-green-500' : 'non-active-user'}`;
        item.dataset.userId = user.id;
        
        const hasLocationPhoto = state.locationPhotos && state.locationPhotos[user.locationWithId];
        const photoIconColor = hasLocationPhoto ? 'text-indigo-500' : 'text-gray-400';

        let locationText = '';
        if (user.locations && user.locations.length > 0) {
            const displayLocs = user.locations.slice(0, 2).join(', ');
            const remaining = user.locations.length - 2;
            locationText = remaining > 0 ? `${displayLocs} (+${remaining})` : displayLocs;
        } else {
            locationText = user.locationWithId || 'Sin ubicación';
        }

        item.innerHTML = `
            <div class="flex-grow user-info-clickable" data-user-id="${user.id}">
               <p class="font-semibold">${escapeHTML(user.name)}</p>
               <p class="text-sm text-gray-500 dark:text-gray-400">
                   <span class="font-medium text-xs bg-gray-200 dark:bg-slate-700 px-1 rounded text-gray-600 dark:text-gray-300 mr-1">Área ${escapeHTML(user.area)}</span>
                   ${escapeHTML(locationText)}
               </p>
            </div>
            <div class="space-x-2 flex items-center">
                <i class="fa-solid fa-camera text-xl ${photoIconColor} cursor-pointer location-photo-btn" data-location-id="${user.locationWithId}" title="Gestionar foto de la ubicación principal"></i>
                <button data-index="${originalIndex}" class="activate-user-btn px-3 py-1 rounded-lg text-xs font-bold transition-colors ${isActive ? 'text-white bg-green-600' : 'text-gray-700 bg-gray-200 hover:bg-gray-300'}">${isActive ? 'Activo' : 'Activar'}</button>
                <button data-index="${originalIndex}" class="edit-user-btn px-3 py-1 rounded-lg text-xs font-bold text-white bg-blue-500 hover:bg-blue-600">Editar</button>
                <button data-index="${originalIndex}" class="delete-user-btn px-3 py-1 rounded-lg text-xs font-bold text-white bg-red-500 hover:bg-red-600">Eliminar</button>
            </div>`;
        list.appendChild(item);
    });
}

function highlightText(text, searchTerm) {
    if (!searchTerm.trim() || !text) {
        return text;
    }
    const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedTerm})`, 'gi');
    return String(text).replace(regex, `<mark class="bg-yellow-300 rounded-sm px-1">$1</mark>`);
}

function createInventoryRowElement(item) {
    const searchTerm = elements.inventory.searchInput.value.trim();
    const clave = item['CLAVE UNICA'] || '';
    const descripcion = item['DESCRIPCION'] || '';
    const marca = item['MARCA'] || '';
    const modelo = item['MODELO'] || '';
    const serie = item['SERIE'] || '';
    const usuario = item['NOMBRE DE USUARIO'] || '';

    const row = document.createElement('tr');
    let rowClasses = 'hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors';
    
    if (!state.inventoryEditMode) rowClasses += ' cursor-pointer';
    
    if (state.notes[clave]) rowClasses += ' has-note';
    if (item.UBICADO === 'SI') rowClasses += ' item-located';
    row.className = rowClasses;
    row.dataset.clave = clave;
    
    const mismatchTag = item.areaIncorrecta ? `<span class="mismatched-area-tag" title="Ubicado en el área de otro listado">⚠️</span>` : '';
    const userData = state.resguardantes.find(u => u.name === usuario);
    let locationDisplay = '';
    if (item.ubicacionEspecifica) {
        locationDisplay = `📍 Encontrado en: ${item.ubicacionEspecifica}`;
    } else if (userData) {
         locationDisplay = userData.locations ? userData.locations.join(', ') : userData.locationWithId;
    }
    const userDetails = userData ? `${userData.name}\nÁrea: ${userData.area}\n${locationDisplay}` : usuario;
    const truncate = (str, len) => (str && String(str).length > len ? String(str).substring(0, len) + '...' : str || '');

    const isEdit = state.inventoryEditMode;
    const editClass = isEdit ? 'inventory-editable-cell' : '';
    const contentEditableAttr = isEdit ? 'contenteditable="true"' : '';
    
    const renderCell = (field, value, truncateLen = 0) => {
        const safeValue = escapeHTML(value);
        if (isEdit) {
            return `<div class="${editClass} w-full h-full min-h-[24px]" ${contentEditableAttr} data-field="${field}">${safeValue}</div>`;
        } else {
            const text = truncateLen > 0 ? truncate(safeValue, truncateLen) : safeValue;
            return highlightText(text, escapeHTML(searchTerm));
        }
    };

    row.innerHTML = `
        <td class="px-2 py-2"><input type="checkbox" class="inventory-item-checkbox rounded"></td>
        <td class="px-2 py-2 text-sm font-mono" title="${escapeHTML(clave)}">${highlightText(escapeHTML(clave), searchTerm)}</td>
        <td class="px-2 py-2 text-sm" title="${escapeHTML(descripcion)}">
            ${renderCell('DESCRIPCION', descripcion, 30)}
            ${!isEdit ? mismatchTag : ''} 
        </td>
        <td class="px-2 py-2 text-sm" title="${escapeHTML(marca)}">${renderCell('MARCA', marca)}</td>
        <td class="px-2 py-2 text-sm" title="${escapeHTML(modelo)}">${renderCell('MODELO', modelo)}</td>
        <td class="px-2 py-2 text-sm" title="${escapeHTML(serie)}">${renderCell('SERIE', serie)}</td>
        <td class="px-2 py-2 text-sm" title="${escapeHTML(userDetails)}">${highlightText(escapeHTML(usuario), searchTerm)}</td>
        <td class="px-2 py-2 text-sm text-center">${item['UBICADO'] === 'SI' ? '<span class="text-green-600 font-bold">SI</span>' : '<span class="text-red-400">NO</span>'}</td>
        <td class="px-2 py-2 text-sm text-center">${item['IMPRIMIR ETIQUETA'] === 'SI' ? '<span class="text-orange-500 font-bold">SI</span>' : 'NO'}</td>
        <td class="px-2 py-2 text-center">
            <div class="flex items-center justify-center space-x-3">
                <i class="fa-solid fa-note-sticky text-xl ${state.notes[clave] ? 'text-yellow-500' : 'text-gray-400'} note-icon cursor-pointer hover:scale-110 transition-transform" title="Añadir/Ver Nota"></i>
                <i class="fa-solid fa-camera text-xl ${state.photos[clave] ? 'text-indigo-500' : 'text-gray-400'} camera-icon cursor-pointer hover:scale-110 transition-transform" title="Añadir/Ver Foto"></i>
                <i class="fa-solid fa-circle-info text-xl text-gray-400 hover:text-blue-500 md:hidden view-details-btn cursor-pointer" title="Ver Detalles"></i>
                <i class="fa-solid fa-qrcode text-xl text-gray-400 hover:text-indigo-500 view-qr-btn cursor-pointer" title="Ver Código QR"></i>
            </div>
        </td>`;
    return row;
}

function renderInventoryTable() {
    const { tableBody, pageInfo, prevPageBtn, nextPageBtn } = elements.inventory;
    const fragment = document.createDocumentFragment();

    const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
    if (currentPage > totalPages) currentPage = totalPages;
    
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const itemsToRender = filteredItems.slice(start, end);

    if (itemsToRender.length === 0) {
        const emptyRow = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 12; 
        cell.className = 'text-center py-4 text-gray-500';
        cell.textContent = 'No se encontraron bienes con los filtros actuales.';
        emptyRow.appendChild(cell);
        fragment.appendChild(emptyRow);
    } else {
        itemsToRender.forEach(item => {
            const rowElement = createInventoryRowElement(item);
            fragment.appendChild(rowElement);
        });
    }
    
    tableBody.innerHTML = '';
    tableBody.appendChild(fragment);

    pageInfo.textContent = `Página ${currentPage} de ${totalPages}`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage >= totalPages;
}

function renderAdicionalesList() {
    const listEl = elements.adicionales.list;
    const filterUser = elements.adicionales.userFilter.value;
    const filterArea = elements.adicionales.areaFilter.value;
    
    let filtered = state.additionalItems;

    if (filterArea && filterArea !== 'all') {
        const usersInArea = state.resguardantes.filter(user => user.area === filterArea).map(user => user.name);
        filtered = filtered.filter(item => usersInArea.includes(item.usuario));
    }

    if (filterUser && filterUser !== 'all') {
        filtered = filtered.filter(item => item.usuario === filterUser);
    }
    
    elements.adicionales.total.textContent = `${filtered.length} de ${state.additionalItems.length} Total`;

    if (filtered.length === 0) {
        listEl.innerHTML = '<p class="text-gray-500">No hay bienes adicionales con los filtros seleccionados.</p>';
        return;
    }

    listEl.innerHTML = filtered.map((item, index) => {
        const isPersonal = item.personal === 'Si';
        const itemClass = isPersonal ? 'personal-item' : 'additional-item';
        
        let personalTag = '';
        if (isPersonal) {
            if (item.tieneFormatoEntrada === true) {
                personalTag = `<span class="font-bold text-xs ml-2" title="Tiene formato de entrada"><i class="fa-solid fa-file-circle-check text-green-600"></i> (Personal)</span>`;
            } else if (item.tieneFormatoEntrada === false) {
                personalTag = `<span class="font-bold text-xs ml-2" title="No tiene formato de entrada"><i class="fa-solid fa-file-circle-exclamation text-amber-600"></i> (Personal)</span>`;
            } else {
                personalTag = `<span class="font-bold text-xs ml-2">(Personal)</span>`;
            }
        }

        const hasPhoto = state.additionalPhotos[item.id];

        return `<div data-id="${item.id}" class="adicional-item-clickable flex items-center justify-between p-3 rounded-lg shadow-sm border-l-4 ${itemClass} cursor-pointer">
            <div class="flex items-center" data-id="${item.id}">
                <span class="font-bold text-lg mr-3">${index + 1}.</span>
                <div>
                    <p class="font-semibold">${item.descripcion}${personalTag}</p>
                    <p class="text-sm opacity-80">Clave: ${item.clave || 'N/A'}, Marca: ${item.marca || 'N/A'}, Serie: ${item.serie || 'N/A'}</p>
                    <p class="text-sm opacity-70">Usuario: ${item.usuario}</p>
                </div>
            </div>
            <div class="space-x-2">
                <button data-id="${item.id}" class="adicional-photo-btn action-btn ${hasPhoto ? 'text-indigo-500' : ''}"><i class="fa-solid fa-camera"></i></button>
                <button data-id="${item.id}" class="edit-adicional-btn action-btn"><i class="fa-solid fa-pencil"></i></button>
                <button data-id="${item.id}" class="delete-adicional-btn action-btn"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        </div>`
    }).join('');
}

function getDetailedStats() {
    const selectedArea = elements.reports.areaFilter.value;
    const selectedUser = elements.reports.userFilter.value;
    
    let inventoryForStats = state.inventory;
    let additionalForStats = state.additionalItems;

    if (selectedArea !== 'all') {
        inventoryForStats = inventoryForStats.filter(i => i.areaOriginal === selectedArea);
        const usersInArea = state.resguardantes.filter(u => u.area === selectedArea).map(u => u.name);
        additionalForStats = additionalForStats.filter(item => usersInArea.includes(item.usuario));
    }
    if (selectedUser !== 'all') {
        inventoryForStats = inventoryForStats.filter(i => i['NOMBRE DE USUARIO'] === selectedUser);
        additionalForStats = additionalForStats.filter(i => i.usuario === selectedUser);
    }

    const stats = {};
    const groupBy = (arr, key) => arr.reduce((acc, item) => {
        (acc[item[key]] = acc[item[key]] || []).push(item);
        return acc;
    }, {});

    stats.pendingByArea = groupBy(inventoryForStats.filter(i => i.UBICADO === 'NO'), 'areaOriginal');
    stats.assignedByUser = groupBy(inventoryForStats.filter(i => i.UBICADO === 'SI'), 'NOMBRE DE USUARIO');
    const pendingLabels = inventoryForStats.filter(i => i['IMPRIMIR ETIQUETA'] === 'SI');
    stats.labelsByArea = groupBy(pendingLabels, 'areaOriginal');
    stats.labelsByUser = groupBy(pendingLabels, 'NOMBRE DE USUARIO');
    stats.additionalCount = additionalForStats.length; 

    return stats;
}

function renderReportStats() {
    const stats = getDetailedStats();
    
    let html = `<p class="font-bold">Bienes Adicionales Registrados: <span class="font-normal">${stats.additionalCount}</span></p><hr class="my-2 border-gray-300 dark:border-gray-600">`;

    const generateHtmlList = (title, data) => {
        let listHtml = `<div class="mb-2"><p class="font-bold">${title}</p>`;
        const entries = Object.entries(data);
        if (entries.length === 0) {
            listHtml += `<p class="text-gray-500 text-xs">No hay datos.</p></div>`;
            return listHtml;
        }
        listHtml += '<ul class="list-disc list-inside">';
        entries.forEach(([key, value]) => {
            listHtml += `<li><strong>${key || 'Sin Asignar'}:</strong> ${value.length}</li>`;
        });
        listHtml += '</ul></div>';
        return listHtml;
    };

    html += generateHtmlList('Bienes Asignados por Usuario:', stats.assignedByUser);
    html += '<hr class="my-2 border-gray-300 dark:border-gray-600">';
    html += generateHtmlList('Bienes Pendientes por Área:', stats.pendingByArea);
    html += '<hr class="my-2 border-gray-300 dark:border-gray-600">';
    html += generateHtmlList('Etiquetas Pendientes por Usuario:', stats.labelsByUser);
    html += '<hr class="my-2 border-gray-300 dark:border-gray-600">';
    html += generateHtmlList('Etiquetas Pendientes por Área:', stats.labelsByArea);

    elements.reports.stats.innerHTML = html;
}

function renderLoadedLists() {
    const container = elements.settings.loadedListsContainer;
    const countEl = document.getElementById('loaded-lists-count');
    container.innerHTML = '';

    const loadedListsMap = new Map();
    state.inventory.forEach(item => {
        if (!loadedListsMap.has(item.listId)) {
            loadedListsMap.set(item.listId, {
                listId: item.listId,
                fileName: item.fileName,
                areaOriginal: item.areaOriginal,
                listadoOriginal: item.listadoOriginal,
                printDate: item.printDate || 'N/D'
            });
        }
    });
    const loadedLists = Array.from(loadedListsMap.values());

    countEl.textContent = `Total: ${loadedLists.length}`;

    if (loadedLists.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No hay listados cargados.</p>';
        return;
    }

    loadedLists.forEach(list => {
        const item = document.createElement('div');
        item.className = 'flex items-center justify-between p-3 rounded-lg bg-gray-100 dark:bg-slate-800';
        
        const areaId = list.areaOriginal;
        const isAreaCompleted = !!state.completedAreas[areaId];
        const isAreaClosed = !!state.closedAreas[areaId];
        let areaActionButtonHtml = '';

        if (isAreaClosed) {
            areaActionButtonHtml = `
                <button data-area-id="${areaId}" class="reprint-area-report-btn px-3 py-1 rounded-lg text-xs font-bold text-white bg-blue-500 hover:bg-blue-600">Reimprimir Acta</button>
            `;
        } else if (isAreaCompleted) {
             areaActionButtonHtml = `
                <button data-area-id="${areaId}" class="generate-area-report-btn px-3 py-1 rounded-lg text-xs font-bold text-white bg-green-500 hover:bg-green-600">Generar Acta Cierre</button>
            `;
        }

        item.innerHTML = `
            <div class="flex-grow">
                <p class="font-semibold text-sm text-gray-500 dark:text-slate-400">Área: <span class="text-gray-900 dark:text-slate-100">${state.areaNames[list.areaOriginal] || list.areaOriginal}</span></p>
                <p class="font-semibold text-sm text-gray-500 dark:text-slate-400">Impresión: <span class="text-indigo-600 dark:text-indigo-400 font-bold">${list.printDate}</span></p>
                <p class="font-semibold text-sm text-gray-500 dark:text-slate-400">Tipo de Libro: <span class="text-gray-900 dark:text-slate-100">${list.listadoOriginal}</span></p>
                <p class="font-semibold text-sm text-gray-500 dark:text-slate-400">Archivo: <span class="text-gray-700 dark:text-slate-300 italic">${list.fileName}</span></p>
            </div>
            <div class="flex flex-col space-y-2 items-end">
                ${areaActionButtonHtml} 
                <button data-list-id="${list.listId}" class="delete-list-btn px-3 py-1 rounded-lg text-xs font-bold text-white bg-red-500 hover:bg-red-600">Eliminar Listado</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function renderDirectory() {
    const container = elements.settings.directoryContainer;
    const countEl = elements.settings.directoryCount;
    const areas = Object.keys(state.areaDirectory);

    countEl.textContent = `Total: ${areas.length}`;
    
    if (areas.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No se han cargado áreas con información de responsable.</p>';
        return;
    }
    
    container.innerHTML = areas.sort().map((areaKey, index) => {
        const areaInfo = state.areaDirectory[areaKey];
        return `
            <div class="p-3 rounded-lg bg-white dark:bg-slate-800 text-gray-800 border-l-4 border-indigo-400 shadow-sm">
                <div class="flex-grow">
                    <p class="font-bold text-sm text-gray-900 dark:text-slate-100">
                        ${index + 1}. ${areaInfo.fullName || `ÁREA ${areaKey}`}
                    </p>
                    
                    <p class="text-sm mt-1 text-gray-700 dark:text-slate-300">
                        <strong>Responsable:</strong> 
                        <span class="editable-field" 
                              data-area-key="${areaKey}" 
                              data-field="name" 
                              tabindex="0"
                              contenteditable="false">
                              ${areaInfo.name || '(clic para editar)'}
                              <i class="fa-solid fa-pencil editable-icon"></i>
                        </span>
                    </p>
                     <p class="text-sm text-gray-700 dark:text-slate-300">
                        <strong>Cargo:</strong> 
                        <span class="editable-field" 
                              data-area-key="${areaKey}" 
                              data-field="title" 
                              tabindex="0"
                              contenteditable="false">
                              ${areaInfo.title || '(clic para editar)'}
                              <i class="fa-solid fa-pencil editable-icon"></i>
                        </span>
                    </p>
                </div>
            </div>
        `;
    }).join('');
}

function renderReportTable(data, title, options = {}) {
    const { withCheckboxes = false, headers = [], isInstitutionalReport = false, reportType = null } = options; 
    
    const { modal, title: modalTitle, tableHead, tableBody } = elements.reports.reportViewModal;

    modalTitle.textContent = title;
    
    tableHead.innerHTML = `<tr>${headers.map(h => `<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">${h}</th>`).join('')}</tr>`;
    tableBody.innerHTML = '';

    if (data.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${headers.length}" class="text-center py-4 text-gray-500 dark:text-gray-300">No se encontraron bienes.</td></tr>`;
        modal.classList.add('show');
        return;
    }
    
    data.forEach(item => {
        const row = document.createElement('tr');
        let cells = '';
        const clave = item['CLAVE UNICA'];

        if (isInstitutionalReport) {
            const isChecked = state.institutionalReportCheckboxes[item.id] || false;
            cells = `
                <td class="px-4 py-4"><input type="checkbox" class="rounded institutional-report-checkbox" data-id="${item.id}" ${isChecked ? 'checked' : ''}></td>
                <td class="px-4 py-4 text-sm">${item.descripcion}</td>
                <td class="px-4 py-4 text-sm">${item.clave || 'N/A'}</td>
                <td class="px-4 py-4 text-sm">${item.area || 'N/A'}</td>
                <td class="px-4 py-4 text-sm">${item.marca || 'N/A'}</td>
                <td class="px-4 py-4 text-sm">${item.serie || 'N/A'}</td>
                <td class="px-4 py-4 text-sm">${item.usuario}</td>
                <td class="px-4 py-4">
                    <input type="text" value="${item.claveAsignada || ''}" placeholder="Asignar..." class="new-clave-input w-24 rounded-md border-gray-300 dark:border-slate-600 shadow-sm p-2 text-sm" data-id="${item.id}" autocomplete="off">
                </td>
                <td class="px-4 py-4">
                    <button class="save-new-clave-btn px-3 py-2 rounded-lg text-xs font-bold text-white transition-colors bg-indigo-500 hover:bg-indigo-600" data-id="${item.id}">
                        <i class="fa-solid fa-save mr-1"></i> Guardar
                    </button>
                </td>
            `;
        } else { 
            if (reportType === 'labels') {
                cells += `<td class="px-4 py-4">
                    <button class="report-label-done-btn px-3 py-1 rounded-lg text-xs font-bold text-white transition-colors bg-green-500 hover:bg-green-600" data-clave="${clave}">
                        HECHO
                    </button>
                </td>`;
            } 
            else if (withCheckboxes && reportType) {
                const isChecked = state.reportCheckboxes[reportType] ? (state.reportCheckboxes[reportType][clave] || false) : false;
                cells += `<td class="px-4 py-4"><input type="checkbox" class="rounded report-item-checkbox" data-clave="${clave}" data-report-type="${reportType}" ${isChecked ? 'checked' : ''}></td>`;
            }
            
            if (headers.includes('Clave Única')) cells += `<td class="px-4 py-4 text-sm">${clave}</td>`;
            if (headers.includes('Descripción')) cells += `<td class="px-4 py-4 text-sm">${item['DESCRIPCION']}</td>`;
            if (headers.includes('Serie')) cells += `<td class="px-4 py-4 text-sm">${item['SERIE'] || 'N/A'}</td>`;
            if (headers.includes('Usuario')) cells += `<td class="px-4 py-4 text-sm">${item['NOMBRE DE USUARIO'] || 'N/A'}</td>`;
            if (headers.includes('Marca')) cells += `<td class="px-4 py-4 text-sm">${item['MARCA'] || 'N/A'}</td>`;
            if (headers.includes('Modelo')) cells += `<td class="px-4 py-4 text-sm">${item['MODELO'] || 'N/A'}</td>`;
            if (headers.includes('Ubicado')) cells += `<td classs="px-4 py-4 text-sm">${item['UBICADO'] || 'NO'}</td>`;
            if (headers.includes('Área Original')) cells += `<td class="px-4 py-4 text-sm">${item.areaOriginal}</td>`;
            if (headers.includes('Nota')) cells += `<td class" class="px-4 py-4 text-sm">${state.notes[clave] || 'N/A'}</td>`;
            if (headers.includes('Usuario/Área Actual')) {
                const currentUser = state.resguardantes.find(u => u.name === item['NOMBRE DE USUARIO']);
                cells += `<td class="px-4 py-4 text-sm">${item['NOMBRE DE USUARIO']} (Área: ${currentUser?.area || 'N/A'})</td>`;
            }
        }
        
        row.innerHTML = cells;
        tableBody.appendChild(row);
    });

    modal.classList.add('show');
}

// --- FUNCIONES AUXILIARES DEL CROQUIS (LAYOUT) ---

function getAreaColor(areaId) {
    if (!state.layoutItemColors[areaId]) {
        let hash = 0;
        for (let i = 0; i < String(areaId).length; i++) {
            hash = String(areaId).charCodeAt(i) + ((hash << 5) - hash);
        }
        const h = hash % 360; 
        const s = 70 + (hash % 20); 
        const l = 55 + (hash % 10); 
        state.layoutItemColors[areaId] = `hsl(${h}, ${s}%, ${l}%)`;
        saveState(); 
    }
    return state.layoutItemColors[areaId];
}

function getLocationIcon(locationBase) {
    const base = String(locationBase).toUpperCase();
    if (base.includes('OFICINA')) return 'fa-solid fa-building';
    if (base.includes('CUBICULO') || base.includes('CUBÍCULO')) return 'fa-solid fa-user';
    if (base.includes('BODEGA')) return 'fa-solid fa-box-archive';
    if (base.includes('PASILLO')) return 'fa-solid fa-road';
    if (base.includes('SALA DE JUNTAS')) return 'fa-solid fa-users';
    if (base.includes('SECRETARIAL')) return 'fa-solid fa-keyboard';
    if (base.includes('FOTOCOPIADO')) return 'fa-solid fa-print';
    return 'fa-solid fa-location-dot'; 
}

function populateLayoutSidebar() {
    const container = elements.layoutEditor.sidebar;
    container.innerHTML = '';
    
    const locationsMap = new Map();

    state.resguardantes.forEach(user => {
        const userLocations = (user.locations && user.locations.length > 0) 
                              ? user.locations 
                              : [user.locationWithId || 'Sin Ubicación'];

        userLocations.forEach(locId => {
            if (!locId) return;

            if (!locationsMap.has(locId)) {
                const baseMatch = locId.match(/^(.*)\s\d+$/);
                const locationBase = baseMatch ? baseMatch[1] : locId;

                locationsMap.set(locId, {
                    locationBase: locationBase,
                    areaId: user.area, 
                    users: []
                });
            }
            locationsMap.get(locId).users.push(user.name);
        });
    });

    const itemsOnCurrentPage = state.mapLayout[state.currentLayoutPage] || {};
    const sortedLocations = Array.from(locationsMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

    sortedLocations.forEach(([locId, data]) => {
        const el = document.createElement('div');
        el.className = 'layout-shape draggable-item';
        el.dataset.locationId = locId;
        el.dataset.areaId = data.areaId; 
        
        if (itemsOnCurrentPage[locId]) {
            el.classList.add('hidden'); 
        }
        
        const maxUsersToShow = 3;
        let usersHtml = data.users.slice(0, maxUsersToShow).map(name => `<li>${name}</li>`).join('');
        if (data.users.length > maxUsersToShow) {
            usersHtml += `<li><em class="text-xs text-gray-500">+ ${data.users.length - maxUsersToShow} más...</em></li>`;
        }

        const iconClass = getLocationIcon(data.locationBase);
        const areaColor = getAreaColor(data.areaId);
        const colorDotHtml = `<div class="area-color-dot" style="background-color: ${areaColor};"></div>`;

        el.innerHTML = `
            ${colorDotHtml}
            <h5><i class="${iconClass} location-icon"></i>${locId}</h5>
            <ul>${usersHtml}</ul>
        `;
        container.appendChild(el);
    });

    if (sortedLocations.length === 0) {
        container.innerHTML = '<p class="text-xs text-gray-400 text-center p-4">No hay ubicaciones registradas en los usuarios.</p>';
    }
}

function updateLayoutPagination() {
    const { pageName, pagePrev, pageNext, pageRemove } = elements.layoutEditor;
    pageName.value = state.layoutPageNames[state.currentLayoutPage] || state.currentLayoutPage;
    
    const pageKeys = Object.keys(state.layoutPageNames);
    const currentIndex = pageKeys.indexOf(state.currentLayoutPage);
    
    pagePrev.disabled = currentIndex <= 0;
    pageNext.disabled = currentIndex >= pageKeys.length - 1;
    pageRemove.disabled = pageKeys.length <= 1; 
}

// --- MODALES ESPECÍFICOS ---

function showEditAdicionalModal(id) {
    if (state.readOnlyMode) return;
    const item = state.additionalItems.find(i => i.id === id);
    if (!item) return;

    const { modal, form, saveBtn } = elements.editAdicionalModal;
    form.elements['clave'].value = item.clave || '';
    form.elements['descripcion'].value = item.descripcion || '';
    form.elements['marca'].value = item.marca || '';
    form.elements['modelo'].value = item.modelo || '';
    form.elements['serie'].value = item.serie || '';
    form.elements['area'].value = item.area || '';
    form.elements['personal'].value = item.personal || 'No';
    
    saveBtn.dataset.id = id;
    modal.classList.add('show');
}

function showEditUserModal(index) {
    if (state.readOnlyMode) return;
    const user = state.resguardantes[index];
    
    elements.editUserModal.name.value = user.name;
    elements.editUserModal.areaSelect.value = user.area;
    
    if (user.locations && user.locations.length > 0) {
        tempEditUserLocations = [...user.locations];
    } else {
        tempEditUserLocations = user.locationWithId ? [user.locationWithId] : [];
    }
    
    // La función helper renderEditTempLocations se definirá localmente o en logic.js 
    // pero manipulamos el DOM aquí.
    const container = elements.editUserModal.locationsList;
    if (!tempEditUserLocations || tempEditUserLocations.length === 0) {
        container.innerHTML = '<p class="text-xs text-gray-400 italic w-full text-center self-center empty-msg">Añade al menos una ubicación con el botón +</p>';
    } else {
        container.innerHTML = tempEditUserLocations.map((loc, index) => `
            <span class="location-chip">
                ${loc}
                <i class="fa-solid fa-xmark remove-edit-loc-btn cursor-pointer text-red-500 hover:text-red-700 ml-2" data-index="${index}"></i>
            </span>
        `).join('');
    }
    
    elements.editUserModal.locationType.value = 'OFICINA';
    elements.editUserModal.locationManual.value = '';
    elements.editUserModal.locationManual.classList.add('hidden');
    elements.editUserModal.saveBtn.dataset.userIndex = index;
    elements.editUserModal.modal.classList.add('show');
}

function showItemDetailsModal(clave) {
     const item = state.inventory.find(i => i['CLAVE UNICA'] === clave);
     if (!item) return;

     const { modal, title, content } = elements.itemDetailsModal;
     title.textContent = `Detalles: ${item['CLAVE UNICA']}`;
     
     const userData = state.resguardantes.find(u => u.name === item['NOMBRE DE USUARIO']);
     let loc = 'N/A';
     if (userData) {
        loc = (userData.locations && userData.locations.length > 0) ? userData.locations.join(', ') : userData.locationWithId;
     }

     const userDetails = userData 
        ? `<strong>Usuario:</strong> ${userData.name}<br>
           <strong>Área:</strong> ${userData.area}<br>
           <strong>Ubicación:</strong> ${loc}`
        : `<strong>Usuario:</strong> ${item['NOMBRE DE USUARIO'] || 'No asignado'}`;

     content.innerHTML = `
        <p><strong>Descripción:</strong> ${item.DESCRIPCION || 'N/A'}</p>
        <p><strong>Marca:</strong> ${item.MARCA || 'N/A'}</p>
        <p><strong>Modelo:</strong> ${item.MODELO || 'N/A'}</p>
        <p><strong>Serie:</strong> ${item.SERIE || 'N/A'}</p>
        <hr class="my-2">
        <p>${userDetails}</p>
     `;
     modal.classList.add('show');
}

function showUserDetailView(userId) {
    const user = state.resguardantes.find(u => u.id === userId);
    if (!user) return;

    const { modal, title, name, area, location, photo, noPhoto } = elements.userDetailView;
    
    title.textContent = 'Detalles del Usuario';
    name.textContent = user.name;
    area.textContent = state.areaNames[user.area] || `Área ${user.area}`;
    
    if (user.locations && user.locations.length > 0) {
        location.innerHTML = `<ul class="list-disc list-inside">${user.locations.map(l => `<li>${l}</li>`).join('')}</ul>`;
    } else {
        location.textContent = user.locationWithId || 'Sin ubicación';
    }
    
    photo.classList.add('hidden');
    noPhoto.classList.remove('hidden');
    photo.src = '';

    if (state.locationPhotos[user.locationWithId]) {
        photoDB.getItem('photos', `location-${user.locationWithId}`).then(imageBlob => {
            if (imageBlob) {
                const objectURL = URL.createObjectURL(imageBlob);
                photo.src = objectURL;
                photo.onload = () => URL.revokeObjectURL(objectURL);
                photo.classList.remove('hidden');
                noPhoto.classList.add('hidden');
            }
        }).catch(() => {
            photo.classList.add('hidden');
            noPhoto.classList.remove('hidden');
            photo.src = '';
        });
    }
    modal.classList.add('show');
}

function showAdicionalDetailView(itemId) {
    const item = state.additionalItems.find(i => i.id === itemId);
    if (!item) return;

    const view = elements.adicionalDetailView;
    
    view.title.textContent = 'Detalles del Bien Adicional';
    view.descripcion.textContent = item.descripcion || 'N/A';
    view.clave.textContent = item.clave || 'N/A';
    view.claveAsignada.textContent = item.claveAsignada || 'N/A';
    view.marca.textContent = item.marca || 'N/A';
    view.modelo.textContent = item.modelo || 'N/A';
    view.serie.textContent = item.serie || 'N/A';
    view.area.textContent = item.area || 'N/A';
    view.usuario.textContent = item.usuario || 'N/A';
    
    if (view.ubicacionEspecifica) {
        view.ubicacionEspecifica.textContent = item.ubicacionEspecifica || 'No registrada (Ubicación general)';
    }

    let tipoText = 'Institucional';
    if (item.personal === 'Si') {
        if (item.tieneFormatoEntrada === true) {
            tipoText = 'Personal (Con Formato)';
        } else if (item.tieneFormatoEntrada === false) {
            tipoText = 'Personal (Sin Formato - Regularizar)';
        } else {
            tipoText = 'Personal (Estado de formato no registrado)';
        }
    }
    view.tipo.textContent = tipoText;

    view.photo.classList.add('hidden');
    view.noPhoto.classList.remove('hidden');
    view.photo.src = '';

    if (state.additionalPhotos[item.id]) {
        photoDB.getItem('photos', `additional-${item.id}`).then(imageBlob => {
            if (imageBlob) {
                const objectURL = URL.createObjectURL(imageBlob);
                view.photo.src = objectURL;
                view.photo.onload = () => URL.revokeObjectURL(objectURL);
                view.photo.classList.remove('hidden');
                view.noPhoto.classList.add('hidden');
            }
        }).catch(() => {
            view.photo.classList.add('hidden');
            view.noPhoto.classList.remove('hidden');
            view.photo.src = '';
        });
    }
    view.modal.classList.add('show');
}

function showQrModal(clave) {
    const { modal, container, title } = elements.qrDisplayModal;
    container.innerHTML = '';
    title.textContent = `Código QR del Bien: ${clave}`;
    new QRCode(container, {
        text: clave,
        width: 200,
        height: 200,
        correctLevel: QRCode.CorrectLevel.H
    });
    modal.classList.add('show');
}

function showNotesModal(clave) {
    const selectedClaves = clave ? [clave] : Array.from(document.querySelectorAll('.inventory-item-checkbox:checked')).map(cb => cb.closest('tr').dataset.clave);
    if (selectedClaves.length === 0) {
        if(!clave) return showToast('Seleccione al menos un bien.', 'error');
        return;
    }

    if (selectedClaves.length > 1) {
        elements.noteTextarea.value = '';
        elements.noteTextarea.placeholder = `Añadir una nota a los ${selectedClaves.length} bienes seleccionados...`;
    } else {
        elements.noteTextarea.value = state.notes[selectedClaves[0]] || '';
        elements.noteTextarea.placeholder = 'Escribe tu nota aquí...';
    }

    elements.noteSaveBtn.dataset.claves = JSON.stringify(selectedClaves);
    elements.notesModal.classList.add('show');
}