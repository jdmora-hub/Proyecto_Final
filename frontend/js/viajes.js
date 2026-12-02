let listaSeguimientos = [];

async function cargarSeguimientos() {
    try {
        const res = await fetch(`${API.VIAJES}/seguimientos-viajes`);
        listaSeguimientos = await res.json();
        renderizarSeguimientos(listaSeguimientos);
    } catch {
        mostrarAlerta('Error al cargar seguimientos (puerto 8005)', 'error');
    }
}

function renderizarSeguimientos(datos) {
    const tbody = document.getElementById('tabla-seguimientos');
    tbody.innerHTML = '';

    datos.forEach(s => {
        tbody.innerHTML += `
            <tr>
                <td>${s.id}</td>
                <td>Viaje #${s.programacion_viaje_id}</td>
                <td>${s.fecha}</td>
                <td>${s.hora}</td>
                <td><span class="estado-pill">${s.estado}</span></td>
                <td>${s.novedad || '-'}</td>
                <td>
                    <button class="btn btn-editar" onclick="editarSeguimiento(${s.id})">Editar</button>
                    <button class="btn btn-eliminar" onclick="eliminarSeguimiento(${s.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

document.getElementById('form-seguimiento').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('seg-id').value;
    const horaRaw = document.getElementById('seg-hora').value;
    const hora = horaRaw.length === 5 ? `${horaRaw}:00` : horaRaw;

    const payload = {
        programacion_viaje_id: parseInt(document.getElementById('seg-viaje').value),
        fecha: document.getElementById('seg-fecha').value,
        hora: hora,
        estado: document.getElementById('seg-estado').value,
        novedad: document.getElementById('seg-novedad').value.trim() || null
    };

    const url = id ? `${API.VIAJES}/seguimientos-viajes/${id}` : `${API.VIAJES}/seguimientos-viajes`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
        mostrarAlerta(data.error || 'Error al guardar seguimiento', 'error');
        return;
    }

    mostrarAlerta(data.mensaje || 'Seguimiento registrado');
    resetFormSeguimiento();
    cargarSeguimientos();
});

function editarSeguimiento(id) {
    const s = listaSeguimientos.find(item => item.id == id);
    if (!s) return;

    document.getElementById('titulo-form-seguimiento').textContent = 'Editar Seguimiento';
    document.getElementById('seg-id').value = s.id;
    document.getElementById('seg-viaje').value = s.programacion_viaje_id;
    document.getElementById('seg-fecha').value = s.fecha;
    document.getElementById('seg-hora').value = s.hora;
    document.getElementById('seg-estado').value = s.estado;
    document.getElementById('seg-novedad').value = s.novedad || '';
    document.getElementById('btn-cancelar-seg').classList.remove('oculto');
}

async function eliminarSeguimiento(id) {
    if (!confirm('¿Eliminar este registro de seguimiento?')) return;
    const res = await fetch(`${API.VIAJES}/seguimientos-viajes/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
        mostrarAlerta(data.error || 'No se pudo eliminar', 'error');
        return;
    }
    mostrarAlerta(data.mensaje || 'Seguimiento eliminado');
    cargarSeguimientos();
}

function resetFormSeguimiento() {
    document.getElementById('form-seguimiento').reset();
    document.getElementById('seg-id').value = '';
    document.getElementById('titulo-form-seguimiento').textContent = 'Registrar Seguimiento';
    document.getElementById('btn-cancelar-seg').classList.add('oculto');
}

document.getElementById('btn-cancelar-seg').addEventListener('click', resetFormSeguimiento);

document.getElementById('filtro-seg-viaje').addEventListener('change', (e) => {
    const viajeId = e.target.value;
    if (!viajeId) {
        renderizarSeguimientos(listaSeguimientos);
        return;
    }
    renderizarSeguimientos(listaSeguimientos.filter(s => s.programacion_viaje_id == viajeId));
});