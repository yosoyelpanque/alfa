/* js/files.js */

// --- PROCESAMIENTO DE ARCHIVOS EXCEL (IMPORTACIÓN) ---

function processFile(file) {
    if (state.readOnlyMode) return showToast('Modo de solo lectura: no se pueden cargar nuevos archivos.', 'warning');
    const fileName = file.name;

    const proceedWithUpload = () => {
        elements.loadingOverlay.overlay.classList.add('show');
        elements.dashboard.headerAndDashboard.classList.add('hidden');
        
        elements.loadingOverlay.text.textContent = 'Leyendo archivo...';

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const tipoLibro = sheet['B7']?.v || sheet['L7']?.v || 'Sin Tipo';
                
                addItemsFromFile(sheet, tipoLibro, fileName);
            } catch (error) {
                console.error("Error processing file: ", error);
                showToast('Error al procesar el archivo. Asegúrate de que el formato es correcto.', 'error');
                elements.loadingOverlay.overlay.classList.remove('show');
            }
        };
        reader.onerror = () => {
            elements.loadingOverlay.overlay.classList.remove('show');
            showToast('Error al leer el archivo.', 'error');
        };
        reader.readAsBinaryString(file);
    };

    const isFileAlreadyLoaded = state.inventory.some(item => item.fileName === fileName);
    
    if (isFileAlreadyLoaded) {
        showConfirmationModal(
            'Archivo Duplicado',
            `El archivo "${fileName}" ya fue cargado. ¿Deseas reemplazar los datos existentes de este archivo con el nuevo?`,
            () => {
                const itemsFromThisFile = state.inventory.filter(item => item.fileName === fileName).length;
                logActivity('Archivo reemplazado', `Archivo "${fileName}" con ${itemsFromThisFile} bienes fue reemplazado.`);
                state.inventory = state.inventory.filter(item => item.fileName !== fileName);
                proceedWithUpload();
            }
        );
    } else {
        proceedWithUpload();
    }
}

function findReportDateSmart(sheet) {
    if (!sheet['!ref']) return 'S/F';
    
    const range = XLSX.utils.decode_range(sheet['!ref']);
    const maxRow = Math.min(range.e.r, 10); 
    const maxCol = Math.min(range.e.c, 30); 

    const dateRegex = /(\d{2})[\/\-](\d{2})[\/\-](\d{4})/;

    for (let R = 0; R <= maxRow; ++R) {
        for (let C = 0; C <= maxCol; ++C) {
            const cellRef = XLSX.utils.encode_cell({c: C, r: R});
            const cell = sheet[cellRef];

            if (!cell) continue;

            if (cell.t === 'n' && cell.v > 43000 && cell.v < 60000) {
                try {
                    const dateObj = XLSX.SSF.parse_date_code(cell.v);
                    if (dateObj && dateObj.d && dateObj.m && dateObj.y) {
                        const day = String(dateObj.d).padStart(2, '0');
                        const month = String(dateObj.m).padStart(2, '0');
                        return `${day}/${month}/${dateObj.y}`;
                    }
                } catch (e) { console.error('Error convirtiendo fecha Excel', e); }
            }

            if (cell.v) {
                const val = String(cell.v);
                const match = val.match(dateRegex);
                if (match) {
                    return match[0]; 
                }
            }
        }
    }
    return 'S/F'; 
}

function extractResponsibleInfo(sheet) {
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });
    const contentRows = data.filter(row => row.some(cell => cell !== null && String(cell).trim() !== ''));

    if (contentRows.length >= 2) {
        const nameRow = contentRows[contentRows.length - 2];
        const titleRow = contentRows[contentRows.length - 1];
        
        const name = nameRow.find(cell => cell !== null && String(cell).trim() !== '');
        const title = titleRow.find(cell => cell !== null && String(cell).trim() !== '');

        if (name && title && isNaN(name) && isNaN(title) && String(name).length > 3 && String(title).length > 3) {
            return { name: String(name).trim(), title: String(title).trim() };
        }
    }

    for (let i = 0; i < data.length; i++) {
        const row = data[i];
        for (let j = 0; j < row.length; j++) {
            if (String(row[j]).trim().toLowerCase() === 'responsable') {
                if (i + 3 < data.length) {
                    const name = data[i + 2] ? String(data[i + 2][j] || '').trim() : null;
                    const title = data[i + 3] ? String(data[i + 3][j] || '').trim() : null;
                    if (name && title) return { name, title };
                }
            }
        }
    }
    
    return null;
}

function addItemsFromFile(sheet, tipoLibro, fileName) {
    const areaString = sheet['A10']?.v || 'Sin Área';
    const area = areaString.match(/AREA\s(\d+)/)?.[1] || 'Sin Área';
    const printDate = findReportDateSmart(sheet);
    const listId = Date.now();
    
    if (area && !state.areaNames[area]) {
        state.areaNames[area] = areaString;
    }
    
    const responsible = extractResponsibleInfo(sheet);
    if (area && !state.areaDirectory[area]) {
        if (responsible) {
            state.areaDirectory[area] = {
                fullName: areaString,
                name: responsible.name,
                title: responsible.title,
            };
        }
    }

    const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 11 });
    const totalRows = rawData.length;
    const claveUnicaRegex = /^(?:\d{5,6}|0\.\d+)$/;
    
    let processedRows = 0;
    const chunkSize = 500; 
    const newItemsBatch = [];

    function processChunk() {
        const end = Math.min(processedRows + chunkSize, totalRows);
        
        for (let i = processedRows; i < end; i++) {
            const row = rawData[i];
            const clave = String(row[0] || '').trim();
            
            if (claveUnicaRegex.test(clave)) {
                newItemsBatch.push({
                    'CLAVE UNICA': clave, 
                    'DESCRIPCION': String(row[1] || ''), 
                    'OFICIO': row[2] || '', 
                    'TIPO': row[3] || '',
                    'MARCA': row[4] || '', 
                    'MODELO': row[5] || '', 
                    'SERIE': row[6] || '', 
                    'FECHA DE INICIO': row[7] || '',
                    'REMISIÓN': row[8] || '', 
                    'FECHA DE REMISIÓN': row[9] || '', 
                    'FACTURA': row[10] || '', 
                    'FECHA DE FACTURA': row[11] || '', 
                    'AÑO': row[12] || '',
                    'NOMBRE DE USUARIO': '', 
                    'UBICADO': 'NO', 
                    'IMPRIMIR ETIQUETA': 'NO',
                    'listadoOriginal': tipoLibro, 
                    'areaOriginal': area,
                    'listId': listId, 
                    'fileName': fileName, 
                    'printDate': printDate
                });
            }
        }

        processedRows = end;

        if (elements.loadingOverlay.text) {
            const percent = Math.round((processedRows / totalRows) * 100);
            elements.loadingOverlay.text.textContent = `Procesando: ${percent}% (${processedRows}/${totalRows} bienes)...`;
        }

        if (processedRows < totalRows) {
            setTimeout(processChunk, 0);
        } else {
            finalizeImport();
        }
    }

    function finalizeImport() {
        state.inventory = state.inventory.concat(newItemsBatch);
        state.inventoryFinished = false; 
        
        logActivity('Archivo cargado', `Archivo "${fileName}" con ${newItemsBatch.length} bienes para el área ${area}. Tipo: ${tipoLibro}.`);

        const responsibleName = responsible?.name || 'No detectado';
        const toastMessage = `Área ${area}: Se cargaron ${newItemsBatch.length} bienes. Responsable: ${responsibleName}.`;
        
        saveState();
        renderDashboard();
        // Asumimos que populateAreaSelects está disponible globalmente o en logic.js
        if (typeof populateAreaSelects === 'function') populateAreaSelects();
        if (typeof populateReportFilters === 'function') populateReportFilters();
        if (typeof populateBookTypeFilter === 'function') populateBookTypeFilter();
        
        currentPage = 1;
        if (typeof filterAndRenderInventory === 'function') filterAndRenderInventory();
        if (typeof renderLoadedLists === 'function') renderLoadedLists();
        if (typeof renderDirectory === 'function') renderDirectory();
        updateSerialNumberCache();

        elements.loadingOverlay.overlay.classList.remove('show');
        showToast(toastMessage, 'success');
    }

    processChunk();
}

// --- CONCILIACIÓN Y COMPARACIÓN ---

let currentDiffData = { newItems: [], modItems: [], delItems: [] };

function processComparisonFile(file) {
    elements.loadingOverlay.overlay.classList.add('show');
    elements.loadingOverlay.text.textContent = 'Analizando diferencias...';
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = e.target.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            
            const comparisonDate = findReportDateSmart(sheet);
            
            const reconTitle = document.querySelector('#reconciliation-modal h3');
            if (reconTitle) {
                reconTitle.innerHTML = `<i class="fa-solid fa-scale-balanced mr-2"></i>Conciliación de Inventario <span class="text-sm font-normal text-indigo-200 ml-2">(${comparisonDate})</span>`;
            }

            const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 11 });
            const claveUnicaRegex = /^(?:\d{5,6}|0\.\d+)$/;

            const newInventoryList = rawData.map(row => {
                const clave = String(row[0] || '').trim();
                if (!claveUnicaRegex.test(clave)) return null;
                return {
                    'CLAVE UNICA': clave, 'DESCRIPCION': String(row[1] || ''), 
                    'MARCA': row[4] || '', 'MODELO': row[5] || '', 'SERIE': row[6] || '',
                    'listadoOriginal': sheet['B7']?.v || 'Actualizado', 
                    'areaOriginal': (sheet['A10']?.v || '').match(/AREA\s(\d+)/)?.[1] || 'Sin Área'
                };
            }).filter(Boolean);

            runComparisonAlgorithm(newInventoryList);

        } catch (error) {
            console.error(error);
            showToast('Error al leer el archivo de comparación.', 'error');
        } finally {
            elements.loadingOverlay.overlay.classList.remove('show');
        }
    };
    reader.readAsBinaryString(file);
}

function runComparisonAlgorithm(newList) {
    const currentMap = new Map();
    state.inventory.forEach(item => currentMap.set(item['CLAVE UNICA'], item));

    const diff = { newItems: [], modItems: [], delItems: [] };
    const processedKeys = new Set();

    newList.forEach(newItem => {
        const clave = newItem['CLAVE UNICA'];
        processedKeys.add(clave);

        if (currentMap.has(clave)) {
            const currentItem = currentMap.get(clave);
            const modifications = [];

            const norm = (val) => String(val || '')
                .trim()
                .normalize("NFD").replace(/[\u0300-\u036f]/g, "") 
                .toUpperCase()
                .replace(/\s+/g, ' ');

            if (norm(currentItem['DESCRIPCION']) !== norm(newItem['DESCRIPCION'])) {
                modifications.push({ field: 'DESCRIPCION', old: currentItem['DESCRIPCION'], new: newItem['DESCRIPCION'] });
            }
            if (norm(currentItem['MARCA']) !== norm(newItem['MARCA'])) {
                modifications.push({ field: 'MARCA', old: currentItem['MARCA'], new: newItem['MARCA'] });
            }
            if (norm(currentItem['MODELO']) !== norm(newItem['MODELO'])) {
                modifications.push({ field: 'MODELO', old: currentItem['MODELO'], new: newItem['MODELO'] });
            }
            if (norm(currentItem['SERIE']) !== norm(newItem['SERIE'])) {
                modifications.push({ field: 'SERIE', old: currentItem['SERIE'], new: newItem['SERIE'] });
            }

            if (modifications.length > 0) {
                diff.modItems.push({ clave, newItem, modifications });
            }
        } else {
            diff.newItems.push(newItem);
        }
    });

    currentMap.forEach((item, clave) => {
        if (!processedKeys.has(clave)) {
            diff.delItems.push(item);
        }
    });

    currentDiffData = diff;
    
    // Llamamos a renderReconciliationUI si existe en logic.js, o lo definimos aquí
    if (typeof renderReconciliationUI === 'function') {
        renderReconciliationUI(diff);
    } else {
        // Fallback básico si no se ha cargado la UI
        console.log("Diferencias encontradas:", diff);
    }
}

// --- EXPORTACIÓN Y BACKUPS ---

async function exportSession(isFinal = false) {
    const { overlay, text } = elements.loadingOverlay;
    const type = isFinal ? 'FINALIZADO' : 'backup-editable';
    text.textContent = 'Generando archivo de respaldo...';
    overlay.classList.add('show');

    try {
        const zip = new JSZip();

        const stateToSave = { ...state };
        if (isFinal) {
            stateToSave.readOnlyMode = true; 
        }
        delete stateToSave.serialNumberCache;
        delete stateToSave.cameraStream;
        zip.file("session.json", JSON.stringify(stateToSave));

        text.textContent = 'Empaquetando fotos...';
        const allPhotos = await photoDB.getAllItems('photos');
        if (allPhotos.length > 0) {
            const photoFolder = zip.folder("photos");
            for (const { key, value } of allPhotos) {
                photoFolder.file(key, value);
            }
        }
        
        text.textContent = 'Empaquetando imágenes de croquis...';
        const allLayoutImages = await photoDB.getAllItems('layoutImages');
            if (allLayoutImages.length > 0) {
            const layoutImageFolder = zip.folder("layoutImages");
            for (const { key, value } of allLayoutImages) {
                layoutImageFolder.file(key, value);
            }
        }
        
        text.textContent = 'Comprimiendo archivo...';
        const content = await zip.generateAsync({ type: "blob" });

        const a = document.createElement('a');
        const date = new Date().toISOString().slice(0, 10);
        a.href = URL.createObjectURL(content);
        a.download = `inventario-${type}-${date}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);

        logActivity('Sesión exportada', `Tipo: ${type}`);
        showToast(`Sesión ${isFinal ? 'finalizada y' : ''} exportada como .zip`);
    } catch (e) {
        console.error('Error al exportar la sesión como .zip:', e);
        showToast('Error al exportar la sesión.', 'error');
    } finally {
        overlay.classList.remove('show');
    }
}

function exportInventoryToXLSX() {
    const selectedArea = elements.reports.areaFilter.value;
    let inventoryToExport = state.inventory;
    let additionalToExport = state.additionalItems;
    let fileName = "inventario_completo.xlsx";
    let logMessage = "Exportando inventario completo.";

    if (selectedArea !== 'all') {
        inventoryToExport = state.inventory.filter(item => item.areaOriginal === selectedArea);
        
        const usersInArea = state.resguardantes
            .filter(user => user.area === selectedArea)
            .map(user => user.name);
        additionalToExport = state.additionalItems.filter(item => usersInArea.includes(item.usuario));
        
        fileName = `inventario_area_${selectedArea}.xlsx`;
        logMessage = `Exportando inventario y adicionales para el área ${selectedArea}.`;
    }

    if (inventoryToExport.length === 0 && additionalToExport.length === 0) {
        return showToast('No hay datos para exportar con los filtros actuales.', 'warning');
    }

    showToast('Generando archivo XLSX con ubicaciones específicas...');
    logActivity('Exportación XLSX', logMessage);

    try {
        const workbook = XLSX.utils.book_new();

        const inventoryData = inventoryToExport.map(item => {
            let locationDisplay = item.ubicacionEspecifica;
            if (!locationDisplay) {
                const userData = state.resguardantes.find(u => u.name === item['NOMBRE DE USUARIO']);
                if (userData) {
                    locationDisplay = userData.locationWithId || 'Ubicación General';
                } else {
                    locationDisplay = 'N/A';
                }
            }

            return {
                'Clave Unica': String(item['CLAVE UNICA']).startsWith('0.') ? item['CLAVE UNICA'].substring(1) : item['CLAVE UNICA'],
                'Descripcion': item['DESCRIPCION'],
                'Marca': item['MARCA'],
                'Modelo': item['MODELO'],
                'Serie': item['SERIE'],
                'Area Original': item.areaOriginal,
                'Usuario Asignado': item['NOMBRE DE USUARIO'],
                'Ubicación': locationDisplay,
                'Ubicado': item['UBICADO'],
                'Requiere Etiqueta': item['IMPRIMIR ETIQUETA'],
                'Tiene Foto': state.photos[item['CLAVE UNICA']] ? 'Si' : 'No',
                'Nota': state.notes[item['CLAVE UNICA']] || ''
            };
        });

        const inventoryWorksheet = XLSX.utils.json_to_sheet(inventoryData);
        inventoryWorksheet['!cols'] = [
            { wch: 15 }, { wch: 50 }, { wch: 20 }, { wch: 20 }, { wch: 25 },
            { wch: 15 }, { wch: 30 }, { wch: 35 }, { wch: 10 }, { wch: 15 }, { wch: 10 }, { wch: 50 }
        ];
        XLSX.utils.book_append_sheet(workbook, inventoryWorksheet, "Inventario Principal");

        if (additionalToExport.length > 0) {
            const additionalData = additionalToExport.map(item => {
                 let locationDisplay = item.ubicacionEspecifica;
                 if (!locationDisplay) {
                     const userData = state.resguardantes.find(u => u.name === item.usuario);
                     if (userData) {
                         locationDisplay = userData.locationWithId || 'Ubicación General';
                     } else {
                         locationDisplay = 'N/A';
                     }
                 }

                return {
                    'Descripcion': item.descripcion,
                    'Clave Original': item.clave || 'N/A',
                    'Marca': item.marca || 'N/A',
                    'Modelo': item.modelo || 'N/A',
                    'Serie': item.serie || 'N/A',
                    'Area Procedencia': item.area || 'N/A',
                    'Usuario Asignado': item.usuario,
                    'Ubicación': locationDisplay, 
                    'Es Personal': item.personal,
                    'Clave Asignada (Regularizado)': item.claveAsignada || 'N/A'
                };
            });
            const additionalWorksheet = XLSX.utils.json_to_sheet(additionalData);
            additionalWorksheet['!cols'] = [
                { wch: 50 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 25 },
                { wch: 20 }, { wch: 30 }, { wch: 35 }, { wch: 12 }, { wch: 25 }
            ];
            XLSX.utils.book_append_sheet(workbook, additionalWorksheet, "Bienes Adicionales");
        }

        XLSX.writeFile(workbook, fileName);
        showToast('Archivo XLSX generado con ubicaciones específicas.', 'success');
    } catch (error) {
        console.error("Error generating XLSX file:", error);
        showToast('Hubo un error al generar el archivo XLSX.', 'error');
    }
}

function exportLabelsToXLSX() {
    const itemsToLabel = state.inventory.filter(item => item['IMPRIMIR ETIQUETA'] === 'SI');
    const additionalItemsToLabel = state.additionalItems.filter(item => item.claveAsignada);

    if (itemsToLabel.length === 0 && additionalItemsToLabel.length === 0) {
        return showToast('No hay bienes marcados para etiquetar.', 'info');
    }
    
    showToast('Generando reporte de etiquetas XLSX...');
    logActivity('Exportación XLSX', `Exportando ${itemsToLabel.length} etiquetas de inventario y ${additionalItemsToLabel.length} de adicionales.`);

    try {
        const inventoryData = itemsToLabel.map(item => {
            const claveUnica = String(item['CLAVE UNICA']);
            let locationDisplay = item.ubicacionEspecifica;
            if (!locationDisplay) {
                const userData = state.resguardantes.find(u => u.name === item['NOMBRE DE USUARIO']);
                locationDisplay = userData ? (userData.locationWithId || userData.area) : 'N/A';
            }

            return {
                'Clave única': claveUnica.startsWith('0.') ? claveUnica.substring(1) : claveUnica,
                'Descripción': item['DESCRIPCION'],
                'Usuario': item['NOMBRE DE USUARIO'] || 'Sin Asignar',
                'Ubicación': locationDisplay, 
                'Área': state.resguardantes.find(u => u.name === item['NOMBRE DE USUARIO'])?.area || 'N/A'
            };
        });

        const additionalData = additionalItemsToLabel.map(item => {
             return {
                'Clave única': item.claveAsignada,
                'Descripción': item.descripcion,
                'Usuario': item.usuario || 'Sin Asignar',
                'Área': state.resguardantes.find(u => u.name === item.usuario)?.area || 'N/A'
            };
        });

        const combinedData = [...inventoryData, ...additionalData];

        const worksheet = XLSX.utils.json_to_sheet(combinedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Etiquetas");

        worksheet['!cols'] = [
            { wch: 15 }, { wch: 50 }, { wch: 30 }, { wch: 15 }
        ];

        XLSX.writeFile(workbook, "reporte_etiquetas_combinado.xlsx");
        showToast('Reporte de etiquetas generado con éxito.', 'success');
    } catch (error) {
        console.error("Error generating labels XLSX file:", error);
        showToast('Hubo un error al generar el reporte de etiquetas.', 'error');
    }
}