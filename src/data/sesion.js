const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export function guardarSesion(token, rol, nombre = '', email = '') {
    localStorage.setItem('token', token);
    localStorage.setItem('rol', rol);
    if (nombre) localStorage.setItem('nombre', nombre);
    if (email) localStorage.setItem('email', email);
}

export function obtenerToken() {
    return localStorage.getItem('token');
}

export function obtenerRol() {
    return localStorage.getItem('rol');
}

export function obtenerDatosUsuario() {
    const token = obtenerToken();
    if (!token) return null;
    try {
        const payloadBase64 = token.split('.')[1];
        const payloadJson = JSON.parse(atob(payloadBase64));
        return {
            email: payloadJson.sub || localStorage.getItem('email') || '',
            rol: payloadJson.rol || localStorage.getItem('rol') || '',
            nombre: localStorage.getItem('nombre') || '',
            exp: payloadJson.exp || 0
        };
    } catch {
        return null;
    }
}

export function estaAutenticado() {
    const datos = obtenerDatosUsuario();
    if (!datos || (!datos.token && !obtenerToken())) return false;
    if (datos.exp && Date.now() >= datos.exp * 1000) {
        cerrarSesion();
        return false;
    }
    return true;
}

export function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('nombre');
    localStorage.removeItem('email');
}

export function authHeaders(conJson = true) {
    const token = obtenerToken();
    const headers = {};
    if (conJson) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
}

export async function verificarYRenovarSesion() {
    const token = obtenerToken();
    if (!token) return false;
    try {
        const res = await fetch(`${API_URL}/acceso/renovar`, {
            method: 'POST',
            headers: authHeaders(false)
        });
        if (!res.ok) {
            cerrarSesion();
            return false;
        }
        const data = await res.json();
        if (data.token) {
            guardarSesion(data.token, data.rol || obtenerRol(), data.nombre, data.email);
        }
        return true;
    } catch {
        return estaAutenticado();
    }
}