import apiClient from './axiosConfig';

export const crearServicioCrud = (recurso) => ({
  listar: async () => {
    const { data } = await apiClient.get(`/${recurso}`);
    return data;
  },
  obtenerPorId: async (id) => {
    const { data } = await apiClient.get(`/${recurso}/${id}`);
    return data;
  },
  crear: async (payload) => {
    const { data } = await apiClient.post(`/${recurso}`, payload);
    return data;
  },
  actualizar: async (id, payload) => {
    const { data } = await apiClient.put(`/${recurso}/${id}`, payload);
    return data;
  },
  eliminar: async (id) => {
    await apiClient.delete(`/${recurso}/${id}`);
  },
});

// ---- Nómada Austral ----
export const destinoService = crearServicioCrud('destinos');
export const clienteService = crearServicioCrud('clientes');
export const paqueteService = crearServicioCrud('paquetes');

export const reservaService = {
  ...crearServicioCrud('reservas'),
  // PATCH /reservas/{id}/cancelar (sin body): cambia el estado a CANCELADA y devuelve los cupos
  cancelar: async (id) => {
    const { data } = await apiClient.patch(`/reservas/${id}/cancelar`);
    return data;
  },
};

// Ejemplo de la plantilla: usa /sucursales, que NO existe en Nómada Austral.
// Se borra junto con CrudEntidadPage.jsx y su test cuando lo reemplacen.
export const sucursalService = crearServicioCrud('sucursales');