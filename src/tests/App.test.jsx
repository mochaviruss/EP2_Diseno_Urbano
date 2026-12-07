import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';

const crearTokenSimulado = (rol = 'ADMIN', correo = 'admin@disenourbano.cl') => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: correo, rol, exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `${header}.${payload}.firma`;
};

const proyectosMock = [
  {
    id: 1,
    code: 'PRY-01',
    name: 'Torre Residencial Mirador',
    startDate: '2026-01-15',
    lastDeliverable: 'Planos Base v1.0',
    status: 'EN CURSO',
    progress: 45,
    estimatedCost: 120000000,
    image: '/img/proyecto-cliente.jpg'
  }
];

describe('Suite Principal de Integracion y Seguridad - Diseno Urbano', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');

    global.fetch = vi.fn((url) => {
      const u = String(url);
      if (u.includes('/acceso/renovar')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ token: localStorage.getItem('token'), rol: localStorage.getItem('rol') })
        });
      }
      if (u.includes('/obras')) {
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(proyectosMock) });
      }
      if (u.includes('/cuentas/clientes')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve([{ id: 2, nombre: 'Ana Rojas', correo: 'cliente@disenourbano.cl', rol: 'CLIENTE' }])
        });
      }
      if (u.includes('/cuentas')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve([{ id: 1, nombre: 'Admin', correo: 'admin@disenourbano.cl', rol: 'ADMIN' }])
        });
      }
      if (u.includes('/adelantos')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve([{ id: 10, nombre: 'Cliente', correo: 'c@test.cl', monto: 12000000, estado: 'PAGADO', proyecto: proyectosMock[0] }])
        });
      }
      if (u.includes('/avances')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve([{ id: 5, tipo: 'PLANO', version: '1.0', descripcion: 'Planta 1', estado: 'PENDIENTE', proyecto: proyectosMock[0] }])
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) });
    });
  });

  it('1. Renderiza correctamente la pantalla inicial', () => {
    render(<BrowserRouter><App /></BrowserRouter>);
    expect(screen.getByText(/Portal de Proyectos/i)).toBeInTheDocument();
  });

  it('2. Valida error cuando se intenta ingresar sin seleccionar rol', () => {
    render(<BrowserRouter><App /></BrowserRouter>);
    fireEvent.click(screen.getByRole('button', { name: /INGRESAR/i }));
    expect(screen.getByText(/Debe seleccionar un perfil/i)).toBeInTheDocument();
  });

  it('3. Limpia el formulario de Login con el boton LIMPIAR', () => {
    render(<BrowserRouter><App /></BrowserRouter>);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'cliente' } });
    expect(select.value).toBe('cliente');
    fireEvent.click(screen.getByRole('button', { name: /LIMPIAR/i }));
    expect(select.value).toBe('');
  });

  it('4. Bloquea el acceso directo por URL a /admin sin sesion', () => {
    window.history.pushState({}, '', '/admin');
    render(<BrowserRouter><App /></BrowserRouter>);
    expect(screen.getByText(/Portal de Proyectos/i)).toBeInTheDocument();
  });

  it('5. Bloquea el acceso de un CLIENTE si intenta entrar a /admin por URL', () => {
    localStorage.setItem('token', crearTokenSimulado('CLIENTE', 'cliente@disenourbano.cl'));
    localStorage.setItem('rol', 'CLIENTE');
    window.history.pushState({}, '', '/admin');
    render(<BrowserRouter><App /></BrowserRouter>);
    expect(screen.getByText(/Portal de Proyectos/i)).toBeInTheDocument();
  });

  it('6. Autentica rol ADMIN con JWT y guarda sesion en localStorage', async () => {
    const tokenAdmin = crearTokenSimulado('ADMIN', 'admin@disenourbano.cl');
    global.fetch = vi.fn((url) => {
      if (String(url).includes('/acceso/login')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ token: tokenAdmin, rol: 'ADMIN', nombre: 'Admin', correo: 'admin@disenourbano.cl' })
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) });
    });

    render(<BrowserRouter><App /></BrowserRouter>);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'admin' } });
    fireEvent.click(screen.getByRole('button', { name: /INGRESAR/i }));

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe(tokenAdmin);
      expect(localStorage.getItem('rol')).toBe('ADMIN');
    });
  });

  it('7. Renderiza Panel Admin con pestanas de Proyectos, Usuarios y Finanzas', async () => {
    localStorage.setItem('token', crearTokenSimulado('ADMIN'));
    localStorage.setItem('rol', 'ADMIN');
    window.history.pushState({}, '', '/admin');

    render(<BrowserRouter><App /></BrowserRouter>);
    await waitFor(() => expect(screen.getByText(/Panel de Administracion/i)).toBeInTheDocument());

    fireEvent.click(screen.getByText(/2\. Usuarios del Sistema/i));
    await waitFor(() => expect(screen.getByText(/Usuarios Registrados/i)).toBeInTheDocument());

    fireEvent.click(screen.getByText(/3\. Reporte Financiero/i));
    await waitFor(() => expect(screen.getByText(/Total Adelantos Pagados/i)).toBeInTheDocument());
  });
});