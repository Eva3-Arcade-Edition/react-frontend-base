import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clienteService } from '../api/entidadService';
import ClientesPage from '../pages/ClientesPage';

// Reemplaza el servicio real por funciones falsas: no se llama al backend.
vi.mock('../api/entidadService', () => ({
  clienteService: {
    listar: vi.fn(),
    crear: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('ClientesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renderiza la lista de clientes obtenida desde el backend', async () => {
    clienteService.listar.mockResolvedValueOnce([
      {
        id: 1,
        nombreCompleto: 'Matías Rojas',
        email: 'matias.rojas@email.cl',
        telefono: '+56911223344',
        documentoIdentidad: '19.234.567-8',
      },
    ]);

    render(<ClientesPage />);

    expect(await screen.findByText('Matías Rojas')).toBeInTheDocument();
    expect(screen.getByText('matias.rojas@email.cl')).toBeInTheDocument();
  });

  it('envía el formulario con los campos del cliente y recarga la tabla', async () => {
    const user = userEvent.setup();
    clienteService.listar
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 3, nombreCompleto: 'Camila Valdés', email: 'camila.valdes@correo.cl' },
      ]);
    clienteService.crear.mockResolvedValueOnce({ id: 3 });

    render(<ClientesPage />);

    await user.type(await screen.findByLabelText(/Nombre/i), 'Camila Valdés');
    await user.type(screen.getByLabelText(/Email|Correo/i), 'camila.valdes@correo.cl');
    await user.type(screen.getByLabelText(/Tel[eé]fono/i), '+56987654321');
    await user.type(screen.getByLabelText(/Documento|RUT/i), '18.456.789-2');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    await waitFor(() => {
      expect(clienteService.crear).toHaveBeenCalledTimes(1);
    });
    // El payload debe usar los nombres de campo exactos que espera el backend.
    expect(clienteService.crear).toHaveBeenCalledWith(
      expect.objectContaining({
        nombreCompleto: 'Camila Valdés',
        email: 'camila.valdes@correo.cl',
        telefono: '+56987654321',
        documentoIdentidad: '18.456.789-2',
      })
    );
    expect(await screen.findByText('Camila Valdés')).toBeInTheDocument();
  });

  it('elimina un cliente y recarga la tabla', async () => {
    const user = userEvent.setup();
    clienteService.listar
      .mockResolvedValueOnce([{ id: 1, nombreCompleto: 'Matías Rojas', email: 'm@email.cl' }])
      .mockResolvedValueOnce([]);
    clienteService.eliminar.mockResolvedValueOnce();

    render(<ClientesPage />);

    await user.click(await screen.findByRole('button', { name: /Eliminar/i }));

    await waitFor(() => {
      expect(clienteService.eliminar).toHaveBeenCalledWith(1);
    });
    await waitFor(() => {
      expect(screen.queryByText('Matías Rojas')).not.toBeInTheDocument();
    });
  });

 it('muestra alerta cuando el backend rechaza la operación', async () => {
  const user = userEvent.setup();

  clienteService.listar.mockResolvedValueOnce([]);
  clienteService.crear.mockRejectedValueOnce(
    new Error('email: Formato de correo electrónico inválido')
  );

  render(<ClientesPage />);

  await user.type(await screen.findByLabelText(/Nombre/i), 'Juan Pérez');
  await user.type(screen.getByLabelText(/Email|Correo/i), 'juan@ejemplo.com');
  await user.type(screen.getByLabelText(/Tel[eé]fono/i), '+56912345678');
  await user.type(screen.getByLabelText(/Documento|RUT/i), '18.456.789-2');

  await user.click(screen.getByRole('button', { name: /Guardar/i }));

  const alerta = await screen.findByRole('alert');
  expect(alerta).toHaveTextContent('Formato de correo electrónico inválido');
});

});