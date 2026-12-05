import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService, paqueteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import EncabezadoPagina from '../components/EncabezadoPagina';

const FORM_INICIAL = {
  clienteId: '',
  paqueteId: '',
  fechaViaje: '',
  cantidadPasajeros: 1,
};

export default function ReservasPage() {
  const [reservas, setReservas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [paquetes, setPaquetes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(FORM_INICIAL);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [r, c, p] = await Promise.all([
        reservaService.listar(),
        clienteService.listar(),
        paqueteService.listar(),
      ]);
      setReservas(Array.isArray(r) ? r : []);
      setClientes(Array.isArray(c) ? c : []);
      setPaquetes(Array.isArray(p) ? p : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await reservaService.crear({
        fechaViaje: formulario.fechaViaje,
        cantidadPasajeros: Number(formulario.cantidadPasajeros),
        cliente: { id: Number(formulario.clienteId) },
        paqueteTuristico: { id: Number(formulario.paqueteId) },
      });
      setFormulario(FORM_INICIAL);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelar = async (id) => {
    try {
      setError('');
      await reservaService.cancelar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const faltanDatos = clientes.length === 0 || paquetes.length === 0;

  return (
    <div className="pagina-modulo">
      <EncabezadoPagina
        etiqueta="NÓMADA AUSTRAL · OPERACIÓN"
        titulo="Reservas"
        descripcion="Reserva paquetes, controla los cupos y gestiona las cancelaciones."
      />

      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Header as="h5">Nueva reserva</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="clienteId">Pasajero</Form.Label>
                  <Form.Select id="clienteId" name="clienteId" value={formulario.clienteId}
                    onChange={handleChange} required>
                    <option value="">Selecciona un pasajero</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombreCompleto}</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="paqueteId">Paquete</Form.Label>
                  <Form.Select id="paqueteId" name="paqueteId" value={formulario.paqueteId}
                    onChange={handleChange} required>
                    <option value="">Selecciona un paquete</option>
                    {paquetes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.titulo} ({p.cuposDisponibles} cupos)
                      </option>
                    ))}
                  </Form.Select>
                  {faltanDatos && !cargando && (
                    <Form.Text className="text-muted">
                      Necesitas al menos un pasajero y un paquete registrados.
                    </Form.Text>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="fechaViaje">Fecha de viaje</Form.Label>
                  <Form.Control id="fechaViaje" name="fechaViaje" type="date"
                    value={formulario.fechaViaje} onChange={handleChange} required />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="cantidadPasajeros">Cantidad de pasajeros</Form.Label>
                  <Form.Control id="cantidadPasajeros" name="cantidadPasajeros" type="number"
                    min="1" value={formulario.cantidadPasajeros} onChange={handleChange} required />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100" disabled={faltanDatos}>
                  Reservar
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Historial de reservas</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Pasajero</th>
                      <th>Paquete</th>
                      <th>Fecha</th>
                      <th>Pax</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservas.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center text-muted py-4">
                          No hay reservas registradas.
                        </td>
                      </tr>
                    ) : (
                      reservas.map((r) => (
                        <tr key={r.id}>
                          <td>{r.id}</td>
                          <td>{r.cliente?.nombreCompleto}</td>
                          <td>{r.paqueteTuristico?.titulo}</td>
                          <td>{r.fechaViaje}</td>
                          <td>{r.cantidadPasajeros}</td>
                          <td>${Number(r.totalPagar || 0).toLocaleString('es-CL')}</td>
                          <td>
                            <Badge bg={r.estado === 'CONFIRMADA' ? 'success' : 'secondary'}>
                              {r.estado}
                            </Badge>
                          </td>
                          <td>
                            <Button variant="outline-danger" size="sm"
                              disabled={r.estado === 'CANCELADA'}
                              onClick={() => handleCancelar(r.id)}>
                              Cancelar
                            </Button>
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