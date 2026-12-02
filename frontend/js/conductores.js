let listaConductores = [];

async function cargarConductores() {
    try {
        const res = await fetch(`${API.CONDUCTORES}/conductores`);
        listaConductores = await res.json();
        renderizarConductores(listaConductores);
        actualizarSelectConductores();
    } catch {
        mostrarAlerta('Error al cargar conductores (puerto 8002)', 'error');
    }
}

function renderizarConductores(datos) {
    const tbody = document.getElementById('tabla-conductores');
    tbody.innerHTML = '';

    datos.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.id}</td>
                <td>${c.nombres} ${c.apellidos}</td>
                <td>${c.documento}</td>
                <td>${c.numero_licencia} (${c.categoria_licencia})</td>
                <td>${c.fecha_vencimiento_licencia}</td>
                <td><span class="estado-pill">${c.estado}</span></td>
                <td>
                    <button class="btn btn-editar" onclick="editarConductor(${c.id})">Editar</button>
                    <button class="btn btn-eliminar" onclick="eliminarConductor(${c.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

function actualizarSelectConductores() {
    const select = document.getElementById('prog-conductor');
    select.innerHTML = '<option value="">Seleccione un conductor...</option>';
    listaConductores.forEach(c => {
        select.innerHTML += `<option value="${c.id}">${c.nombres} ${c.apellidos} (${c.documento})</option>`;
    });
}

document.getElementById('form-conductor').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('conductor-id').value;
    const payload = {
        nombres: document.getElementById('conductor-nombres').value.trim(),
        apellidos: document.getElementById('conductor-apellidos').value.trim(),
        documento: document.getElementById('conductor-documento').value.trim(),
        telefono: document.getElementById('conductor-telefono').value.trim(),
        correo: document.getElementById('conductor-correo').value.trim(),
        numero_licencia: document.getElementById('conductor-licencia').value.trim(),
        categoria_licencia: document.getElementById('conductor-categoria').value.trim(),
        fecha_vencimiento_licencia: document.getElementById('conductor-vencimiento').value,
        estado: document.getElementById('conductor-estado').value
    };

    const url = id ? `${API.CONDUCTORES}/conductores/${id}` : `${API.CONDUCTORES}/conductores`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
        mostrarAlerta(data.error || 'Error al guardar conductor', 'error');
        return;
    }

    mostrarAlerta(data.mensaje || 'Conductor guardado');
    resetFormConductor();
    cargarConductores();
});

function editarConductor(id) {
    const c = listaConductores.find(item => item.id == id);
    if (!c) return;

    document.getElementById('titulo-form-conductor').textContent = 'Editar Conductor';
    document.getElementById('conductor-id').value = c.id;
    document.getElementById('conductor-nombres').value = c.nombres;
    document.getElementById('conductor-apellidos').value = c.apellidos;
    document.getElementById('conductor-documento').value = c.documento;
    document.getElementById('conductor-telefono').value = c.telefono;
    document.getElementById('conductor-correo').value = c.correo;
    document.getElementById('conductor-licencia').value = c.numero_licencia;
    document.getElementById('conductor-categoria').value = c.categoria_licencia;
    document.getElementById('conductor-vencimiento').value = c.fecha_vencimiento_licencia;
    document.getElementById('conductor-estado').value = c.estado;
    document.getElementById('btn-cancelar-conductor').classList.remove('oculto');
}

async function eliminarConductor(id) {
    if (!confirm('¿Eliminar este conductor?')) return;
    const res = await fetch(`${API.CONDUCTORES}/conductores/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
        mostrarAlerta(data.error || 'No se pudo eliminar', 'error');
        return;
    }
    mostrarAlerta(data.mensaje || 'Conductor eliminado');
    cargarConductores();
}

function resetFormConductor() {
    document.getElementById('form-conductor').reset();
    document.getElementById('conductor-id').value = '';
    document.getElementById('titulo-form-conductor').textContent = 'Registrar Conductor';
    document.getElementById('btn-cancelar-conductor').classList.add('oculto');
}

document.getElementById('btn-cancelar-conductor').addEventListener('click', resetFormConductor);

function filtrarConductores() {
    const q = document.getElementById('filtro-conductor').value.toLowerCase().trim();
    const filtrados = listaConductores.filter(c =>
        c.nombres.toLowerCase().includes(q) ||
        c.apellidos.toLowerCase().includes(q) ||
        c.documento.toLowerCase().includes(q)
    );
    renderizarConductores(filtrados);
}

document.getElementById('btn-buscar-conductor').addEventListener('click', filtrarConductores);
document.getElementById('filtro-conductor').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') filtrarConductores();
});