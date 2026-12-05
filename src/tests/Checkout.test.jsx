import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Checkout from '../pages/Checkout';
import ResultadoCompra from '../pages/ResultadoCompra';

const renderizarCheckout = () => {
  return render(
      <MemoryRouter initialEntries={['/checkout']}>
        <Routes>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/exito" element={<ResultadoCompra exito={true} />} />
          <Route path="/checkout/error" element={<ResultadoCompra exito={false} />} />
        </Routes>
      </MemoryRouter>
  );
};

describe('Checkout', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn((url, opts) => {
      if (opts?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: () => Promise.resolve({ id: 1, monto: 5000000 })
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () =>
            Promise.resolve([
              { id: 1, code: 'PR001', name: 'Edificio Central', estimatedCost: 50000000 }
            ])
      });
    });
  });

  const completar = async (user, { correo = 'ana@correo.cl', calle = 'Av. Central 123' } = {}) => {
    await waitFor(() => expect(screen.getByRole('option', { name: /PR001/i })).toBeInTheDocument());
    await user.selectOptions(screen.getByLabelText('Seleccionar Proyecto del Cliente'), '1');
    await user.type(screen.getByLabelText('Nombre Cliente'), 'Ana Rojas');
    await user.type(screen.getByLabelText('Correo'), correo);
    await user.type(screen.getByLabelText('Direccion del Proyecto'), calle);
    await user.type(screen.getByLabelText('Comuna'), 'Maipu');
    await user.click(screen.getByRole('button', { name: 'Confirmar Pago de Adelanto' }));
  };

  it('con datos correctos muestra la página de pago exitoso con el resumen', async () => {
    const user = userEvent.setup();
    renderizarCheckout();
    await completar(user);
    await waitFor(() => expect(screen.getByText(/Ana Rojas/i)).toBeInTheDocument());
  });

  it('con una dirección de solo espacios muestra la página de error', async () => {
    const user = userEvent.setup();
    renderizarCheckout();
    await completar(user, { calle: '   ' });
    await waitFor(() => expect(screen.getByText(/Error|No se pudo/i)).toBeInTheDocument());
  });

  it('con un correo inválido muestra la página de error', async () => {
    const user = userEvent.setup();
    renderizarCheckout();
    await completar(user, { correo: 'a@b' });
    await waitFor(() => expect(screen.getByText(/Error|No se pudo/i)).toBeInTheDocument());
  });
});