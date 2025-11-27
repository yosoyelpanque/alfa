/* js/logic.js */

// --- LÓGICA DE NEGOCIO Y GESTIÓN DE DATOS ---

function logActivity(action, details = '') {
    const timestamp = new Date().toLocaleString('es-MX');
    const logEntry = `[${timestamp}] ${action}: ${details}`;
    
    state.activityLog.push(logEntry);

    if (state.activityLog.length > 500) {
        state.activityLog = state.activityLog.slice(-500); 
    }
}

function recalculateLocationCounts() {
    state.locations = {};
    
    state.resguardantes.forEach(user => {
        let locsToProcess = [];
        if (user.locations && Array.isArray(user.locations) && user.locations.length > 0) {
            locsToProcess = user.locations;
        } else if (user.locationWithId) {
            locsToProcess = [user.locationWithId];
        }

        locsToProcess.forEach(locFull => {
            if (!locFull) return;
            const baseMatch = locFull.match(/^(.*?)\s*(\d+)$/);
            
            let base;
            if (baseMatch) {
                base = baseMatch[1].trim().toUpperCase(); 
            } else {
                base = locFull.trim().toUpperCase();
            }

            state.locations[base] = (state.locations[base] || 0) + 1;
        });
    });
}

// --- ACCIONES DE INVENTARIO ---

function handleInventoryActions(action) {
    if (state.readOnlyMode) return showToast('Modo de solo lectura: no se pueden realizar acciones.', 'warning');
    const selectedClaves = Array.from(document.querySelectorAll('.inventory-item-checkbox:checked')).map(cb => cb.closest('tr').dataset.clave);
    if (selectedClaves.length === 0) return showToast('Seleccione al menos un bien.', 'error');
    
    if (action === 'desubicar') {
        showConfirmationModal('Des-ubicar Bienes', `¿Estás seguro de que quieres marcar ${selectedClaves.length} bien(es) como NO ubicados? Esto eliminará la asignación de usuario.`, () => {
            selectedClaves.forEach(clave => {
                const item = state.inventory.find(i => i['CLAVE UNICA'] === clave);
                if (item) {
                    item.UBICADO = 'NO';
                    item['NOMBRE DE USUARIO'] = '';
                    item['IMPRIMIR ETIQUETA'] = 'NO'; 
                    item.fechaUbicado = null;
                    item.areaIncorrecta = false;
                    logActivity('Bien des-ubicado', `Clave: ${clave}`);
                    checkAreaCompletion(item.areaOriginal); 
                }
            });
            showToast(`${selectedClaves.length} bien(es) marcado(s) como NO ubicado(s).`);
            filterAndRenderInventory(); renderDashboard(); saveState();
        });
        return; 
    }

    if (!state.activeResguardante) {
        return showToast('Debe activar un usuario para poder ubicar o re-etiquetar bienes.', 'error');
    }
    const activeUser = state.activeResguardante;
    const { searchInput } = elements.inventory;

    selectedClaves.forEach(clave => {
        const item = state.inventory.find(i => i['CLAVE UNICA'] === clave);
        if (!item) return;

        const isAssignedToOther = item.UBICADO === 'SI' && item['NOMBRE DE USUARIO'] && item['NOMBRE DE USUARIO'] !== activeUser.name;
        
        const processItem = () => {
            assignItem(item, activeUser); 
            
            if (action === 're-etiquetar') {
                item['IMPRIMIR ETIQUETA'] = 'SI';
                logActivity('Bien marcado para re-etiquetar', `Clave: ${clave}, Usuario: ${activeUser.name}`);
            } else if (action === 'ubicar') {
                if (item['IMPRIMIR ETIQUETA'] === 'SI') {
                    item['IMPRIMIR ETIQUETA'] = 'NO';
                    logActivity('Marca de re-etiquetar quitada al ubicar', `Clave: ${clave}, Usuario: ${activeUser.name}`);
                } else {
                    logActivity('Bien ubicado', `Clave: ${clave}, Usuario: ${activeUser.name}`);
                }
            }
        };

        if (isAssignedToOther) {
            showConfirmationModal('Reasignar Bien', `El bien ${clave} ya está asignado a ${item['NOMBRE DE USUARIO']}. ¿Deseas reasignarlo a ${activeUser.name}?`, () => {
                logActivity('Bien reasignado', `Clave: ${clave} de ${item['NOMBRE DE USUARIO']} a ${activeUser.name}`);
                processItem();
                showToast(`Bien ${clave} reasignado a ${activeUser.name}.`);
                filterAndRenderInventory(); renderDashboard(); saveState();
            });
        } else {
            processItem(); 
        }
    });
    
    const requiresConfirmation = selectedClaves.some(clave => {
         const item = state.inventory.find(i => i['CLAVE UNICA'] === clave);
         return item && item.UBICADO === 'SI' && item['NOMBRE DE USUARIO'] && item['NOMBRE DE USUARIO'] !== activeUser.name;
    });

    if (!requiresConfirmation) {
         const message = action === 'ubicar' ? `Se ubicaron ${selectedClaves.length} bienes.` : `Se marcaron ${selectedClaves.length} bienes para re-etiquetar y fueron ubicados.`;
         showToast(message);
         searchInput.value = '';
         searchInput.focus();
         filterAndRenderInventory(); renderDashboard(); saveState();
    } else {
        showToast(`Algunos bienes requerían confirmación para reasignar.`);
        document.querySelectorAll('.inventory-item-checkbox:checked').forEach(cb => cb.checked = false);
    }
}

function assignItem(item, user) {
    const selectDesktop = document.getElementById('active-user-location-select');
    const preciseLocation = selectDesktop ? selectDesktop.value : (user.locationWithId || 'N/A');

    item.UBICADO = 'SI';
    item['NOMBRE DE USUARIO'] = user.name;
    item.fechaUbicado = new Date().toISOString();
    item.areaIncorrecta = item.areaOriginal !== user.area;
    item.ubicacionEspecifica = preciseLocation; 
    
    logActivity('Bien Ubicado', `Clave: ${item['CLAVE UNICA']} anclado a: ${preciseLocation}`);

    checkAreaCompletion(item.areaOriginal);
    checkInventoryCompletion();
}

function checkInventoryCompletion() {
    if (state.inventoryFinished || state.inventory.length === 0) return;

    const allLocated = state.inventory.every(item => item.UBICADO === 'SI');
    if (allLocated) {
        state.inventoryFinished = true;
        logActivity('Inventario completado', 'Todos los bienes han sido ubicados.');
        showConfirmationModal(
            '¡Inventario Completado!',
            '¡Felicidades! Has ubicado todos los bienes. ¿Deseas generar el Resumen de Sesión y el Plan de Acción?',
            () => { 
                showPreprintModal('session_summary');
            }
        );
        saveState();
    }
}

function checkAreaCompletion(areaId) {
    if (!areaId || state.closedAreas[areaId]) {
        return; 
    }

    const areaItems = state.inventory.filter(item => item.areaOriginal === areaId);
    const isAreaComplete = areaItems.length > 0 && areaItems.every(item => item.UBICADO === 'SI');
    const wasPreviouslyComplete = !!state.completedAreas[areaId];

    if (isAreaComplete && !wasPreviouslyComplete) {
        state.completedAreas[areaId] = true; 
        logActivity('Área completada', `Todos los bienes del área ${areaId} han sido ubicados.`);
        showToast(`¡Área ${state.areaNames[areaId] || areaId} completada! Puedes generar el Acta de Cierre desde la pestaña de Ajustes.`);
        saveState(); 
        renderLoadedLists(); 
    } else if (!isAreaComplete && wasPreviouslyComplete) {
        delete state.completedAreas[areaId];
        logActivity('Área ya no completada', `El área ${areaId} ahora tiene bienes pendientes.`);
        saveState();
        renderLoadedLists(); 
    }
}

function deleteListAndRefresh(listId) {
    const listToDelete = state.inventory.find(i => i.listId === listId);
    if (!listToDelete) return;

    logActivity('Listado eliminado', `Archivo: ${listToDelete.fileName}, Área: ${listToDelete.areaOriginal}`);
    state.inventory = state.inventory.filter(item => item.listId !== listId);
    showToast(`Listado "${listToDelete.fileName}" eliminado.`);
    updateSerialNumberCache();
    saveState();
    renderDashboard();
    populateAreaSelects();
    populateReportFilters();
    currentPage = 1;
    filterAndRenderInventory();
    renderLoadedLists();
}

function deleteAdditionalItem(itemId, transferredPhoto = false) {
    const item = state.additionalItems.find(i => i.id === itemId);
    if (!item) return;

    state.additionalItems = state.additionalItems.filter(i => i.id !== itemId);
    
    if (!transferredPhoto) {
        photoDB.deleteItem('photos', `additional-${itemId}`);
    }
    delete state.additionalPhotos[itemId];
    
    renderAdicionalesList(); 
    renderDashboard(); 
    saveState(); 
    updateSerialNumberCache();
    logActivity('Bien adicional eliminado', `Descripción: ${item.descripcion}`);
    showToast('Bien adicional eliminado.');
}

// --- GENERACIÓN DE REPORTES (LÓGICA) ---

function generateSessionSummary(options = {}) {
    const { author, areaResponsible, location, date } = options;
    const userMap = new Map(state.resguardantes.map(user => [user.name, user]));
    
    logActivity('Resumen de Sesión', 'Generado resumen de sesión.');

    const involvedAreas = [...new Set(state.inventory.map(i => i.areaOriginal))];
    const totalAdditional = state.additionalItems.length;
    const personalAdditional = state.additionalItems.filter(i => i.personal === 'Si').length;
    const labelsToPrint = state.inventory.filter(i => i['IMPRIMIR ETIQUETA'] === 'SI').length;
    const itemsLocated = state.inventory.filter(i => i.UBICADO === 'SI').length;
    const itemsPending = state.inventory.length - itemsLocated;

    const activeDates = new Set();
    
    state.inventory.forEach(item => {
        if (item.UBICADO === 'SI' && item.fechaUbicado) {
            const day = item.fechaUbicado.split('T')[0];
            activeDates.add(day);
        }
    });

    state.additionalItems.forEach(item => {
        if (item.fechaRegistro) {
            const day = item.fechaRegistro.split('T')[0];
            activeDates.add(day);
        }
    });

    const daysCount = activeDates.size;
    const sortedDates = Array.from(activeDates).sort();
    const firstDate = sortedDates[0] || 'N/A';
    const lastDate = sortedDates[sortedDates.length - 1] || 'N/A';

    const duration = daysCount > 0 
        ? `${daysCount} día(s) de actividad efectiva (${firstDate} al ${lastDate})` 
        : 'Sin actividad registrada aún';

    const itemsARegularizar = state.additionalItems.filter(item => item.personal === 'Si' && item.tieneFormatoEntrada === false);
    let regularizarHtml = '';
    if(itemsARegularizar.length > 0) {
        regularizarHtml = '<h2>Acciones de Seguimiento</h2><ul>';
        itemsARegularizar.forEach(item => {
            regularizarHtml += `<li>Recuerda a <strong>${item.usuario}</strong> que debe regularizar la entrada de: <em>${item.descripcion}</em>.</li>`;
        });
        regularizarHtml += '</ul>';
    }
    
    document.getElementById('print-session-location').innerHTML = `<b>Ubicación Física del Inventario:</b> ${location}`;
    
    let areasHtml = '';
    if (involvedAreas.length > 0) {
        areasHtml = '<h2>Detalle de Áreas</h2><ul>';
        involvedAreas.forEach(area => {
            const areaName = state.areaNames[area] || `Área ${area}`;
            const totalBienes = state.inventory.filter(i => i.areaOriginal === area).length;
            areasHtml += `<li><strong>${areaName}:</strong> Cuenta con <strong>${totalBienes}</strong> bienes.</li>`;
        });
        areasHtml += '</ul>';
    }
    document.getElementById('print-session-areas').innerHTML = areasHtml;

    const locationCounts = state.resguardantes.reduce((acc, user) => {
        if (user.locations && user.locations.length > 0) {
            user.locations.forEach(loc => {
                 const base = loc.replace(/\s\d+$/, '');
                 acc[base] = (acc[base] || 0) + 1;
            });
        } else {
            const loc = user.location || 'Sin Ubicación';
            acc[loc] = (acc[loc] || 0) + 1;
        }
        return acc;
    }, {});

    let locationsHtml = '';
    if (Object.keys(locationCounts).length > 0) {
        locationsHtml = '<h2>Distribución de Ubicaciones Físicas</h2><ul>';
        Object.entries(locationCounts).forEach(([location, count]) => {
            locationsHtml += `<li><strong>${location}:</strong> ${count} ${count > 1 ? 'registros' : 'registro'}</li>`;
        });
        locationsHtml += '</ul>';
    }
    document.getElementById('print-session-locations').innerHTML = locationsHtml;

    document.getElementById('print-session-stats-general').innerHTML = `
        <h2>Estadísticas Generales</h2>
        <div class="print-summary-grid">
            <div class="print-summary-item"><strong>${itemsLocated}</strong><span>Bienes Encontrados</span></div>
            <div class="print-summary-item"><strong>${itemsPending}</strong><span>Bienes Pendientes de Ubicar</span></div>
            <div class="print-summary-item"><strong>${totalAdditional}</strong><span>Bienes Adicionales Encontrados</span></div>
            <div class="print-summary-item"><strong>${personalAdditional}</strong><span>Bienes Personales</span></div>
            <div class="print-summary-item"><strong>${labelsToPrint}</strong><span>Bienes por etiquetar</span></div>
            <div class="print-summary-item"><strong>${duration}</strong><span>Tiempo de Trabajo</span></div>
        </div>
    `;

    const stats = getDetailedStats();
    let statsHtml = '<h2>Estadísticas Detalladas de la Sesión</h2>';
    let assignedUsersHtml = `<div class="print-section"><p><strong>Bienes Asignados por Usuario</strong></p>`;
    const assignedEntries = Object.entries(stats.assignedByUser);
    if (assignedEntries.length === 0) {
        assignedUsersHtml += `<p style="color: #666;">No hay datos.</p></div>`;
    } else {
        assignedUsersHtml += '<ul>';
        assignedEntries.forEach(([user, items]) => {
            const userData = userMap.get(user);
            const userDetails = userData ? ` (Área: ${userData.area}, Ubicación: ${userData.locationWithId})` : '';
            assignedUsersHtml += `<li><strong>${user}</strong>${userDetails}: ${items.length}</li>`;
        });
        assignedUsersHtml += '</ul></div>';
    }
    statsHtml += assignedUsersHtml;
    
    const generateHtmlList = (title, data) => {
        let listHtml = `<div class="print-section"><p><strong>${title}</strong></p>`;
        const entries = Object.entries(data);
        if (entries.length === 0) {
            listHtml += `<p style="color: #666;">No hay datos.</p></div>`;
            return listHtml;
        }
        listHtml += '<ul>';
        entries.forEach(([key, value]) => {
            listHtml += `<li><strong>${key || 'Sin Asignar'}:</strong> ${value.length}</li>`;
        });
        listHtml += '</ul></div>';
        return listHtml;
    };

    statsHtml += generateHtmlList('Bienes Pendientes por Área:', stats.pendingByArea);
    statsHtml += generateHtmlList('Etiquetas Pendientes por Usuario:', stats.labelsByUser);
    statsHtml += generateHtmlList('Etiquetas Pendientes por Área:', stats.labelsByArea);

    document.getElementById('print-session-stats-detailed').innerHTML = statsHtml;
    document.getElementById('print-session-actions').innerHTML = regularizarHtml;

    document.getElementById('print-session-author-name').textContent = author;
    document.getElementById('print-session-responsible-name').textContent = areaResponsible;
    
    preparePrint('print-session-summary', { date });
}

function generateTasksReport(options = {}) {
    const { date } = options;
    
    const itemsWithNotes = Object.keys(state.notes).filter(key => state.notes[key].trim() !== '');
    const itemsWithPendingLabels = state.inventory.filter(item => item['IMPRIMIR ETIQUETA'] === 'SI');
    const mismatchedItems = state.inventory.filter(item => item.areaIncorrecta);
    const itemsARegularizar = state.additionalItems.filter(item => item.personal === 'Si' && item.tieneFormatoEntrada === false);
    
    const labelsByUser = itemsWithPendingLabels.reduce((acc, item) => {
        const user = item['NOMBRE DE USUARIO'] || 'Sin Asignar';
        if (!acc[user]) acc[user] = 0;
        acc[user]++;
        return acc;
    }, {});

    const notesList = itemsWithNotes.map(clave => {
        const item = state.inventory.find(i => i['CLAVE UNICA'] === clave);
        const desc = item ? item['DESCRIPCION'].substring(0, 30) + '...' : 'Desconocido';
        return `<li><b>${clave} (${desc}):</b> ${state.notes[clave]}</li>`;
    }).join('');

    let contentHtml = '';

    if (itemsWithNotes.length === 0 && itemsWithPendingLabels.length === 0 && mismatchedItems.length === 0 && itemsARegularizar.length === 0) {
        contentHtml = '<div style="padding:20px; text-align:center; border: 2px dashed #ccc;"><h2>¡Excelente! No hay acciones pendientes.</h2><p>El inventario está limpio.</p></div>';
    } else {
        contentHtml += `<div class="print-section" style="margin-top:0;">`;
        
        if (itemsARegularizar.length > 0 || mismatchedItems.length > 0) {
            contentHtml += `<h3>🔴 Prioridad Alta: Regularización y Ubicación</h3>`;
            contentHtml += `<table class="print-table" style="margin-bottom: 15px;">
                <thead><tr><th style="width:150px;">Tipo</th><th>Detalle y Acción</th></tr></thead>
                <tbody>`;
            
            itemsARegularizar.forEach(item => {
                contentHtml += `<tr>
                    <td><strong>Bien Personal s/Formato</strong></td>
                    <td>Usuario: <strong>${item.usuario}</strong>. Bien: ${item.descripcion}. <br><em>Acción: Solicitar formato de entrada o retirar bien.</em></td>
                </tr>`;
            });

            mismatchedItems.forEach(item => {
                const user = item['NOMBRE DE USUARIO'];
                contentHtml += `<tr>
                    <td><strong>Bien Fuera de Área</strong></td>
                    <td>Clave: <strong>${item['CLAVE UNICA']}</strong> (${item.DESCRIPCION}). <br>Área Orig: ${item.areaOriginal} -> Actual: ${state.resguardantes.find(u=>u.name===user)?.area || '?'}. <br><em>Acción: Transferir administrativamente o devolver físicamente.</em></td>
                </tr>`;
            });
            contentHtml += `</tbody></table>`;
        }

        if (Object.keys(labelsByUser).length > 0) {
            contentHtml += `<h3>🟡 Administrativo: Etiquetado Pendiente</h3>`;
            contentHtml += `<div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 15px;">`;
            Object.entries(labelsByUser).forEach(([user, count]) => {
                contentHtml += `<div style="border:1px solid #ccc; padding: 5px 10px; background: #f9f9f9;">
                    <strong>${user}:</strong> ${count} etiquetas
                </div>`;
            });
            contentHtml += `</div>`;
        }

        if (notesList.length > 0) {
            contentHtml += `<h3>🔵 Notas de Seguimiento</h3>`;
            contentHtml += `<ul style="font-size: 0.85em; margin-top:5px;">${notesList}</ul>`;
        }

        contentHtml += `</div>`;
    }

    if (options.returnAsHtml) {
        return `<h2>Plan de Acción Ejecutivo</h2>${contentHtml}`;
    }

    logActivity('Plan de Acción', 'Generado plan ejecutivo simplificado.');
    
    document.getElementById('print-tasks-content').innerHTML = contentHtml;
    preparePrint('print-tasks-report', { date });
}

function generateAreaClosureReport(options = {}) {
    const { areaId, responsible, location, areaFullName, entrega, recibe, recibeCargo, date } = options;

    const areaItems = state.inventory.filter(item => item.areaOriginal === areaId);
    const usersInArea = state.resguardantes.filter(user => user.area === areaId).map(user => user.name);
    const additionalItemsInArea = state.additionalItems.filter(item => usersInArea.includes(item.usuario));
    const personalItemsInArea = additionalItemsInArea.filter(i => i.personal === 'Si').length;
    const labelsToPrintInArea = areaItems.filter(i => i['IMPRIMIR ETIQUETA'] === 'SI').length;
    
    const statsByUser = areaItems.reduce((acc, item) => {
        const user = item['NOMBRE DE USUARIO'];
        if (user) acc[user] = (acc[user] || 0) + 1;
        return acc;
    }, {});

    let userStatsHtml = '';
    const userEntries = Object.entries(statsByUser);
    if (userEntries.length > 0) {
        const userMap = new Map(state.resguardantes.map(user => [user.name, user]));
        userStatsHtml = '<h2>Estadísticas Detalladas por Usuario</h2><ul>';
        userEntries.sort((a,b) => b[1] - a[1]).forEach(([user, count]) => {
            const userData = userMap.get(user);
            const userDetails = userData ? ` (Área: ${userData.area}, Ubicación: ${userData.locationWithId})` : '';
            userStatsHtml += `<li><strong>${user}</strong>${userDetails}: ${count} bien(es) asignado(s)</li>`;
        });
        userStatsHtml += '</ul>';
    }

    const itemsARegularizar = additionalItemsInArea.filter(item => item.personal === 'Si' && item.tieneFormatoEntrada === false);
    let regularizarHtml = '';
    if(itemsARegularizar.length > 0) {
        regularizarHtml = '<h2>Acciones de Seguimiento</h2><ul>';
        itemsARegularizar.forEach(item => {
            regularizarHtml += `<li>Recuerda a <strong>${item.usuario}</strong> que debe regularizar la entrada de: <em>${item.descripcion}</em>.</li>`;
        });
        regularizarHtml += '</ul>';
    }

    document.getElementById('print-area-closure-name').textContent = areaFullName;
    document.getElementById('print-area-closure-info').innerHTML = `
        <div><b>Responsable del Área:</b> ${recibeCargo || 'No especificado'}</div>
        <div><b>Cargo:</b> ${recibeCargo || 'No especificado'}</div>
        <div><b>Responsable que Recibe:</b> ${responsible}</div>
        <div><b>Ubicación de Firma:</b> ${location}</div>
    `;
    
    document.getElementById('print-area-closure-summary').innerHTML = `
        <h2>Resumen Estadístico del Área</h2>
        <div class="print-summary-grid">
            <div class="print-summary-item"><strong>${areaItems.length}</strong><span>Bienes del Inventario Original</span></div>
            <div class="print-summary-item"><strong>${areaItems.length}</strong><span>Bienes Ubicados</span></div>
            <div class="print-summary-item"><strong>${additionalItemsInArea.length}</strong><span>Bienes Adicionales Encontrados</span></div>
            <div class="print-summary-item"><strong>${personalItemsInArea}</strong><span>Bienes Adicionales (Personales)</span></div>
            <div class="print-summary-item"><strong>${labelsToPrintInArea}</strong><span>Bienes por Re-etiquetar</span></div>
            <div class="print-summary-item"><strong>${usersInArea.length}</strong><span>Usuarios en el Área</span></div>
        </div>
    `;

    document.getElementById('print-area-closure-users').innerHTML = userStatsHtml;
    document.getElementById('print-area-closure-actions').innerHTML = regularizarHtml;
    
    document.getElementById('print-area-closure-author-name').textContent = entrega;
    document.getElementById('print-area-closure-responsible-name').textContent = recibe;

    state.closedAreas[areaId] = { responsible, location, date: new Date().toISOString() };
    logActivity('Acta de área cerrada', `Área: ${areaId}, Responsable que recibe: ${responsible}`);
    saveState();
    renderLoadedLists(); 

    preparePrint('print-area-closure', { date });
}

function generatePrintableResguardo(title, user, items, isAdicional = false, options = {}) {
    const {
        areaFullName = 'Área no especificada',
        entrega,
        recibe,
        recibeCargo, 
        isForArea, 
        isForUser,  
        date
    } = options;

     if (!user || user === 'all') {
        return showToast('Por favor, selecciona un usuario o área para generar el informe.', 'error');
    }
    if (items.length === 0) {
        return showToast(`No se encontraron bienes para el filtro seleccionado.`, 'error');
    }
    
    logActivity('Resguardo Impreso', `Resguardo para ${user} con ${items.length} bienes.`);
    
    const template = elements.printTemplates.resguardo;
    const signaturesContainer = document.getElementById('print-resguardo-signatures');
    const responsibleTitleEl = document.getElementById('print-resguardo-responsible-title');

    const responsibleNames = Object.values(state.areaDirectory).map(area => area.name);
    const isResponsableDeArea = responsibleNames.includes(user);

    let recibeTitulo = 'Usuario Resguardante'; 
    if (isAdicional && isForArea) {
        recibeTitulo = 'Responsable de Área';
    } else if (isResponsableDeArea) {
        recibeTitulo = 'Responsable de Área';
    }

    if ((isAdicional && isForArea) || isResponsableDeArea) {
        signaturesContainer.classList.add('center-single');
        responsibleTitleEl.textContent = recibeTitulo;
    } else {
        signaturesContainer.classList.remove('center-single');
        responsibleTitleEl.textContent = recibeTitulo;
    }

    document.getElementById('print-resguardo-title').textContent = title;
    document.getElementById('print-resguardo-area').textContent = areaFullName;
    
    const responsibleName = (isAdicional && isForArea) ? areaFullName : user;
    
    let introText = '';
    if (isAdicional && isForArea) { 
        introText = `Por medio de la presente, se hace constar que <strong>${responsibleName}</strong> recibe para su uso, resguardo y custodia los bienes que se detallan en el presente documento, comprometiéndose a su correcto uso y cuidado.`;
    } else { 
        if (isResponsableDeArea) {
            introText = `Quedo enterado, <strong>${user}</strong> que los Bienes Muebles que se encuentran listados en el presente resguardo, están a partir de la firma del mismo, bajo mi buen uso, custodia, vigilancia y conservación, en caso de daño, robo o extravío, se deberá notificar de inmediato a el Área Administrativa o Comisión para realizar el trámite administrativo correspondiente, por ningún motivo se podrá cambiar o intercambiar los bienes sin previa solicitud y autorización del Área Administrativa o Comisión.`;
        } else {
            introText = `Quedo enterado, <strong>${user}</strong> que los Bienes Muebles que se encuentran listados en el presente resguardo, están a partir de la firma del mismo, bajo mi buen uso, custodia, vigilancia y conservación, en caso de daño, robo o extravio, deberé notificar al jefe inmediato del Área Administrativa o Comisión para realizar el trámite administrativo correspondiente. Por ningún motivo se podra cambiar o intercambiar los bienes sin previa solicitud y autorización del jefe inmediato y/o responsable del inventario.`;
        }
    }
    
    document.getElementById('print-resguardo-text').innerHTML = introText;

    const tableHead = template.querySelector('thead');
    const tableBody = template.querySelector('tbody');
    
    const headerHtml = `<tr>
        <th class="col-num">#</th>
        <th class="col-clave">Clave</th>
        <th class="col-desc">Descripción</th>
        <th class="col-marca">Marca</th>
        <th class="col-modelo">Modelo</th>
        <th class="col-serie">Serie</th>
        <th class="col-area">Área Orig./Proc.</th>
        <th class="col-usuario">Usuario</th>
        <th class="col-status">Tipo de Bien</th>
    </tr>`;
    tableHead.innerHTML = headerHtml;

    const showAsteriskNote = items.some(item => 
        !!item.id && item.personal === 'Si' && item.tieneFormatoEntrada === false
    );

    tableBody.innerHTML = items.map((item, index) => {
        const isItemAdicional = !!item.id; 
        let asteriskHtml = '';
        if (isItemAdicional && item.personal === 'Si' && item.tieneFormatoEntrada === false) {
            asteriskHtml = ' <strong>*</strong>'; 
        }

        const desc = String(item.descripcion || item.DESCRIPCION || '');
        const clave = isItemAdicional ? (item.claveAsignada || item.clave || 'S/C') : item['CLAVE UNICA'];
        const marca = item.marca || item.MARCA;
        const modelo = item.modelo || item.MODELO;
        const serie = item.serie || item.SERIE;
        const areaCol = isItemAdicional ? (item.area || 'N/A') : item.areaOriginal;
        const usuarioCol = item.usuario || item['NOMBRE DE USUARIO'] || 'N/A';
        
        let statusCol = '';
        const itemArea = String(item.area || '').toUpperCase(); 

        if (isItemAdicional) {
            if (itemArea.includes('CONTRATO')) {
                statusCol = 'Arrendamiento';
            } else if (item.personal === 'Si') {
                statusCol = 'Personal';
            } else {
                statusCol = 'Cámara/Controlable';
            }
        } else {
            statusCol = 'Institucional'; 
        }

        return `<tr>
        <td class="col-num"></td>
        <td class="col-clave">${clave || ''}</td>
        <td class="col-desc">${desc}${asteriskHtml}</td>
        <td class="col-marca">${marca || ''}</td>
        <td class="col-modelo">${modelo || ''}</td>
        <td class="col-serie">${serie || ''}</td>
        <td class="col-area">${areaCol}</td>
        <td class="col-usuario">${usuarioCol}</td>
        <td class="col-status">${statusCol}</td>
    </tr>`;
    }).join('');

    const noteElement = document.getElementById('print-resguardo-note');
    if (showAsteriskNote) {
        noteElement.innerHTML = '<strong>* Favor de realizar entrada</strong>';
    } else {
        noteElement.innerHTML = ''; 
    }

    document.getElementById('print-resguardo-count').textContent = `Total de Bienes: ${items.length}`;
    
    document.getElementById('print-resguardo-author-name').textContent = entrega;
    document.getElementById('print-resguardo-author-title').textContent = recibeCargo; 
    document.getElementById('print-resguardo-responsible-name').textContent = recibe;

    preparePrint('print-resguardo', { date });
}

function generateSimplePendingReport(options = {}) {
    const { areaDisplay = 'Todas las Áreas', entrega, recibe, date } = options;
    const selectedArea = elements.reports.areaFilter.value;
    let pendingItems = state.inventory.filter(item => item.UBICADO === 'NO');

    if (selectedArea !== 'all') {
        pendingItems = pendingItems.filter(item => item.areaOriginal === selectedArea);
    }

    if (pendingItems.length === 0) {
        return showToast('No hay bienes pendientes para los filtros seleccionados.', 'info');
    }
    
    logActivity('Reporte Impreso', `Impresión de reporte de ${pendingItems.length} pendientes.`);

    const template = elements.printTemplates.simplePending;
    
    document.getElementById('print-simple-pending-area').textContent = areaDisplay;
    document.getElementById('print-simple-pending-author-name').textContent = entrega;
    document.getElementById('print-simple-pending-responsible-name').textContent = recibe;

    const tableHead = template.querySelector('thead');
    const tableBody = template.querySelector('tbody');
    
    tableHead.innerHTML = `<tr>
        <th class="col-num">#</th>
        <th class="col-clave">Clave</th>
        <th class="col-desc">Descripción</th>
        <th class="col-marca">Marca</th>
        <th class="col-modelo">Modelo</th>
        <th class="col-serie">Serie</th>
        <th class="col-area">Área Orig.</th>
    </tr>`;

    tableBody.innerHTML = pendingItems.map((item, index) => {
        return `<tr>
        <td class="col-num"></td>
        <td class="col-clave">${item['CLAVE UNICA'] || ''}</td>
        <td class="col-desc">${item['DESCRIPCION'] || ''}</td>
        <td class="col-marca">${item['MARCA'] || ''}</td>
        <td class="col-modelo">${item['MODELO'] || ''}</td>
        <td class="col-serie">${item['SERIE'] || ''}</td>
        <td class="col-area">${item.areaOriginal || ''}</td>
    </tr>`;
    }).join('');
    
    preparePrint('print-simple-pending', { date });
}

function generateInventoryReport(options = {}) {
    const selectedUser = elements.reports.userFilter.value;
    const selectedArea = elements.reports.areaFilter.value;

    let reportedItems = state.inventory;

    if (selectedUser !== 'all') {
        reportedItems = reportedItems.filter(item => item['NOMBRE DE USUARIO'] === selectedUser);
    }
    if (selectedArea !== 'all') {
        reportedItems = reportedItems.filter(item => item.areaOriginal === selectedArea);
    }

    renderReportTable(reportedItems, 'Reporte de Inventario', { 
        headers: ['Clave Única', 'Descripción', 'Marca', 'Modelo', 'Serie', 'Usuario', 'Ubicado', 'Área Original'] 
    });
    showToast(`Reporte generado con ${reportedItems.length} bienes.`);
}

function generateInstitutionalAdicionalesReport(options = {}) {
    const selectedUser = elements.reports.userFilter.value;
    const selectedArea = elements.reports.areaFilter.value;

    let institutionalItems = state.additionalItems.filter(item => item.personal === 'No');

    if (selectedArea !== 'all') {
        const usersInArea = state.resguardantes
            .filter(user => user.area === selectedArea)
            .map(user => user.name);
        institutionalItems = institutionalItems.filter(item => usersInArea.includes(item.usuario));
    }
    if (selectedUser !== 'all') {
        institutionalItems = institutionalItems.filter(item => item.usuario === selectedUser);
    }
    
    const reportOptions = {
        isInstitutionalReport: true, 
        headers: ['✓', 'Descripción', 'Clave Original', 'Área Procedencia', 'Marca', 'Serie', 'Usuario', 'Clave Asignada', 'Acción']
    };
    
    renderReportTable(institutionalItems, 'Regularización de Bienes Adicionales Institucionales', reportOptions);
    showToast(`Generado con ${institutionalItems.length} bienes institucionales.`);
    logActivity('Reporte Adicionales (Institucionales)', `Generado con ${institutionalItems.length} bienes.`);
}

function preparePrint(activeTemplateId, options = {}) {
    const { date } = options;
    const dateToPrint = date || new Date().toLocaleDateString('es-MX'); 
    
    document.querySelectorAll('.print-page').forEach(page => {
        page.classList.remove('active');
    });

    const activeTemplate = document.getElementById(activeTemplateId);
    if (activeTemplate) {
        const dateElement = activeTemplate.querySelector('.print-header-date');
        if (dateElement) {
            if (dateElement.id.includes('date')) { 
                 dateElement.textContent = `Fecha: ${dateToPrint}`;
            } else { 
                dateElement.textContent = dateToPrint;
            }
        }

        activeTemplate.classList.add('active');
        
        if (activeTemplateId === 'print-layout-view') {
            document.querySelectorAll('.print-page.layout-clone').forEach(clone => {
                const cloneDateEl = clone.querySelector('.print-header-date');
                if (cloneDateEl) cloneDateEl.textContent = `Fecha: ${dateToPrint}`;
                clone.classList.add('active');
            });
        }
        
        window.print();
    } else {
        showToast('Error: No se encontró la plantilla de impresión.', 'error');
    }
}