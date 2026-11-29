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

const ana = { id: 2, nombre: 'Ana Rojas', correo: 'cliente@disenourbano.cl', rol: 'CLIENTE' };
const pedro = { id: 3, nombre: 'Pedro Soto', correo: 'arquitecto@disenourbano.cl', rol: 'ARQUITECTO' };

const proyectos = [
  { id: 1, code: 'PR001', name: 'Casa Habitacion Lote 4', startDate: '2025-10-01', lastDeliverable: 'N/A', status: 'PLANIFICADO', progress: 45, estimatedCost: 280000000, image: '/img/proyecto-cliente.jpg', cliente: ana },
  { id: 2, code: 'PR002', name: 'Parque Urbano Las Rosas', startDate: '2025-11-20', lastDeliverable: 'planos_aprobados.pdf', status: 'ENTREGADO', progress: 10, estimatedCost: 150000000, cliente: ana },
  { id: 3, code: 'PR003', name: 'Edificio Residencial Norte', startDate: '2026-01-10', lastDeliverable: 'N/A', status: 'CANCELADO', progress: 80, estimatedCost: 350000000, cliente: null },
];
const entregables = [
  { id: 1, tipo: 'PLANO', descripcion: 'Planta primer piso', version: '1.0', fecha: '2026-11-20', estado: 'PENDIENTE', observacion: null, proyecto: proyectos[0], autor: pedro },
  { id: 2, tipo: 'RENDER', descripcion: 'Vista fachada', version: '1.0', fecha: '2026-11-10', estado: 'APELADO', observacion: 'Cambiar color', proyecto: proyectos[1], autor: { id: 5, nombre: 'Lucas Vera', rol: 'DISENADOR' } },
];
let siguienteId = 4;
let siguienteEntregable = 3;
const pagados = new Set();

export const tokenPrueba = (minutos = 60) =>
  `cabecera.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + minutos * 60 }))}.firma`;

const responder = (status, datos) => {
  const copia = JSON.parse(JSON.stringify(datos));
  return { ok: status < 400, status, json: async () => copia };
};

globalThis.fetch = vi.fn(async (url, opciones = {}) => {
  const metodo = opciones.method || 'GET';
  const cuerpo = opciones.body ? JSON.parse(opciones.body) : {};
  const ruta = url.replace(/^.*\/api\/v1/, '');
  const id = Number(ruta.split('/')[2]);

  if (ruta === '/auth/login') {
    if (cuerpo.clave !== 'duoc123') return responder(401, { message: 'Correo o contraseña incorrectos.' });
    return responder(200, { token: tokenPrueba(), nombre: 'Usuario', correo: cuerpo.correo, rol: ROLES[cuerpo.correo] });
  }
  if (ruta === '/auth/renovar') return responder(200, { token: tokenPrueba() });

  if (ruta === '/usuarios/clientes') return responder(200, [ana]);
  if (ruta === '/proyectos/mios') return responder(200, proyectos.filter((p) => p.cliente?.id === ana.id));
  if (ruta === '/entregables/mios') return responder(200, entregables.filter((e) => e.proyecto.cliente?.id === ana.id));
  if (ruta === '/entregables' && metodo === 'GET') return responder(200, entregables);
  if (ruta === '/entregables' && metodo === 'POST') {
    const proyecto = proyectos.find((p) => p.id === cuerpo.proyectoId);
    if (proyecto.status === 'CANCELADO') return responder(409, { message: 'No se pueden subir entregables a un proyecto cancelado.' });
    const nuevo = { id: siguienteEntregable++, tipo: 'PLANO', descripcion: cuerpo.descripcion, version: cuerpo.version || '1.0', fecha: cuerpo.fecha || '2026-11-29', estado: 'PENDIENTE', observacion: null, proyecto, autor: pedro };
    entregables.unshift(nuevo);
    return responder(201, nuevo);
  }
  if (ruta.endsWith('/revision')) {
    const entregable = entregables.find((e) => e.id === id);
    if (!cuerpo.aprobado && !cuerpo.observacion?.trim()) return responder(400, { message: 'Debe escribir una observación para apelar.' });
    entregable.estado = cuerpo.aprobado ? 'APROBADO' : 'APELADO';
    entregable.observacion = cuerpo.observacion || null;
    return responder(200, entregable);
  }
  if (ruta === '/pagos') {
    const proyecto = proyectos.find((p) => p.id === cuerpo.proyectoId);
    pagados.add(proyecto.id);
    return responder(201, { ...cuerpo, monto: proyecto.estimatedCost * 10 / 100, proyecto, cliente: ana });
  }

  if (metodo === 'GET') return responder(200, proyectos);
  if ((metodo === 'POST' || metodo === 'PUT') && (cuerpo.progress < 0 || cuerpo.progress > 100)) {
    return responder(400, { message: 'El avance debe estar entre 0 y 100.' });
  }
  if (metodo === 'POST') {
    const nuevo = { ...cuerpo, id: siguienteId++, cliente: cuerpo.clienteId === ana.id ? ana : null };
    proyectos.push(nuevo);
    return responder(201, nuevo);
  }
  if (metodo === 'PUT') {
    const i = proyectos.findIndex((p) => p.id === id);
    proyectos[i] = { ...proyectos[i], ...cuerpo, id, cliente: cuerpo.clienteId === ana.id ? ana : null };
    return responder(200, proyectos[i]);
  }
  if (metodo === 'DELETE') {
    if (pagados.has(id)) return responder(409, { message: 'No se puede eliminar un proyecto con pagos registrados.' });
    const i = proyectos.findIndex((p) => p.id === id);
    if (i !== -1) proyectos.splice(i, 1);
    return responder(204, null);
  }
  return responder(404, { message: 'No encontrado' });
});
