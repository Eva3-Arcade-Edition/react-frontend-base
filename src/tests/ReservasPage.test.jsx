
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clienteService,
  paqueteService,
  reservaService,
} from '../api/entidadService';
import ReservasPage from '../pages/ReservasPage';

vi.mock('../api/entidadService', () => ({
  clienteService: { listar: vi.fn() },
  paqueteService: { listar: vi.fn() },
  reservaService: { listar: vi.fn(), crear: vi.fn(), cancelar: vi.fn() },
}));

const reservaConfirmada = {
  id: 1,
  fechaViaje: '2026-12-15',
  cantidadPasajeros: 2,
  totalPagar: 900000,
  estado: 'CONFIRMADA',
  cliente: { id: 1, nombreCompleto: 'Camila Valdés' },
  paqueteTuristico: { id: 1, titulo: 'Aventura W' },
};

describe('ReservasPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    reservaService.listar.mockResolvedValue([]);
    clienteService.listar.mockResolvedValue([]);
    paqueteService.listar.mockResolvedValue([]);
  });

  it('lista las reservas con su estado', async () => {
    reservaService.listar.mockResolvedValue([reservaConfirmada]);

    render(<ReservasPage />);

    expect(await screen.findByText('Camila Valdés')).toBeInTheDocument();
    expect(screen.getByText('CONFIRMADA')).toBeInTheDocument();
  });

  it('cancela una reserva y refleja el nuevo estado', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    reservaService.listar
      .mockResolvedValueOnce([reservaConfirmada])
      .mockResolvedValueOnce([{ ...reservaConfirmada, estado: 'CANCELADA' }]);

    reservaService.cancelar.mockResolvedValue({});

    render(<ReservasPage />);

    await user.click(await screen.findByRole('button', { name: /^Cancelar$/i }));

    await waitFor(() => {
      expect(reservaService.cancelar).toHaveBeenCalledWith(1);
    });

    expect(await screen.findByText('CANCELADA')).toBeInTheDocument();
  });

  it('muestra la alerta cuando el backend rechaza la reserva por falta de cupos', async () => {
    const user = userEvent.setup();

    clienteService.listar.mockResolvedValue([
      { id: 1, nombreCompleto: 'Camila Valdés' },
    ]);

    paqueteService.listar.mockResolvedValue([
      {
        id: 1,
        titulo: 'Aventura W',
        cuposDisponibles: 1,
        precioPorPersona: 450000,
      },
    ]);

    reservaService.crear.mockRejectedValue(
      new Error('Cupos insuficientes. Disponibles: 1')
    );

    render(<ReservasPage />);

    await screen.findByRole('option', { name: /Camila Valdés/i });

    await user.selectOptions(screen.getByLabelText('Cliente'), '1');
    await user.selectOptions(screen.getByLabelText('Paquete turístico'), '1');

    fireEvent.change(screen.getByLabelText(/Fecha del viaje/i), {
      target: { value: '2026-12-15' },
    });

    await user.click(
      screen.getByRole('button', { name: /Confirmar reserva/i })
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cupos insuficientes'
    );

    expect(reservaService.crear).toHaveBeenCalledWith({
      fechaViaje: '2026-12-15',
      cantidadPasajeros: 1,
      cliente: { id: 1 },
      paqueteTuristico: { id: 1 },
    });
  });
});
