import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Col,
  Form,
  Row,
  Spinner,
  Table,
} from 'react-bootstrap';

import {
  reservaService,
  clienteService,
  paqueteService,
} from '../api/entidadService';

import AlertaError from '../components/AlertaError';
import EncabezadoPagina from '../components/EncabezadoPagina';

const formatoPrecio = (valor) =>
  `$${Number(valor || 0).toLocaleString('es-CL')}`;

export default function ReservasPage() {
  const [reservas, setReservas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [paquetes, setPaquetes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [cancelando, setCancelando] = useState(null);
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState({
    fechaViaje: '',
    cantidadPasajeros: '1',
    clienteId: '',
    paqueteId: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [datosReservas, datosClientes, datosPaquetes] =
        await Promise.all([
          reservaService.listar(),
          clienteService.listar(),
          paqueteService.listar(),
        ]);

      setReservas(Array.isArray(datosReservas) ? datosReservas : []);
      setClientes(Array.isArray(datosClientes) ? datosClientes : []);
      setPaquetes(Array.isArray(datosPaquetes) ? datosPaquetes : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'No se pudieron cargar los datos.'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const paqueteSeleccionado = paquetes.find(
    (paquete) => String(paquete.id) === formulario.paqueteId
  );

  const pasajeros = Number(formulario.cantidadPasajeros) || 0;
  const totalEstimado =
    Number(paqueteSeleccionado?.precioPorPersona || 0) * pasajeros;

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!paqueteSeleccionado) {
      setError('Selecciona un paquete turístico.');
      return;
    }

    if (pasajeros > paqueteSeleccionado.cuposDisponibles) {
      setError(
        `Cupos insuficientes. Disponibles: ${paqueteSeleccionado.cuposDisponibles}.`
      );
      return;
    }

    try {
      setGuardando(true);
      setError('');

      await reservaService.crear({
        fechaViaje: formulario.fechaViaje,
        cantidadPasajeros: pasajeros,
        cliente: {
          id: Number(formulario.clienteId),
        },
        paqueteTuristico: {
          id: Number(formulario.paqueteId),
        },
      });

      setFormulario({
        fechaViaje: '',
        cantidadPasajeros: '1',
        clienteId: '',
        paqueteId: '',
      });

      await cargarDatos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'No se pudo crear la reserva.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleCancelar = async (id) => {
    if (!window.confirm('¿Seguro que deseas cancelar esta reserva?')) {
      return;
    }

    try {
      setCancelando(id);
      setError('');

      await reservaService.cancelar(id);
      await cargarDatos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'No se pudo cancelar la reserva.'
      );
    } finally {
      setCancelando(null);
    }
  };

  return (
    <div className="pagina-modulo">
      <EncabezadoPagina
        etiqueta="NÓMADA AUSTRAL · GESTIÓN"
        titulo="Reservas de viaje"
        descripcion="Gestiona las reservas, organiza a tus pasajeros y administra la disponibilidad de cada experiencia."
      />

      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Header as="h5">
              Nueva reserva
            </Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="clienteId">
                    Cliente
                  </Form.Label>
                  <Form.Select
                    id="clienteId"
                    name="clienteId"
                    value={formulario.clienteId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona un cliente</option>
                    {clientes.map((cliente) => (
                      <option key={cliente.id} value={cliente.id}>
                        {cliente.nombreCompleto}
                      </option>
                    ))}
                  </Form.Select>
                  {clientes.length === 0 && (
                    <Form.Text className="text-muted">
                      Primero debes registrar un cliente.
                    </Form.Text>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="paqueteId">
                    Paquete turístico
                  </Form.Label>
                  <Form.Select
                    id="paqueteId"
                    name="paqueteId"
                    value={formulario.paqueteId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona un paquete</option>
                    {paquetes.map((paquete) => (
                      <option
                        key={paquete.id}
                        value={paquete.id}
                        disabled={Number(paquete.cuposDisponibles) < 1}
                      >
                        {paquete.titulo} — {paquete.cuposDisponibles} cupos
                      </option>
                    ))}
                  </Form.Select>
                  {paquetes.length === 0 && (
                    <Form.Text className="text-muted">
                      Primero debes registrar un paquete.
                    </Form.Text>
                  )}
                </Form.Group>

                {paqueteSeleccionado && (
                  <div className="bg-light rounded p-3 mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-muted">Precio por persona</span>
                      <strong>
                        {formatoPrecio(paqueteSeleccionado.precioPorPersona)}
                      </strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Cupos disponibles</span>
                      <strong>{paqueteSeleccionado.cuposDisponibles}</strong>
                    </div>
                  </div>
                )}

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="fechaViaje">
                    Fecha del viaje
                  </Form.Label>
                  <Form.Control
                    id="fechaViaje"
                    name="fechaViaje"
                    type="date"
                    value={formulario.fechaViaje}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="cantidadPasajeros">
                    Cantidad de pasajeros
                  </Form.Label>
                  <Form.Control
                    id="cantidadPasajeros"
                    name="cantidadPasajeros"
                    type="number"
                    min="1"
                    max={paqueteSeleccionado?.cuposDisponibles || undefined}
                    value={formulario.cantidadPasajeros}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <div className="border rounded p-3 mb-3">
                  <span className="text-muted">Total estimado</span>
                  <h4 className="mb-0 mt-1">
                    {formatoPrecio(totalEstimado)}
                  </h4>
                  <Form.Text className="text-muted">
                    El total definitivo lo calcula el servidor.
                  </Form.Text>
                </div>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                  disabled={
                    guardando ||
                    clientes.length === 0 ||
                    paquetes.length === 0 ||
                    !paqueteSeleccionado ||
                    pasajeros < 1 ||
                    pasajeros > Number(paqueteSeleccionado?.cuposDisponibles)
                  }
                >
                  {guardando ? 'Guardando...' : 'Confirmar reserva'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Reservas registradas</h5>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={cargarDatos}
                disabled={cargando}
              >
                Actualizar
              </Button>
            </Card.Header>

            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                  <p className="text-muted mt-2 mb-0">
                    Cargando reservas...
                  </p>
                </div>
              ) : (
                <Table striped hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Paquete</th>
                      <th>Fecha</th>
                      <th>Pasajeros</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Acción</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reservas.length === 0 ? (
                      <tr>
                        <td
                          colSpan="8"
                          className="text-center text-muted py-4"
                        >
                          Todavía no hay reservas registradas.
                        </td>
                      </tr>
                    ) : (
                      reservas.map((reserva) => (
                        <tr key={reserva.id}>
                          <td>{reserva.id}</td>
                          <td>
                            {reserva.cliente?.nombreCompleto || 'Sin cliente'}
                          </td>
                          <td>
                            {reserva.paqueteTuristico?.titulo || 'Sin paquete'}
                          </td>
                          <td>{reserva.fechaViaje}</td>
                          <td>{reserva.cantidadPasajeros}</td>
                          <td>{formatoPrecio(reserva.totalPagar)}</td>
                          <td>
                            <Badge
                              bg={
                                reserva.estado === 'CONFIRMADA'
                                  ? 'success'
                                  : 'secondary'
                              }
                            >
                              {reserva.estado || 'Sin estado'}
                            </Badge>
                          </td>
                          <td>
                            {reserva.estado === 'CONFIRMADA' ? (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                disabled={cancelando === reserva.id}
                                onClick={() => handleCancelar(reserva.id)}
                              >
                                {cancelando === reserva.id
                                  ? 'Cancelando...'
                                  : 'Cancelar'}
                              </Button>
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
