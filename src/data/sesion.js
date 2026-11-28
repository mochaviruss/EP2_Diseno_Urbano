import { API_URL } from './db';

export const RUTAS_POR_ROL = {
  ADMIN: '/admin',
  CLIENTE: '/cliente',
  ARQUITECTO: '/arquitecto',
  COORDINADOR: '/coordinador',
  DISENADOR: '/disenador',
  INGENIERO: '/ingeniero',
};

export const cerrarSesion = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('rol');
  localStorage.removeItem('usuarioNombre');
  localStorage.removeItem('usuarioEmail');
};

export const leerSesion = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (datos.exp * 1000 < Date.now()) {
      cerrarSesion();
      return null;
    }
    return { token, rol: localStorage.getItem('rol') };
  } catch {
    cerrarSesion();
    return null;
  }
};

export const renovarToken = async () => {
  const sesion = leerSesion();
  if (!sesion) return;
  try {
    const res = await fetch(`${API_URL}/auth/renovar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${sesion.token}` }
    });
    if (res.ok) {
      const data = await res.json();
      localStorage.setItem('token', data.token);
    } else if (res.status === 401) {
      cerrarSesion();
    }
  } catch {
    return;
  }
};
