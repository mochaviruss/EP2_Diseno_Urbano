import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Checkout from '../pages/Checkout';
import ResultadoCompra from '../pages/ResultadoCompra';

const renderizar = () => {
  render(
    <MemoryRouter initialEntries={['/checkout']}>
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/checkout/exito" element={<ResultadoCompra exito={true} />} />
        <Route path="/checkout/error" element={<ResultadoCompra exito={false} />} />
      </Routes>
    </MemoryRouter>
  );
};

const completar = async (user, correo, calle) => {
  await user.selectOptions(await screen.findByLabelText('Proyecto'), '1');
  await user.type(screen.getByLabelText('Nombre Cliente'), 'Ana Rojas');
  await user.type(screen.getByLabelText('Correo'), correo);
  await user.type(screen.getByLabelText('Direccion del Proyecto'), calle);
  await user.type(screen.getByLabelText('Comuna'), 'Maipu');
  await user.click(screen.getByRole('button', { name: 'Pagar Adelanto' }));
};

describe('Checkout', () => {
  it('solo muestra los proyectos del cliente que no están cancelados y calcula el adelanto', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.selectOptions(await screen.findByLabelText('Proyecto'), '1');
    expect(screen.queryByText(/Edificio Residencial Norte/)).not.toBeInTheDocument();
    expect(screen.getByText('$28.000.000')).toBeInTheDocument();
  });

  it('con datos correctos registra el pago en la API y muestra el resumen', async () => {
    const user = userEvent.setup();
    renderizar();
    await completar(user, 'ana@correo.cl', 'Av. Central 123');
    expect(await screen.findByText('Pago exitoso')).toBeInTheDocument();
    expect(screen.getByText('Ana Rojas')).toBeInTheDocument();
    expect(screen.getByText('$28.000.000')).toBeInTheDocument();
  });

  it('con una dirección de solo espacios muestra la página de error', async () => {
    const user = userEvent.setup();
    renderizar();
    await completar(user, 'ana@correo.cl', '   ');
    expect(screen.getByText('No se pudo realizar el pago')).toBeInTheDocument();
  });

  it('con un correo inválido muestra la página de error', async () => {
    const user = userEvent.setup();
    renderizar();
    await completar(user, 'a@b', 'Av. Central 123');
    expect(screen.getByText('No se pudo realizar el pago')).toBeInTheDocument();
  });

  it('si el servidor no responde muestra el motivo en la página de error', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.selectOptions(await screen.findByLabelText('Proyecto'), '1');
    fetch.mockRejectedValueOnce(new Error('Network Error'));
    await user.type(screen.getByLabelText('Nombre Cliente'), 'Ana Rojas');
    await user.type(screen.getByLabelText('Correo'), 'ana@correo.cl');
    await user.type(screen.getByLabelText('Direccion del Proyecto'), 'Av. Central 123');
    await user.type(screen.getByLabelText('Comuna'), 'Maipu');
    await user.click(screen.getByRole('button', { name: 'Pagar Adelanto' }));
    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeInTheDocument();
  });
});
