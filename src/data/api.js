import { authHeaders } from './sesion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

async function manejarRespuesta(res) {
    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || data.error || `Error HTTP ${res.status}`);
    }
    return data;
}

// --- PROYECTOS DEL CLIENTE ---
export async function obtenerMisProyectos() {
    const res = await fetch(`${API_URL}/proyectos/mios`, { headers: authHeaders(false) });
    return manejarRespuesta(res);
}

// --- ENTREGABLES ---
export async function listarTodosEntregables() {
    const res = await fetch(`${API_URL}/entregables`, { headers: authHeaders(false) });
    return manejarRespuesta(res);
}

export async function listarMisEntregables() {
    const res = await fetch(`${API_URL}/entregables/mios`, { headers: authHeaders(false) });
    return manejarRespuesta(res);
}

export async function crearEntregable(datos) {
    const res = await fetch(`${API_URL}/entregables`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify(datos)
    });
    return manejarRespuesta(res);
}

export async function revisarEntregable(id, aprobado, observacion) {
    const res = await fetch(`${API_URL}/entregables/${id}/revision`, {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify({ aprobado, observacion })
    });
    return manejarRespuesta(res);
}

// --- PAGOS Y REPORTE FINANCIERO ---
export async function registrarPago(datos) {
    const res = await fetch(`${API_URL}/pagos`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify(datos)
    });
    return manejarRespuesta(res);
}

export async function listarTodosPagos() {
    const res = await fetch(`${API_URL}/pagos`, { headers: authHeaders(false) });
    return manejarRespuesta(res);
}

export async function reembolsarPago(id) {
    const res = await fetch(`${API_URL}/pagos/${id}/reembolso`, {
        method: 'PUT',
        headers: authHeaders(false)
    });
    return manejarRespuesta(res);
}

// --- CRUD USUARIOS (ADMIN) ---
export async function listarUsuarios() {
    const res = await fetch(`${API_URL}/usuarios`, { headers: authHeaders(false) });
    return manejarRespuesta(res);
}

export async function crearUsuario(datos) {
    const res = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify(datos)
    });
    return manejarRespuesta(res);
}

export async function actualizarUsuario(id, datos) {
    const res = await fetch(`${API_URL}/usuarios/${id}`, {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify(datos)
    });
    return manejarRespuesta(res);
}

export async function eliminarUsuario(id) {
    const res = await fetch(`${API_URL}/usuarios/${id}`, {
        method: 'DELETE',
        headers: authHeaders(false)
    });
    return manejarRespuesta(res);
}