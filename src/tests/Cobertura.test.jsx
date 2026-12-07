import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { syncProjectsFromApi, getProjects, addProject, updateProject, deleteProject } from '../data/db';
import {
  guardarSesion,
  obtenerToken,
  obtenerRol,
  obtenerDatosUsuario,
  estaAutenticado,
  cerrarSesion,
  authHeaders,
  verificarYRenovarSesion
} from '../data/sesion';
import {
  obtenerMisProyectos,
  listarTodosEntregables,
  listarMisEntregables,
  crearEntregable,
  revisarEntregable,
  registrarPago,
  listarTodosPagos,
  reembolsarPago,
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} from '../data/api';
import Arquitecto from '../pages/Arquitecto';
import Checkout from '../pages/Checkout';
import Categorias from '../pages/Categorias';
import Cliente from '../pages/Cliente';
import Coordinador from '../pages/Coordinador';
import Disenador from '../pages/Disenador';
import Ingeniero from '../pages/Ingeniero';
import PanelDisenoGrafico from '../components/PanelDisenoGrafico';
import PanelEstructural from '../components/PanelEstructural';
import PanelCoordinacion from '../components/PanelCoordinacion';
import PortalCliente from '../components/PortalCliente';
import PaginaRol from '../components/PaginaRol';

const tokenValido = (rol = 'ADMIN', correo = 'admin@disenourbano.cl', expOffset = 3600) => {
  const h = btoa(JSON.stringify({ alg: 'HS256' }));
  const p = btoa(JSON.stringify({ sub: correo, rol, exp: Math.floor(Date.now() / 1000) + expOffset }));
  return `${h}.${p}.sig`;
};

describe('Suite Exhaustiva de Cobertura - Datos, API, Sesion y Componentes', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('1. Gestiona ciclo completo de sesion JWT', () => {
    expect(estaAutenticado()).toBe(false);
    expect(obtenerDatosUsuario()).toBeNull();

    const tk = tokenValido('ARQUITECTO', 'arquitecto@disenourbano.cl', 3600);
    guardarSesion(tk, 'ARQUITECTO', 'Arq. Demo', 'arquitecto@disenourbano.cl');

    expect(obtenerToken()).toBe(tk);
    expect(obtenerRol()).toBe('ARQUITECTO');
    expect(estaAutenticado()).toBe(true);

    const datos = obtenerDatosUsuario();
    expect(datos.email).toBe('arquitecto@disenourbano.cl');

    const headers = authHeaders(true);
    expect(headers.Authorization).toBe(`Bearer ${tk}`);

    cerrarSesion();
    expect(estaAutenticado()).toBe(false);
  });

  it('2. Detecta token JWT expirado y limpia localStorage', () => {
    const tkExpirado = tokenValido('CLIENTE', 'cliente@disenourbano.cl', -100);
    guardarSesion(tkExpirado, 'CLIENTE');
    expect(estaAutenticado()).toBe(false);
    expect(obtenerToken()).toBeNull();
  });

  it('3. Renueva token JWT via /acceso/renovar y maneja error 401', async () => {
    expect(await verificarYRenovarSesion()).toBe(false);

    const tkInicial = tokenValido('ADMIN');
    const tkRenovado = tokenValido('ADMIN', 'admin@disenourbano.cl', 7200);
    guardarSesion(tkInicial, 'ADMIN');

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ token: tkRenovado, rol: 'ADMIN', nombre: 'Admin', email: 'admin@disenourbano.cl' })
      })
    );

    expect(await verificarYRenovarSesion()).toBe(true);
    expect(obtenerToken()).toBe(tkRenovado);

    global.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 401 }));
    expect(await verificarYRenovarSesion()).toBe(false);
    expect(obtenerToken()).toBeNull();
  });

  it('4. Sincroniza, crea, actualiza y elimina proyectos en db.js', async () => {
    global.fetch = vi.fn((url, opts) => {
      if (!opts || !opts.method || opts.method === 'GET') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([{ id: 1, code: 'PRY-01', name: 'Obra Inicial', status: 'PLANIFICADO', progress: 10, estimatedCost: 50000000 }])
        });
      }
      if (opts.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 2, code: 'PRY-02', name: 'Obra Nueva', status: 'EN CURSO', progress: 25, estimatedCost: 75000000 })
        });
      }
      if (opts.method === 'PUT') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 2, code: 'PRY-02', name: 'Obra Editada', status: 'ENTREGADO', progress: 100, estimatedCost: 75000000 })
        });
      }
      return Promise.resolve({ ok: true, status: 204 });
    });

    await syncProjectsFromApi();
    expect(getProjects().length).toBe(1);

    await addProject({ code: 'PRY-02', name: 'Obra Nueva', status: 'EN CURSO', progress: 25, estimatedCost: '$75.000.000' });
    expect(getProjects().some((p) => p.code === 'PRY-02')).toBe(true);

    await updateProject(2, { code: 'PRY-02', name: 'Obra Editada', status: 'ENTREGADO', progress: 100, estimatedCost: 75000000 });
    expect(getProjects().find((p) => p.id === 2)?.name).toBe('Obra Editada');

    await deleteProject(2);
    expect(getProjects().some((p) => p.id === 2)).toBe(false);
  });

  it('5. Ejecuta todas las operaciones de api.js', async () => {
    guardarSesion(tokenValido('ADMIN'), 'ADMIN');
    global.fetch = vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true }) }));

    await obtenerMisProyectos();
    await listarTodosEntregables();
    await listarMisEntregables();
    await crearEntregable({ proyectoId: 1, descripcion: 'Plano', version: '1.0' });
    await revisarEntregable(1, true, 'Conforme');
    await registrarPago({ proyectoId: 1, nombre: 'Juan', correo: 'j@test.cl', calle: 'Av 1', comuna: 'Santiago' });
    await listarTodosPagos();
    await reembolsarPago(1);
    await listarUsuarios();
    await crearUsuario({ nombre: 'Nuevo', correo: 'n@test.cl', clave: '123456', rol: 'CLIENTE' });
    await actualizarUsuario(1, { nombre: 'Editado', correo: 'n@test.cl', rol: 'CLIENTE' });
    await eliminarUsuario(1);

    expect(global.fetch).toHaveBeenCalledTimes(12);
  });

  it('6. Maneja errores HTTP en api.js', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: false, status: 409, json: () => Promise.resolve({ message: 'Conflicto de negocio' }) })
    );
    await expect(crearUsuario({})).rejects.toThrow('Conflicto de negocio');
  });

  it('7. Renderiza y valida Arquitecto.jsx', async () => {
    guardarSesion(tokenValido('ARQUITECTO'), 'ARQUITECTO');
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve([{ id: 1, code: 'PRY-01', name: 'Casa Norte', estimatedCost: 10000000 }]) })
    );

    render(<BrowserRouter><Arquitecto /></BrowserRouter>);
    await waitFor(() => expect(screen.getByText(/Subir Nueva Version de Plano/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Cargar Plano/i }));
    expect(screen.getByText(/Debe completar todos los campos/i)).toBeInTheDocument();
  });

  it('8. Renderiza Checkout.jsx con seleccion de proyecto', async () => {
    guardarSesion(tokenValido('CLIENTE'), 'CLIENTE');
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve([{ id: 1, code: 'PRY-01', name: 'Loft Urbano', estimatedCost: 20000000 }]) })
    );

    render(<BrowserRouter><Checkout /></BrowserRouter>);
    await waitFor(() => expect(screen.getByText(/Checkout - Pagar Adelanto/i)).toBeInTheDocument());
  });

  it('9. Renderiza paneles por rol (Diseno, Estructural, Coordinacion y Cliente)', async () => {
    const proys = [{ id: 1, code: 'PRY-01', name: 'Proyecto Alpha', status: 'EN CURSO', lastDeliverable: 'v1.0' }];
    global.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve([]) }));

    const { rerender } = render(<PanelDisenoGrafico projects={proys} />);
    fireEvent.click(screen.getByRole('button', { name: /SUBIR RECURSO VISUAL/i }));
    expect(screen.getByText(/Por favor complete todos los campos/i)).toBeInTheDocument();

    rerender(<PanelEstructural projects={proys} />);
    fireEvent.click(screen.getByRole('button', { name: /REGISTRAR INFORME/i }));
    expect(screen.getByText(/Por favor complete la informaci/i)).toBeInTheDocument();

    rerender(<PanelCoordinacion projects={proys} />);
    await waitFor(() => expect(screen.getByText(/Panel de Coordinaci/i)).toBeInTheDocument());

    rerender(<PortalCliente projects={proys} />);
    await waitFor(() => expect(screen.getByText(/Mis Proyectos y Entregables/i)).toBeInTheDocument());
  });

  it('10. PaginaRol limpia la sesion al cerrar', () => {
    guardarSesion(tokenValido('ADMIN'), 'ADMIN');
    render(<BrowserRouter><PaginaRol titulo="Test" subtitulo="Sub"><div /></PaginaRol></BrowserRouter>);
    fireEvent.click(screen.getByRole('button', { name: /CERRAR SESI/i }));
    expect(obtenerToken()).toBeNull();
  });

  it('11. Renderiza paginas de Categorias y vistas de roles', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([{ id: 1, code: 'PRY-01', name: 'Proyecto Demo', category: 'Residencial', estimatedCost: 15000000 }])
      })
    );

    const { rerender } = render(<BrowserRouter><Categorias /></BrowserRouter>);
    rerender(<BrowserRouter><Cliente /></BrowserRouter>);
    rerender(<BrowserRouter><Coordinador /></BrowserRouter>);
    rerender(<BrowserRouter><Disenador /></BrowserRouter>);
    rerender(<BrowserRouter><Ingeniero /></BrowserRouter>);

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });
});