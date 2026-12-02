const API = {
    AUTH: 'http://127.0.0.1:8001',
    CONDUCTORES: 'http://127.0.0.1:8002',
    VEHICULOS: 'http://127.0.0.1:8003',
    RUTAS: 'http://127.0.0.1:8004',
    VIAJES: 'http://127.0.0.1:8005'
};

function mostrarAlerta(texto, tipo = 'exito', contenedorId = 'alerta-global') {
    const el = document.getElementById(contenedorId);
    el.textContent = texto;
    el.className = `alerta alerta-${tipo}`;
    el.classList.remove('oculto');
    setTimeout(() => el.classList.add('oculto'), 4000);
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('activo'));
        document.querySelectorAll('.tab-contenido').forEach(c => c.classList.remove('activo'));
        btn.classList.add('activo');
        document.getElementById(btn.dataset.tab).classList.add('activo');
    });
});