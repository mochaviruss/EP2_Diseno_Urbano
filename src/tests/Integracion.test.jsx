import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import Categorias from '../pages/Categorias';
import { syncProjectsFromApi, addProject, updateProject, deleteProject } from '../data/db';
import { guardarSesion } from '../data/sesion';
import {
  obtenerMisProyectos,
  listarTodosEntregables,
  revisarEntregable,
  registrarPago,
  reembolsarPago,
  listarClientes,
  actualizarUsuario,
  eliminarUsuario
} from '../data/api';

const API = 'http://localhost:8080/api/v1';

const token = (rol = 'ADMIN') => {
  const p = btoa(JSON.stringify({ sub: 'admin@disenourbano.cl', rol, exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `${btoa('{}')}.${p}.firma`;
};

const respuesta = (datos, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(datos) });

const llamadas = () => global.fetch.mock.calls.map(([url, opciones]) => `${opciones?.method || 'GET'} ${url}`);

describe('Integracion con el API Gateway', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('1. api.js usa los sinonimos del Gateway con el verbo correcto', async () => {
    guardarSesion(token(), 'ADMIN');
    global.fetch = vi.fn(() => respuesta({ id: 2, code: 'PR009', name: 'Obra', cliente: { id: 7, nombre: 'Ana Rojas' } }));

    await obtenerMisProyectos();
    await listarTodosEntregables();
    await revisarEntregable(5, false, 'Corregir fachada');
    await registrarPago({ proyectoId: 1 });
    await reembolsarPago(3);
    await listarClientes();
    await actualizarUsuario(2, { nombre: 'Ana' });
    await eliminarUsuario(2);
    await addProject({ code: 'PR009', name: 'Obra', estimatedCost: '1000', clienteId: '7' });
    await updateProject(2, { code: 'PR009', name: 'Obra', estimatedCost: '1000', clienteId: '7' });
    await deleteProject(2);

    expect(llamadas()).toEqual([
      `GET ${API}/obras/mios`,
      `GET ${API}/avances`,
      `PUT ${API}/avances/5/revisar`,
      `POST ${API}/adelantos`,
      `PUT ${API}/adelantos/3/reembolsar`,
      `GET ${API}/cuentas/clientes`,
      `PUT ${API}/cuentas/2`,
      `DELETE ${API}/cuentas/2`,
      `POST ${API}/obras`,
      `PUT ${API}/obras/2`,
      `DELETE ${API}/obras/2`
    ]);
    expect(JSON.parse(global.fetch.mock.calls[2][1].body)).toEqual({ aprobado: false, observacion: 'Corregir fachada' });
    expect(JSON.parse(global.fetch.mock.calls[8][1].body).clienteId).toBe(7);
  });

  it('2. El admin crea un proyecto asignado a un cliente', async () => {
    guardarSesion(token(), 'ADMIN');
    window.history.pushState({}, '', '/admin');
    global.fetch = vi.fn((url, opciones = {}) => {
      const u = String(url);
      if (u.includes('/acceso/renovar')) return respuesta({ token: token(), rol: 'ADMIN' });
      if (u.includes('/cuentas/clientes')) return respuesta([{ id: 7, nombre: 'Ana Rojas' }]);
      if (u.endsWith('/obras') && opciones.method === 'POST') {
        const datos = JSON.parse(opciones.body);
        return respuesta({ id: 9, ...datos, cliente: { id: datos.clienteId, nombre: 'Ana Rojas' } }, 201);
      }
      return respuesta([]);
    });

    render(<BrowserRouter><App /></BrowserRouter>);
    await waitFor(() => expect(screen.getByRole('option', { name: 'Ana Rojas' })).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText('Codigo'), { target: { value: 'pr009' } });
    fireEvent.change(screen.getByLabelText('Nombre del Proyecto'), { target: { value: 'Casa Mirador' } });
    fireEvent.change(screen.getByLabelText('Fecha de Inicio'), { target: { value: '2026-12-10' } });
    fireEvent.change(screen.getByLabelText('Costo Estimado'), { target: { value: '50000000' } });
    fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: /Guardar Proyecto/i }));

    await waitFor(() => expect(screen.getByText(/Proyecto agregado con exito/i)).toBeInTheDocument());
    const fila = screen.getByText('PR009').closest('tr');
    expect(within(fila).getByText('Ana Rojas')).toBeInTheDocument();
  });

  it('3. El admin ve el error del backend al eliminar un proyecto con pagos', async () => {
    guardarSesion(token(), 'ADMIN');
    window.history.pushState({}, '', '/admin');
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    global.fetch = vi.fn((url, opciones = {}) => {
      const u = String(url);
      if (u.includes('/acceso/renovar')) return respuesta({ token: token(), rol: 'ADMIN' });
      if (opciones.method === 'DELETE') return respuesta({ message: 'No se puede eliminar un proyecto con pagos registrados.' }, 409);
      if (u.endsWith('/obras')) return respuesta([{ id: 1, code: 'PR001', name: 'Casa Habitacion Lote 4', estimatedCost: 280000000 }]);
      return respuesta([]);
    });

    await syncProjectsFromApi();
    render(<BrowserRouter><App /></BrowserRouter>);
    const fila = (await screen.findByText('PR001')).closest('tr');
    fireEvent.click(within(fila).getByRole('button', { name: /Eliminar/i }));

    await waitFor(() => expect(screen.getByText('No se puede eliminar un proyecto con pagos registrados.')).toBeInTheDocument());
    expect(screen.getByText('PR001')).toBeInTheDocument();
  });

  it('4. Categorias se actualiza cuando llegan los proyectos despues de recargar', async () => {
    global.fetch = vi.fn(() => respuesta([{ id: 4, code: 'PR004', name: 'Plaza Central Sur', status: 'EN CURSO', estimatedCost: 90000000 }]));
    render(<BrowserRouter><Categorias /></BrowserRouter>);

    await syncProjectsFromApi();

    await waitFor(() => expect(screen.getByText('Plaza Central Sur')).toBeInTheDocument());
  });
});
