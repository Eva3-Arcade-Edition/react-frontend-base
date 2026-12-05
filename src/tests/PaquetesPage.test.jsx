import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService, paqueteService } from '../api/entidadService';
import PaquetesPage from '../pages/PaquetesPage';

vi.mock('../api/entidadService', () => ({
  destinoService: { listar: vi.fn() },
  paqueteService: { listar: vi.fn(), crear: vi.fn() },
}));

const destinos = [{ id: 1, ciudad: 'Puerto Natales', pais: 'Chile' }];

const llenarFormulario = async (user) => {
  await screen.findByRole('option', { name: /Puerto Natales/i });
  await user.type(screen.getByLabelText(/Nombre del paquete/i), 'Aventura W');
  await user.selectOptions(screen.getByLabelText(/^Destino/i), '1');
  await user.type(screen.getByLabelText(/Duración/i), '5');
  await user.type(screen.getByLabelText(/Precio por persona/i), '450000');
  await user.type(screen.getByLabelText(/Cupos disponibles/i), '12');
};

describe('PaquetesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    destinoService.listar.mockResolvedValue(destinos);
    paqueteService.listar.mockResolvedValue([]);
  });

  it('lista los paquetes con su destino, tarifa y cupos', async () => {
    paqueteService.listar.mockResolvedValue([
      { id: 1, titulo: 'Aventura W', dias: 5, precioPorPersona: 450000,
        cuposDisponibles: 12, destino: destinos[0] },
    ]);

    render(<PaquetesPage />);

    expect(await screen.findByText('Aventura W')).toBeInTheDocument();
    expect(screen.getByText('Puerto Natales')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('envía el destino como objeto anidado { id }', async () => {
    const user = userEvent.setup();
    paqueteService.crear.mockResolvedValue({ id: 2 });

    render(<PaquetesPage />);
    await llenarFormulario(user);
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    await waitFor(() => {
      expect(paqueteService.crear).toHaveBeenCalledWith({
        titulo: 'Aventura W',
        dias: 5,
        precioPorPersona: 450000,
        cuposDisponibles: 12,
        destino: { id: 1 },
      });
    });
  });

  it('muestra alerta cuando el backend rechaza el paquete', async () => {
    const user = userEvent.setup();
    paqueteService.crear.mockRejectedValue(
      new Error('precioPorPersona: El precio mínimo es 1000')
    );

    render(<PaquetesPage />);
    await llenarFormulario(user);
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El precio mínimo es 1000');
  });
});