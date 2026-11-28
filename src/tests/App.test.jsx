import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import Header from '../components/Header';
import Login from '../components/Login';
import PanelAdmin from '../components/PanelAdmin';
import { initialProjects } from '../data/db';
import { tokenPrueba } from '../setupTests';

describe('Pruebas Unitarias - Portal de Proyectos', () => {

  // Test 1: Verificar el título principal en el Login
  it('1. Debe renderizar el título principal en la pantalla de Login', () => {
    render(<Login onSelectRole={() => {}} />);
    expect(screen.getByText('Portal de Proyectos')).toBeInTheDocument();
  });

  // Test 2: Verificar que existan las opciones de roles en el selector
  it('2. Debe contener el selector con la opción de Administración', () => {
    render(<Login onSelectRole={() => {}} />);
    expect(screen.getByRole('option', { name: 'Administración' })).toBeInTheDocument();
  });

  // Test 3: Verificar que el Header muestre el título dinámico
  it('3. Debe renderizar correctamente el título pasado por props al Header', () => {
    render(<Header title="Panel de prueba" subtitle="Subtítulo de prueba" />);
    expect(screen.getByText('Panel de prueba')).toBeInTheDocument();
  });

  // Test 4: Verificar el botón de cerrar sesión en el Header
  it('4. Debe llamar a la función onLogout al hacer clic en CERRAR SESIÓN', () => {
    const handleLogout = vi.fn();
    render(<Header title="Test" onLogout={handleLogout} />);
    const btnLogout = screen.getByText('CERRAR SESIÓN');
    fireEvent.click(btnLogout);
    expect(handleLogout).toHaveBeenCalledTimes(1);
  });

  // Test 5: Verificar que la lista de datos simulados no esté vacía
  it('5. Debe cargar los datos iniciales de los proyectos correctamente', () => {
    expect(initialProjects.length).toBeGreaterThan(0);
    expect(initialProjects[0]).toHaveProperty('code');
  });

  // Test 6: Verificar que la tabla de administración muestre los códigos de los proyectos
  it('6. Debe renderizar los códigos de proyectos en el Panel de Administración', () => {
    render(<PanelAdmin projects={initialProjects} />);
    expect(screen.getByText('PR001')).toBeInTheDocument();
  });

  // Test 7: Verificar el cambio de vista al seleccionar un rol en la App
  it('7. Debe cambiar la vista de Login al panel al seleccionar un rol', async () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'admin' } });
    const btnIngresar = screen.getByText('INGRESAR');
    fireEvent.click(btnIngresar);
    expect(await screen.findByText('Panel de Administración')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeTruthy();
  });

  // Test 8: Verificar que el botón Limpiar reinicie el selector de rol
  it('8. Debe reiniciar el selector al hacer clic en LIMPIAR', () => {
    render(<Login onSelectRole={() => {}} />);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'cliente' } });
    const btnLimpiar = screen.getByText('LIMPIAR');
    fireEvent.click(btnLimpiar);
    expect(select.value).toBe('');
  });

  // Test 9: Verificar que se muestre el botón de exportación en el panel Admin
  it('9. Debe renderizar el botón Exportar a Excel en el Panel de Administración', () => {
    render(<PanelAdmin projects={initialProjects} />);
    expect(screen.getByText('EXPORTAR A EXCEL')).toBeInTheDocument();
  });

  // Test 10: Verificar que la aplicación renderice el pie de página
 it('10. Debe renderizar el footer con la información del equipo', () => {
    render(<MemoryRouter><App /></MemoryRouter>);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'admin' } });
    const btnIngresar = screen.getByText('INGRESAR');
    fireEvent.click(btnIngresar);
    expect(screen.getByText(/Diseño Urbano Team-Panco/i)).toBeInTheDocument();
  });

  // Test 11: Sin sesión no se puede entrar a un panel protegido
  it('11. Debe mandar al login con un aviso si se entra a /admin sin sesión', () => {
    localStorage.clear();
    render(<MemoryRouter initialEntries={['/admin']}><App /></MemoryRouter>);
    expect(screen.getByText('Debe iniciar sesión para entrar a esa página.')).toBeInTheDocument();
  });

  // Test 12: Un rol distinto vuelve a su propio panel
  it('12. Debe devolver al cliente a su panel si intenta entrar a /admin', () => {
    localStorage.setItem('token', tokenPrueba());
    localStorage.setItem('rol', 'CLIENTE');
    render(<MemoryRouter initialEntries={['/admin']}><App /></MemoryRouter>);
    expect(screen.getByText('Portal del Cliente')).toBeInTheDocument();
  });

  // Test 13: La sesión sigue al recargar y se borra al cerrar sesión
  it('13. Debe mantener la sesión al recargar y borrarla al cerrar sesión', () => {
    localStorage.setItem('token', tokenPrueba());
    localStorage.setItem('rol', 'ADMIN');
    render(<MemoryRouter initialEntries={['/admin']}><App /></MemoryRouter>);
    expect(screen.getByText('Panel de Administración')).toBeInTheDocument();
    fireEvent.click(screen.getByText('CERRAR SESIÓN'));
    expect(localStorage.getItem('token')).toBeNull();
  });

  // Test 14: Un token vencido no abre sesión
  it('14. Debe borrar la sesión si el token está vencido', () => {
    localStorage.setItem('token', tokenPrueba(-5));
    localStorage.setItem('rol', 'ADMIN');
    render(<MemoryRouter initialEntries={['/admin']}><App /></MemoryRouter>);
    expect(screen.getByText('Debe iniciar sesión para entrar a esa página.')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
