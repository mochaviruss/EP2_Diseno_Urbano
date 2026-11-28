import '@testing-library/jest-dom';
import { vi } from 'vitest';

const ROLES = {
  'admin@disenourbano.cl': 'ADMIN',
  'cliente@disenourbano.cl': 'CLIENTE',
  'arquitecto@disenourbano.cl': 'ARQUITECTO',
  'coordinador@disenourbano.cl': 'COORDINADOR',
  'disenador@disenourbano.cl': 'DISENADOR',
  'ingeniero@disenourbano.cl': 'INGENIERO',
};

const proyectos = [
  { id: 1, code: 'PR001', name: 'Casa Habitacion Lote 4', startDate: '2025-10-01', lastDeliverable: 'N/A', status: 'PLANIFICADO', progress: 45, estimatedCost: 280000000, image: '/img/proyecto-cliente.jpg' },
  { id: 2, code: 'PR002', name: 'Parque Urbano Las Rosas', startDate: '2025-11-20', lastDeliverable: 'planos_aprobados.pdf', status: 'ENTREGADO', progress: 10, estimatedCost: 150000000 },
  { id: 3, code: 'PR003', name: 'Edificio Residencial Norte', startDate: '2026-01-10', lastDeliverable: 'N/A', status: 'CANCELADO', progress: 80, estimatedCost: 350000000 },
];
let siguienteId = 4;

export const tokenPrueba = (minutos = 60) =>
  `cabecera.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + minutos * 60 }))}.firma`;

const responder = (status, datos) => {
  const copia = JSON.parse(JSON.stringify(datos));
  return { ok: status < 400, status, json: async () => copia };
};

globalThis.fetch = vi.fn(async (url, opciones = {}) => {
  const metodo = opciones.method || 'GET';
  const cuerpo = opciones.body ? JSON.parse(opciones.body) : {};
  const id = Number(url.split('/').pop());

  if (url.endsWith('/auth/login')) {
    if (cuerpo.clave !== 'duoc123') return responder(401, { message: 'Correo o contraseña incorrectos.' });
    return responder(200, { token: tokenPrueba(), nombre: 'Usuario', correo: cuerpo.correo, rol: ROLES[cuerpo.correo] });
  }
  if (url.endsWith('/auth/renovar')) return responder(200, { token: tokenPrueba() });
  if (metodo === 'GET') return responder(200, proyectos);
  if (metodo === 'POST') {
    const nuevo = { ...cuerpo, id: siguienteId++ };
    proyectos.push(nuevo);
    return responder(201, nuevo);
  }
  if (metodo === 'PUT') {
    const i = proyectos.findIndex((p) => p.id === id);
    proyectos[i] = { ...proyectos[i], ...cuerpo, id };
    return responder(200, proyectos[i]);
  }
  if (metodo === 'DELETE') {
    const i = proyectos.findIndex((p) => p.id === id);
    if (i !== -1) proyectos.splice(i, 1);
    return responder(204, null);
  }
  return responder(404, { message: 'No encontrado' });
});
