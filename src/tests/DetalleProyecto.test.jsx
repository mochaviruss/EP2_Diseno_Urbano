import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, beforeEach } from 'vitest';
import DetalleProyecto from '../pages/DetalleProyecto';
import { initialProjects } from '../data/db';

const renderizarEn = (ruta) => {
  return render(
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/proyectos/:codigo" element={<DetalleProyecto />} />
        </Routes>
      </MemoryRouter>
  );
};

describe('DetalleProyecto', () => {
  beforeEach(() => {
    initialProjects.splice(
        0,
        initialProjects.length,
        {
          id: 2,
          code: 'PR002',
          name: 'Parque Urbano Las Rosas',
          startDate: '2026-01-10',
          lastDeliverable: 'Planos Paisajismo',
          status: 'ENTREGADO',
          progress: 100,
          estimatedCost: '$85.000.000',
          image: '/img/proyecto-cliente.jpg'
        }
    );
  });

  it('muestra el proyecto según el código de la URL', () => {
    renderizarEn('/proyectos/PR002');
    expect(screen.getByText('Parque Urbano Las Rosas')).toBeInTheDocument();
    expect(screen.getByText('ENTREGADO')).toBeInTheDocument();
  });

  it('con un código que no existe muestra un aviso', () => {
    renderizarEn('/proyectos/NOEXISTE');
    expect(screen.getByText(/No existe un proyecto con el código/i)).toBeInTheDocument();
  });
});