// --- Base de Datos Viva (Simulada en LocalStorage) ---
const INITIAL_DB = {
    batches: {
        "LOTE-101": {
            id: "LOTE-101",
            tipo: "ABC 5kg", // Peso unitario: 5kg
            peso_unitario: 5,
            cantidad: 50,
            estado_carga: 'pendiente', 
            lote_polvo: null,
            lote_valvula: null,
            prueba_hidrostatica: 'pendiente',
            estado_calidad: 'pendiente',
            estado_despacho: 'en_planta'
        },
        "LOTE-202": {
            id: "LOTE-202",
            tipo: "CO2 3.5kg",
            peso_unitario: 3.5,
            cantidad: 20,
            estado_carga: 'pendiente', 
            lote_polvo: null,
            lote_valvula: null,
            prueba_hidrostatica: 'pendiente',
            estado_calidad: 'pendiente',
            estado_despacho: 'en_planta'
        }
    },
    inventory: {
        "POLVO-ABC": {
            id: "POLVO-ABC",
            nombre: "Polvo Químico ABC",
            cantidad: 500, // Kg
            unidad: "Kg",
            min_stock: 200
        },
        "VALVULA-M30": {
            id: "VALVULA-M30",
            nombre: "Válvulas Ensambladas",
            cantidad: 150, // Unidades
            unidad: "Unidades",
            min_stock: 100
        }
    },
    machines: {
        "M1": { id: "M1", nombre: "Tolva de Carga A1", estado: "operativo", ultima_revision: "2024-04-10" },
        "M2": { id: "M2", nombre: "Compresor Industrial", estado: "mantenimiento", ultima_revision: "2024-03-15" },
        "M3": { id: "M3", nombre: "Prensa Hidrostática", estado: "operativo", ultima_revision: "2024-04-20" }
    }
};

function getDB() {
    const dbStr = localStorage.getItem('traza_db_v2');
    if (!dbStr) {
        localStorage.setItem('traza_db_v2', JSON.stringify(INITIAL_DB));
        return INITIAL_DB;
    }
    const db = JSON.parse(dbStr);
    // Migración simple: asegurar que existan todas las claves base
    return { ...INITIAL_DB, ...db };
}

function saveDB(db) {
    localStorage.setItem('traza_db_v2', JSON.stringify(db));
}

function updateBatch(id, updates) {
    const db = getDB();
    if(db.batches[id]) {
        db.batches[id] = { ...db.batches[id], ...updates };
        saveDB(db);
    }
}

function updateInventory(id, amountChange) {
    const db = getDB();
    if(db.inventory[id]) {
        db.inventory[id].cantidad += amountChange;
        saveDB(db);
    }
}

// --- App State ---
let state = {
    view: 'login', // login, scan, batch, receive, dashboard
    role: null, // 'produccion', 'calidad', 'logistica', 'almacen', 'gerencia'
    currentBatchId: null,
    alertMsg: null,
    alertType: 'error' // 'error', 'success'
};

function setState(newState) {
    state = { ...state, ...newState };
    render();
}

// --- Views Rendering ---
const appDiv = document.getElementById('app');

function render() {
    appDiv.innerHTML = '';
    
    if (state.alertMsg) {
        appDiv.appendChild(renderAlert());
    }

    if (state.view === 'login') {
        appDiv.appendChild(renderLogin());
    } else {
        appDiv.appendChild(renderHeader());
        
        if (state.view === 'scan') {
            appDiv.appendChild(renderScan());
        } else if (state.view === 'batch') {
            appDiv.appendChild(renderBatch());
        } else if (state.view === 'receive') {
            appDiv.appendChild(renderReceive());
        } else if (state.view === 'dashboard') {
            appDiv.appendChild(renderDashboard());
        } else if (state.view === 'maintenance') {
            appDiv.appendChild(renderMaintenance());
        }
    }
}

function renderHeader() {
    const header = document.createElement('div');
    header.className = 'header';
    
    const title = document.createElement('div');
    title.innerHTML = '<img src="logo.png" alt="Fadesa" style="height: 40px; vertical-align: middle;"> <span style="font-size: 0.75rem; letter-spacing: 1px; margin-left: 10px; color: var(--text-muted); font-weight: bold;"><img src="https://flagcdn.com/24x18/ar.png" style="height: 12px; vertical-align: middle; margin-right: 4px;" alt="Argentina"> INDUSTRIA ARGENTINA <img src="https://flagcdn.com/24x18/ar.png" style="height: 12px; vertical-align: middle; margin-left: 4px;" alt="Argentina"></span>';
    title.onclick = () => {
        if (state.role === 'almacen') setState({ view: 'receive' });
        else if (state.role === 'gerencia') setState({ view: 'dashboard' });
        else setState({ view: 'scan', currentBatchId: null });
    };
    title.style.cursor = 'pointer';
    
    const roleBadge = document.createElement('div');
    roleBadge.className = 'role-badge';
    const roleNames = {
        'produccion': 'Producción',
        'calidad': 'Calidad',
        'logistica': 'Logística',
        'almacen': 'Almacén',
        'gerencia': 'Gerencia',
        'mantenimiento': 'Mantenimiento'
    };
    roleBadge.textContent = roleNames[state.role];
    
    header.appendChild(title);
    header.appendChild(roleBadge);
    return header;
}

function renderLogin() {
    const div = document.createElement('div');
    div.className = 'view';
    div.style.justifyContent = 'center';
    
    div.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
            <img src="logo.png" alt="Fadesa Extintores" style="max-height: 130px; margin-bottom: 15px; width: auto; max-width: 90%;">
            <p style="color: var(--text-muted); font-weight: bold; margin-bottom: 5px; font-size: 0.75rem; letter-spacing: 1px;"><img src="https://flagcdn.com/24x18/ar.png" style="height: 12px; vertical-align: middle; margin-right: 5px;" alt="Argentina"> INDUSTRIA ARGENTINA <img src="https://flagcdn.com/24x18/ar.png" style="height: 12px; vertical-align: middle; margin-left: 5px;" alt="Argentina"></p>
            <p style="color: var(--text-muted)">Sistema de Control y Stock</p>
        </div>
        <div class="card">
            <h2 class="card-title" style="text-align: center; margin-bottom: 20px;">Seleccioná tu Área</h2>
            <div style="display: flex; flex-direction: column; gap: 15px;">
                <button class="btn btn-primary" onclick="login('produccion')">🏭 Producción</button>
                <button class="btn btn-primary" onclick="login('calidad')">✅ Calidad</button>
                <button class="btn btn-primary" onclick="login('logistica')">📦 Logística</button>
                <button class="btn btn-primary" onclick="login('almacen')" style="color: white;">📥 Almacén (Recepción)</button>
                <button class="btn btn-primary" onclick="login('mantenimiento')">🛠️ Mantenimiento</button>
                <button class="btn btn-success" onclick="login('gerencia')">📊 Gerencia (Dashboard)</button>
            </div>
        </div>
    `;
    return div;
}

window.login = function(role) {
    if (role === 'almacen') {
        setState({ view: 'receive', role });
    } else if (role === 'gerencia') {
        setState({ view: 'dashboard', role });
    } else if (role === 'mantenimiento') {
        setState({ view: 'maintenance', role });
    } else {
        setState({ view: 'scan', role });
    }
}

function renderScan() {
    const div = document.createElement('div');
    div.className = 'view';
    
    div.innerHTML = `
        <div class="card" style="flex: 1; display: flex; flex-direction: column;">
            <h2 class="card-title">Escanear Lote</h2>
            <p class="card-text">Apunta la cámara al QR del canasto de producción.</p>
            
            <div class="scanner-container" onclick="simulateScan()">
                <div class="scanner-line"></div>
                <div class="scanner-text">TOCA PARA SIMULAR ESCANEO</div>
            </div>
            
            <div class="input-group">
                <label class="input-label">O ingresá el código manualmente</label>
                <input type="text" id="manualCode" class="input-text" placeholder="Ej: LOTE-101">
            </div>
            <button class="btn btn-outline" onclick="manualScan()">Buscar Manualmente</button>
            <button class="btn btn-outline" onclick="setState({view: 'login'})" style="margin-top: 15px; border-color: transparent; text-decoration: underline;">VOLVER AL MENÚ</button>
        </div>
    `;
    return div;
}

window.simulateScan = function() {
    const db = getDB();
    const keys = Object.keys(db.batches);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    setState({ view: 'batch', currentBatchId: randomKey });
}

window.manualScan = function() {
    const code = document.getElementById('manualCode').value.trim().toUpperCase();
    if(code) {
        const db = getDB();
        if(db.batches[code]) {
            setState({ view: 'batch', currentBatchId: code });
        } else {
            alert('Lote no encontrado');
        }
    }
}

function getStatusPill(status) {
    if(status === 'pendiente') return '<span class="status-pill status-pending">Pendiente</span>';
    if(status === 'aprobada' || status === 'completado' || status === 'despachado') return '<span class="status-pill status-ok">OK</span>';
    if(status === 'rechazada') return '<span class="status-pill status-error">Rechazado</span>';
    return `<span class="status-pill">${status}</span>`;
}

function renderBatch() {
    const div = document.createElement('div');
    div.className = 'view';
    const db = getDB();
    const batch = db.batches[state.currentBatchId];
    
    let actionsHtml = '';
    
    if (state.role === 'produccion') {
        if (batch.estado_carga === 'pendiente') {
            actionsHtml = `
                <div style="background: rgba(0,0,0,0.2); padding: 15px; border-radius: 12px; margin-bottom: 20px;">
                    <p style="margin-bottom: 10px; font-weight: bold; color: var(--accent-blue)">Consumo Estimado para Lote de ${batch.cantidad} uds:</p>
                    <ul style="list-style: none; color: var(--text-muted); font-size: 0.9rem; margin-bottom: 15px;">
                        <li>• Polvo ABC: ${batch.cantidad * batch.peso_unitario} Kg</li>
                        <li>• Válvulas M30: ${batch.cantidad} Unidades</li>
                    </ul>
                    <div class="input-group">
                        <label class="input-label">Lote Polvo Escaneado</label>
                        <input type="text" id="materiaPrima" class="input-text" value="POLVO-ABC" readonly>
                    </div>
                    <div class="input-group" style="margin-bottom: 20px;">
                        <label class="input-label">Lote Válvula Escaneado</label>
                        <input type="text" id="loteValvula" class="input-text" value="VALVULA-M30" readonly>
                    </div>
                    <button class="btn btn-primary" onclick="actionLoad()">⚙️ Registrar Carga y Descontar Stock</button>
                </div>
            `;
        } else if (batch.prueba_hidrostatica === 'pendiente') {
            actionsHtml = `
                <button class="btn btn-success" onclick="actionPH('aprobada')" style="margin-bottom: 10px;">💧 Aprobar P.H.</button>
                <button class="btn btn-danger" onclick="actionPH('rechazada')">❌ Rechazar P.H.</button>
            `;
        } else {
            actionsHtml = `<p style="text-align: center; color: var(--accent-green); font-weight: bold;">✅ Tareas de producción completadas para este lote.</p>`;
        }
    } 
    else if (state.role === 'calidad') {
        if (batch.estado_calidad === 'pendiente') {
            actionsHtml = `
                <button class="btn btn-success" onclick="actionQuality('aprobada')" style="margin-bottom: 10px;">✅ APROBAR LOTE</button>
                <button class="btn btn-danger" onclick="actionQuality('rechazada')">❌ RECHAZAR LOTE</button>
            `;
        } else {
            actionsHtml = `<p style="text-align: center;">Estado de calidad: ${getStatusPill(batch.estado_calidad)}</p>`;
        }
    }
    else if (state.role === 'logistica') {
        if (batch.estado_despacho === 'en_planta') {
            actionsHtml = `
                <button class="btn btn-warning" onclick="actionDispatch()" style="font-size: 1.3rem; padding: 25px;">🚚 MARCAR COMO DESPACHADO</button>
            `;
        } else {
            actionsHtml = `<p style="text-align: center; color: var(--accent-green); font-weight: bold;">✅ Este lote ya fue despachado.</p>`;
        }
    }

    div.innerHTML = `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                <h2 class="card-title" style="margin: 0; font-size: 1.5rem;">${batch.id}</h2>
                ${getStatusPill(batch.estado_despacho === 'despachado' ? 'despachado' : batch.estado_calidad)}
            </div>
            
            <div class="details-grid">
                <div class="detail-item">
                    <div class="detail-label">Tipo</div>
                    <div class="detail-value">${batch.tipo}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Cantidad</div>
                    <div class="detail-value">${batch.cantidad} Unidades</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Carga</div>
                    <div class="detail-value">${getStatusPill(batch.estado_carga)}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">P. Hidrostática</div>
                    <div class="detail-value">${getStatusPill(batch.prueba_hidrostatica)}</div>
                </div>
            </div>
            
            <hr style="border: 0; border-top: 1px solid var(--glass-border); margin: 20px 0;">
            
            <div class="actions-container">
                ${actionsHtml}
            </div>
            
            <button class="btn btn-outline" onclick="setState({view: 'scan', currentBatchId: null})" style="margin-top: 20px; padding: 12px;">VOLVER</button>
        </div>
    `;
    return div;
}

// VISTA ALMACEN
function renderReceive() {
    const div = document.createElement('div');
    div.className = 'view';
    
    div.innerHTML = `
        <div class="card">
            <h2 class="card-title">Ingreso de Materia Prima</h2>
            <p class="card-text">Escaneá el código del proveedor para registrar nuevo ingreso.</p>
            
            <div class="input-group">
                <label class="input-label">Insumo Escaneado</label>
                <select id="insumoSelect" class="input-text" style="background-color: var(--bg-card);">
                    <option value="POLVO-ABC">Polvo Químico ABC (Kg)</option>
                    <option value="VALVULA-M30">Válvulas M30 (Unidades)</option>
                </select>
            </div>
            <div class="input-group" style="margin-bottom: 25px;">
                <label class="input-label">Cantidad Recibida</label>
                <input type="number" id="cantidadRecibida" class="input-text" placeholder="Ej: 1000">
            </div>
            
            <button class="btn btn-success" onclick="actionReceive()">📥 Confirmar Ingreso de Stock</button>
            <button class="btn btn-outline" onclick="setState({view: 'login'})" style="margin-top: 15px;">VOLVER AL MENÚ</button>
        </div>
    `;
    return div;
}

window.actionReceive = function() {
    const insumo = document.getElementById('insumoSelect').value;
    const cantidad = parseFloat(document.getElementById('cantidadRecibida').value);
    
    if (isNaN(cantidad) || cantidad <= 0) {
        alert("Ingrese una cantidad válida");
        return;
    }
    
    updateInventory(insumo, cantidad);
    setState({ alertMsg: 'Stock ingresado correctamente.', alertType: 'success' });
}

// VISTA DASHBOARD (Gerencia)
function renderDashboard() {
    const div = document.createElement('div');
    div.className = 'view';
    const db = getDB();
    
    let inventoryHtml = '';
    
    Object.values(db.inventory).forEach(item => {
        let statusColor = 'var(--accent-green)'; // OK
        let statusText = 'Stock OK';
        let alertClass = '';
        
        if (item.cantidad <= 0) {
            statusColor = 'var(--accent-red)';
            statusText = 'QUIEBRE DE STOCK';
            alertClass = 'style="animation: pulseRed 2s infinite; border-color: var(--accent-red);"';
        } else if (item.cantidad <= item.min_stock) {
            statusColor = 'var(--accent-orange)';
            statusText = 'ALERTA STOCK MÍNIMO';
        }
        
        inventoryHtml += `
            <div class="card" style="margin-bottom: 15px; border-left: 5px solid ${statusColor};" ${alertClass}>
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                        <h3 style="font-size: 1.2rem; margin-bottom: 5px;">${item.nombre}</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem;">ID: ${item.id}</p>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-size: 1.8rem; font-weight: bold; color: ${statusColor};">${item.cantidad}</div>
                        <div style="color: var(--text-muted); font-size: 0.8rem;">${item.unidad}</div>
                    </div>
                </div>
                <div style="margin-top: 10px; font-size: 0.85rem; color: ${statusColor}; font-weight: bold;">
                    ${statusText} (Mínimo: ${item.min_stock})
                </div>
            </div>
        `;
    });
    
    div.innerHTML = `
        <h2 style="margin-bottom: 15px;">Control de Stock en Vivo</h2>
        ${inventoryHtml}
        <button class="btn btn-outline" onclick="setState({view: 'login'})" style="margin-top: 15px;">VOLVER AL MENÚ</button>
    `;
    return div;
}

function renderAlert() {
    const div = document.createElement('div');
    div.className = 'alert-overlay';
    
    const isError = state.alertType === 'error';
    const color = isError ? 'var(--accent-red)' : 'var(--accent-green)';
    const icon = isError ? '🛑' : '✅';
    const title = isError ? 'BLOQUEO DE SISTEMA' : 'OPERACIÓN EXITOSA';
    const pulseAnim = isError ? 'pulseRed' : 'pulseGreen';
    
    div.innerHTML = `
        <div class="alert-box" style="border-color: ${color}; animation: ${pulseAnim} 1.5s infinite;">
            <div class="alert-icon">${icon}</div>
            <h2 class="alert-title" style="color: ${color};">${title}</h2>
            <p style="margin-bottom: 25px; font-size: 1.1rem;">${state.alertMsg}</p>
            <button class="btn btn-outline" onclick="setState({alertMsg: null, alertType: 'error'})">Entendido</button>
        </div>
    `;
    return div;
}

// --- Actions Produccion ---
window.actionLoad = function() {
    const db = getDB();
    const batch = db.batches[state.currentBatchId];
    
    const idPolvo = document.getElementById('materiaPrima').value;
    const idValvula = document.getElementById('loteValvula').value;
    
    const polvoRequerido = batch.cantidad * batch.peso_unitario;
    const valvulasRequeridas = batch.cantidad;
    
    // Verificamos si hay stock suficiente
    if (db.inventory[idPolvo].cantidad < polvoRequerido) {
        setState({ alertMsg: `No hay suficiente ${idPolvo}. Se requieren ${polvoRequerido} Kg pero solo hay ${db.inventory[idPolvo].cantidad} Kg en stock.`, alertType: 'error' });
        return;
    }
    
    if (db.inventory[idValvula].cantidad < valvulasRequeridas) {
        setState({ alertMsg: `No hay suficientes válvulas. Se requieren ${valvulasRequeridas} uds pero solo hay ${db.inventory[idValvula].cantidad} uds.`, alertType: 'error' });
        return;
    }
    
    // Descontar Stock
    updateInventory(idPolvo, -polvoRequerido);
    updateInventory(idValvula, -valvulasRequeridas);
    
    // Actualizar Batch
    updateBatch(state.currentBatchId, { 
        estado_carga: 'completado', 
        lote_polvo: idPolvo,
        lote_valvula: idValvula
    });
    
    setState({ alertMsg: `Carga registrada. Se descontaron ${polvoRequerido}Kg de polvo y ${valvulasRequeridas} válvulas del stock central automáticamente.`, alertType: 'success' });
}

window.actionPH = function(result) {
    updateBatch(state.currentBatchId, { prueba_hidrostatica: result });
    render();
}

window.actionQuality = function(result) {
    updateBatch(state.currentBatchId, { estado_calidad: result });
    render();
}

window.actionDispatch = function() {
    const db = getDB();
    const batch = db.batches[state.currentBatchId];
    
    if (batch.estado_calidad !== 'aprobada') {
        setState({ 
            alertMsg: "NO SE PUEDE DESPACHAR.<br><br>El lote no cuenta con la aprobación de Calidad. Retorne a inspección.",
            alertType: 'error'
        });
        return;
    }
    
    updateBatch(state.currentBatchId, { estado_despacho: 'despachado' });
    render();
}

function renderMaintenance() {
    const db = getDB();
    const div = document.createElement('div');
    div.className = 'view';
    
    let machinesHtml = '';
    Object.values(db.machines).forEach(m => {
        const statusClass = m.estado === 'operativo' ? 'status-ok' : 'status-pending';
        machinesHtml += `
            <div class="card" style="margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3 style="margin: 0; font-size: 1.1rem;">${m.nombre}</h3>
                        <p style="color: var(--text-muted); font-size: 0.8rem; margin: 5px 0 0 0;">ID: ${m.id} | Última Rev: ${m.ultima_revision}</p>
                    </div>
                    <span class="status-pill ${statusClass}">${m.estado}</span>
                </div>
                <div style="margin-top: 15px; display: flex; gap: 10px;">
                    <button class="btn btn-outline" style="padding: 8px; font-size: 0.8rem;" onclick="toggleMachine('${m.id}')">
                        ${m.estado === 'operativo' ? '🔧 Marcar Mantenimiento' : '✅ Marcar Operativo'}
                    </button>
                </div>
            </div>
        `;
    });

    div.innerHTML = `
        <div class="card">
            <h2 class="card-title">Estado de Maquinaria</h2>
            <p class="card-text">Control de equipos críticos de la planta de matafuegos.</p>
        </div>
        
        <div style="margin-top: 10px;">
            ${machinesHtml}
        </div>

        <button class="btn btn-outline" onclick="setState({view: 'login'})" style="margin-top: auto;">VOLVER AL MENÚ</button>
    `;
    return div;
}

window.toggleMachine = function(id) {
    const db = getDB();
    if (db.machines[id]) {
        db.machines[id].estado = db.machines[id].estado === 'operativo' ? 'mantenimiento' : 'operativo';
        db.machines[id].ultima_revision = new Date().toISOString().split('T')[0];
        saveDB(db);
        render();
    }
}

// Inicializar DB
getDB();
// Render Inicial
render();
