document.addEventListener('DOMContentLoaded', () => {
    verificarSesionInicial();
});

async function verificarSesionInicial() {
    const token = localStorage.getItem('token');
    const usuarioGuardado = JSON.parse(localStorage.getItem('usuario') || 'null');

    if (!token || !usuarioGuardado) {
        mostrarVistaLogin();
        return;
    }

    try {
        const res = await fetch(`${API.AUTH}/validar-sesion`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            mostrarVistaPanel(usuarioGuardado);
        } else {
            limpiarSesionLocal();
        }
    } catch {
        mostrarVistaPanel(usuarioGuardado);
    }
}

document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const identificador = document.getElementById('login-usuario').value.trim();
    const contrasena = document.getElementById('login-contrasena').value;

    try {
        const res = await fetch(`${API.AUTH}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                usuario: identificador,
                correo: identificador,
                contrasena: contrasena
            })
        });

        const data = await res.json();
        if (!res.ok) {
            mostrarAlerta(data.error || 'Credenciales incorrectas', 'error', 'mensaje-login');
            return;
        }

        const usuario = data.usuario || data;
        const token = data.token || usuario.token || '';
        localStorage.setItem('token', token);
        localStorage.setItem('usuario', JSON.stringify(usuario));

        mostrarVistaPanel(usuario);
    } catch (error) {
        mostrarAlerta('No se pudo conectar con ms-auth (puerto 8001)', 'error', 'mensaje-login');
    }
});

document.getElementById('btn-logout').addEventListener('click', async () => {
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

    try {
        await fetch(`${API.AUTH}/logout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ id: usuario?.id, token })
        });
    } catch (_) {}

    limpiarSesionLocal();
});

function mostrarVistaPanel(usuario) {
    document.getElementById('vista-login').classList.add('oculto');
    document.getElementById('vista-panel').classList.remove('oculto');
    document.getElementById('info-usuario').textContent = `${usuario.nombre || usuario.usuario} (${usuario.rol || 'usuario'})`;

    cargarConductores();
    cargarVehiculos();
    cargarRutas();
    cargarProgramaciones();
    cargarSeguimientos();
}

function mostrarVistaLogin() {
    document.getElementById('vista-panel').classList.add('oculto');
    document.getElementById('vista-login').classList.remove('oculto');
}

function limpiarSesionLocal() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    mostrarVistaLogin();
}