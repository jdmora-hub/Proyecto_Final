let listaVehiculos = [];

async function cargarVehiculos() {
    try {
        const res = await fetch(`${API.VEHICULOS}/vehiculos`);
        listaVehiculos = await res.json();
        renderizarVehiculos(listaVehiculos);
        actualizarSelectVehiculos();
    } catch {
        mostrarAlerta('Error al cargar vehículos (puerto 8003)', 'error');
    }
}

function renderizarVehiculos(datos) {
    const tbody = document.getElementById('tabla-vehiculos');
    tbody.innerHTML = '';

    datos.forEach(v => {
        tbody.innerHTML += `
            <tr>
                <td>${v.id}</td>
                <td><strong>${v.placa}</strong></td>
                <td>${v.tipo_vehiculo}</td>
                <td>${v.marca} ${v.modelo}</td>
                <td>${v.capacidad_carga} kg</td>
                <td><span class="estado-pill">${v.estado}</span></td>
                <td>
                    <button class="btn btn-editar" onclick="editarVehiculo(${v.id})">Editar</button>
                    <button class="btn btn-eliminar" onclick="eliminarVehiculo(${v.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

function actualizarSelectVehiculos() {
    const select = document.getElementById('prog-vehiculo');
    select.innerHTML = '<option value="">Seleccione un vehículo...</option>';
    listaVehiculos.forEach(v => {
        select.innerHTML += `<option value="${v.id}">${v.placa} - ${v.marca} ${v.modelo}</option>`;
    });
}

document.getElementById('form-vehiculo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('vehiculo-id').value;
    const payload = {
        placa: document.getElementById('vehiculo-placa').value.trim().toUpperCase(),
        tipo_vehiculo: document.getElementById('vehiculo-tipo').value.trim(),
        capacidad_carga: parseFloat(document.getElementById('vehiculo-capacidad').value),
        marca: document.getElementById('vehiculo-marca').value.trim(),
        modelo: document.getElementById('vehiculo-modelo').value.trim(),
        estado: document.getElementById('vehiculo-estado').value
    };

    const url = id ? `${API.VEHICULOS}/vehiculos/${id}` : `${API.VEHICULOS}/vehiculos`;
    const method = id ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();

    if (!res.ok) {
        mostrarAlerta(data.error || 'Error al guardar vehículo', 'error');
        return;
    }

    mostrarAlerta(data.mensaje || 'Vehículo guardado');
    resetFormVehiculo();
    cargarVehiculos();
});

function editarVehiculo(id) {
    const v = listaVehiculos.find(item => item.id == id);
    if (!v) return;

    document.getElementById('titulo-form-vehiculo').textContent = 'Editar Vehículo';
    document.getElementById('vehiculo-id').value = v.id;
    document.getElementById('vehiculo-placa').value = v.placa;
    document.getElementById('vehiculo-tipo').value = v.tipo_vehiculo;
    document.getElementById('vehiculo-capacidad').value = v.capacidad_carga;
    document.getElementById('vehiculo-marca').value = v.marca;
    document.getElementById('vehiculo-modelo').value = v.modelo;
    document.getElementById('vehiculo-estado').value = v.estado;
    document.getElementById('btn-cancelar-vehiculo').classList.remove('oculto');
}

async function eliminarVehiculo(id) {
    if (!confirm('¿Eliminar este vehículo?')) return;
    const res = await fetch(`${API.VEHICULOS}/vehiculos/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
        mostrarAlerta(data.error || 'No se pudo eliminar', 'error');
        return;
    }
    mostrarAlerta(data.mensaje || 'Vehículo eliminado');
    cargarVehiculos();
}

function resetFormVehiculo() {
    document.getElementById('form-vehiculo').reset();
    document.getElementById('vehiculo-id').value = '';
    document.getElementById('titulo-form-vehiculo').textContent = 'Registrar Vehículo';
    document.getElementById('btn-cancelar-vehiculo').classList.add('oculto');
}

document.getElementById('btn-cancelar-vehiculo').addEventListener('click', resetFormVehiculo);

function filtrarVehiculos() {
    const q = document.getElementById('filtro-vehiculo').value.toLowerCase().trim();
    const filtrados = listaVehiculos.filter(v =>
        v.placa.toLowerCase().includes(q) ||
        v.estado.toLowerCase().includes(q) ||
        v.tipo_vehiculo.toLowerCase().includes(q)
    );
    renderizarVehiculos(filtrados);
}

document.getElementById('btn-buscar-vehiculo').addEventListener('click', filtrarVehiculos);
document.getElementById('filtro-vehiculo').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') filtrarVehiculos();
});