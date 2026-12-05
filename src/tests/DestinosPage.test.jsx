import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { destinoService } from '../api/entidadService';
import DestinosPage from '../pages/DestinosPage';

// Reemplaza el servicio real por funciones falsas: no se llama al backend.
vi.mock('../api/entidadService', () => ({
  destinoService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('DestinosPage', () => {
   beforeEach(() => {
   vi.restoreAllMocks();
   vi.resetAllMocks();
});
  it('renderiza la lista de destinos obtenida desde el backend', async () => {
    destinoService.listar.mockResolvedValueOnce([
      { id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'Patagonia' },
    ]);

    render(<DestinosPage />);

    expect(await screen.findByText('Puerto Natales')).toBeInTheDocument();
    expect(screen.getByText('Chile')).toBeInTheDocument();
  });

  it('envía el formulario y recarga la tabla', async () => {
    const user = userEvent.setup();
    destinoService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 3, ciudad: 'Punta Arenas', pais: 'Chile', descripcion: 'Estrecho' },
      ]);
    destinoService.crear.mockResolvedValueOnce({ id: 3 });

    render(<DestinosPage />);

    await user.type(await screen.findByLabelText(/Ciudad/i), 'Punta Arenas');
    await user.type(screen.getByLabelText(/País/i), 'Chile');
    await user.type(screen.getByLabelText(/Descripción/i), 'Estrecho');
    await user.click(screen.getByRole('button', { name: /Guardar Registro/i }));

    await waitFor(() => {
      expect(destinoService.crear).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText('Punta Arenas')).toBeInTheDocument();
  });

  it('muestra alerta cuando el backend rechaza la operación', async () => {
    const user = userEvent.setup();
    destinoService.listar.mockResolvedValueOnce([]);
    destinoService.crear.mockRejectedValueOnce(
      new Error('ciudad: El nombre de la ciudad es obligatorio')
    );

    render(<DestinosPage />);

    await user.click(await screen.findByRole('button', { name: /Guardar Registro/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El nombre de la ciudad es obligatorio');
  });
    it('muestra un mensaje cuando no hay destinos registrados', async () => {
    destinoService.listar.mockResolvedValueOnce([]);

    render(<DestinosPage />);

    expect(
      await screen.findByText('No hay destinos disponibles.')
    ).toBeInTheDocument();
  });

  it('muestra una alerta cuando falla la carga de destinos', async () => {
    destinoService.listar.mockRejectedValueOnce(
      new Error('Error de conexión con el servidor.')
    );

    render(<DestinosPage />);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Error de conexión con el servidor.');
  });

    it('elimina un destino cuando se confirma la acción', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    destinoService.listar
      .mockResolvedValueOnce([
        { id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'Patagonia' },
      ])
      .mockResolvedValueOnce([]);

    destinoService.eliminar.mockResolvedValueOnce();

    render(<DestinosPage />);

    await user.click(
      await screen.findByRole('button', { name: /Eliminar/i })
    );

    await waitFor(() => {
      expect(destinoService.eliminar).toHaveBeenCalledWith(1);
    });

    expect(
      await screen.findByText('No hay destinos disponibles.')
    ).toBeInTheDocument();
  });

  it('no elimina un destino cuando se cancela la confirmación', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    destinoService.listar.mockResolvedValueOnce([
      { id: 1, ciudad: 'Puerto Natales', pais: 'Chile', descripcion: 'Patagonia' },
    ]);

    render(<DestinosPage />);

    await user.click(
      await screen.findByRole('button', { name: /Eliminar/i })
    );

    expect(destinoService.eliminar).not.toHaveBeenCalled();
  });
});