let listaRutas = [];
let listaProgramaciones = [];

async function cargarRutas() {
    try {
        const res = await fetch(`${API.RUTAS}/rutas`);
        listaRutas = await res.json();
        renderizarRutas(listaRutas);
        actualizarSelectRutas();
    } catch {
        mostrarAlerta('Error al cargar rutas (puerto 8004)', 'error');
    }
}

function renderizarRutas(datos) {
    const tbody = document.getElementById('tabla-rutas');
    tbody.innerHTML = '';

    datos.forEach(r => {
        tbody.innerHTML += `
            <tr>
                <td>${r.id}</td>
                <td>${r.ciudad_origen}</td>
                <td>${r.ciudad_destino}</td>
                <td>${r.distancia} km</td>
                <td>${r.tiempo_estimado}</td>
                <td>${r.observaciones || '-'}</td>
                <td>
                    <button class="btn btn-editar" onclick="editarRuta(${r.id})">Editar</button>
                    <button class="btn btn-eliminar" onclick="eliminarRuta(${r.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

function actualizarSelectRutas() {
    const select = document.getElementById('prog-ruta');
    select.innerHTML = '<option value="">Seleccione una ruta...</option>';
    listaRutas.forEach(r => {
        select.innerHTML += `<option value="${r.id}">${r.ciudad_origen} → ${r.ciudad_destino} (${r.distancia} km)</option>`;
    });
}

document.getElementById('form-ruta').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('ruta-id').value;
    const payload = {
        ciudad_origen: document.getElementById('ruta-origen').value.trim(),
        ciudad_destino: document.getElementById('ruta-destino').value.trim(),
        distancia: parseFloat(document.getElementById('ruta-distancia').value),
        tiempo_estimado: document.getElementById('ruta-tiempo').value.trim(),
        observaciones: document.getElementById('ruta-observaciones').value.trim() || null
    };

    const url = id ? `${API.RUTAS}/rutas/${id}` : `${API.RUTAS}/rutas`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
        mostrarAlerta(data.error || 'Error al guardar ruta', 'error');
        return;
    }

    mostrarAlerta(data.mensaje || 'Ruta guardada');
    resetFormRuta();
    cargarRutas();
});

function editarRuta(id) {
    const r = listaRutas.find(item => item.id == id);
    if (!r) return;

    document.getElementById('titulo-form-ruta').textContent = 'Editar Ruta';
    document.getElementById('ruta-id').value = r.id;
    document.getElementById('ruta-origen').value = r.ciudad_origen;
    document.getElementById('ruta-destino').value = r.ciudad_destino;
    document.getElementById('ruta-distancia').value = r.distancia;
    document.getElementById('ruta-tiempo').value = r.tiempo_estimado;
    document.getElementById('ruta-observaciones').value = r.observaciones || '';
    document.getElementById('btn-cancelar-ruta').classList.remove('oculto');
}

async function eliminarRuta(id) {
    if (!confirm('¿Eliminar esta ruta?')) return;
    const res = await fetch(`${API.RUTAS}/rutas/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
        mostrarAlerta(data.error || 'No se pudo eliminar', 'error');
        return;
    }
    mostrarAlerta(data.mensaje || 'Ruta eliminada');
    cargarRutas();
}

function resetFormRuta() {
    document.getElementById('form-ruta').reset();
    document.getElementById('ruta-id').value = '';
    document.getElementById('titulo-form-ruta').textContent = 'Registrar Ruta';
    document.getElementById('btn-cancelar-ruta').classList.add('oculto');
}

document.getElementById('btn-cancelar-ruta').addEventListener('click', resetFormRuta);

function filtrarRutas() {
    const q = document.getElementById('filtro-ruta').value.toLowerCase().trim();
    const filtrados = listaRutas.filter(r =>
        r.ciudad_origen.toLowerCase().includes(q) ||
        r.ciudad_destino.toLowerCase().includes(q)
    );
    renderizarRutas(filtrados);
}

document.getElementById('btn-buscar-ruta').addEventListener('click', filtrarRutas);
document.getElementById('filtro-ruta').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') filtrarRutas();
});

async function cargarProgramaciones() {
    try {
        const res = await fetch(`${API.RUTAS}/programaciones-viajes`);
        listaProgramaciones = await res.json();
        renderizarProgramaciones(listaProgramaciones);
        actualizarSelectViajes();
    } catch {
        mostrarAlerta('Error al cargar programaciones de viajes', 'error');
    }
}

function renderizarProgramaciones(datos) {
    const tbody = document.getElementById('tabla-programaciones');
    tbody.innerHTML = '';

    datos.forEach(p => {
        const cond = listaConductores.find(c => c.id == p.conductor_id);
        const veh = listaVehiculos.find(v => v.id == p.vehiculo_id);
        const ruta = listaRutas.find(r => r.id == p.ruta_id);

        tbody.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td>${cond ? `${cond.nombres} ${cond.apellidos}` : `ID #${p.conductor_id}`}</td>
                <td>${veh ? veh.placa : `ID #${p.vehiculo_id}`}</td>
                <td>${ruta ? `${ruta.ciudad_origen} → ${ruta.ciudad_destino}` : `ID #${p.ruta_id}`}</td>
                <td>${p.fecha_salida} ${p.hora_salida}</td>
                <td>${p.fecha_estimada_llegada}</td>
                <td><span class="estado-pill">${p.estado}</span></td>
                <td>
                    <button class="btn btn-editar" onclick="editarProgramacion(${p.id})">Editar</button>
                    <button class="btn btn-eliminar" onclick="eliminarProgramacion(${p.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

function actualizarSelectViajes() {
    const selectForm = document.getElementById('seg-viaje');
    const selectFiltro = document.getElementById('filtro-seg-viaje');

    selectForm.innerHTML = '<option value="">Seleccione un viaje...</option>';
    selectFiltro.innerHTML = '<option value="">Todos los viajes</option>';

    listaProgramaciones.forEach(p => {
        const ruta = listaRutas.find(r => r.id == p.ruta_id);
        const texto = `Viaje #${p.id} (${ruta ? `${ruta.ciudad_origen} → ${ruta.ciudad_destino}` : p.fecha_salida})`;
        selectForm.innerHTML += `<option value="${p.id}">${texto}</option>`;
        selectFiltro.innerHTML += `<option value="${p.id}">${texto}</option>`;
    });
}

document.getElementById('form-programacion').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('prog-id').value;
    const horaRaw = document.getElementById('prog-hora-salida').value;
    const hora = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;

    const payload = {
        conductor_id: parseInt(document.getElementById('prog-conductor').value),
        vehiculo_id: parseInt(document.getElementById('prog-vehiculo').value),
        ruta_id: parseInt(document.getElementById('prog-ruta').value),
        fecha_salida: document.getElementById('prog-fecha-salida').value,
        hora_salida: hora,
        fecha_estimada_llegada: document.getElementById('prog-fecha-llegada').value,
        estado: document.getElementById('prog-estado').value,
        observaciones: document.getElementById('prog-observaciones').value.trim() || null
    };

    const url = id ? `${API.RUTAS}/programaciones-viajes/${id}` : `${API.RUTAS}/programaciones-viajes`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
        mostrarAlerta(data.error || 'Error al guardar programación', 'error');
        return;
    }

    mostrarAlerta(data.mensaje || 'Viaje programado');
    resetFormProgramacion();
    cargarProgramaciones();
});

function editarProgramacion(id) {
    const p = listaProgramaciones.find(item => item.id == id);
    if (!p) return;

    document.getElementById('titulo-form-programacion').textContent = 'Editar Programación';
    document.getElementById('prog-id').value = p.id;
    document.getElementById('prog-conductor').value = p.conductor_id;
    document.getElementById('prog-vehiculo').value = p.vehiculo_id;
    document.getElementById('prog-ruta').value = p.ruta_id;
    document.getElementById('prog-fecha-salida').value = p.fecha_salida;
    document.getElementById('prog-hora-salida').value = p.hora_salida;
    document.getElementById('prog-fecha-llegada').value = p.fecha_estimada_llegada;
    document.getElementById('prog-estado').value = p.estado;
    document.getElementById('prog-observaciones').value = p.observaciones || '';
    document.getElementById('btn-cancelar-prog').classList.remove('oculto');
}

async function eliminarProgramacion(id) {
    if (!confirm('¿Eliminar esta programación de viaje?')) return;
    const res = await fetch(`${API.RUTAS}/programaciones-viajes/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
        mostrarAlerta(data.error || 'No se pudo eliminar', 'error');
        return;
    }
    mostrarAlerta(data.mensaje || 'Programación eliminada');
    cargarProgramaciones();
}

function resetFormProgramacion() {
    document.getElementById('form-programacion').reset();
    document.getElementById('prog-id').value = '';
    document.getElementById('titulo-form-programacion').textContent = 'Programar Viaje';
    document.getElementById('btn-cancelar-prog').classList.add('oculto');
}

document.getElementById('btn-cancelar-prog').addEventListener('click', resetFormProgramacion);

document.getElementById('filtro-prog-estado').addEventListener('change', (e) => {
    const estado = e.target.value;
    if (!estado) {
        renderizarProgramaciones(listaProgramaciones);
        return;
    }
    renderizarProgramaciones(listaProgramaciones.filter(p => p.estado === estado));
});