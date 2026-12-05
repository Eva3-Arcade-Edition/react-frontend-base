import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { clienteService, paqueteService, reservaService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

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
      setReservas(r);
      setClientes(c);
      setPaquetes(p);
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
      await cargarDatos(); // refresca reservas y cupos
    } catch (err) {
      setError(err.message); // aquí aparece "Cupos insuficientes..."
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

  return (
    <div>
      <h2 className="mb-3">Reservas</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nueva Reserva</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="clienteId">Pasajero</Form.Label>
                  <Form.Select id="clienteId" name="clienteId" value={formulario.clienteId}
                    onChange={handleChange}>
                    <option value="">Seleccione un pasajero...</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombreCompleto}</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="paqueteId">Paquete</Form.Label>
                  <Form.Select id="paqueteId" name="paqueteId" value={formulario.paqueteId}
                    onChange={handleChange}>
                    <option value="">Seleccione un paquete...</option>
                    {paquetes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.titulo} ({p.cuposDisponibles} cupos)
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="fechaViaje">Fecha de viaje</Form.Label>
                  <Form.Control id="fechaViaje" name="fechaViaje" type="date"
                    value={formulario.fechaViaje} onChange={handleChange} />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="cantidadPasajeros">Cantidad de pasajeros</Form.Label>
                  <Form.Control id="cantidadPasajeros" name="cantidadPasajeros" type="number"
                    min="1" value={formulario.cantidadPasajeros} onChange={handleChange} />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100">
                  Reservar
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Historial de Reservas</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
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
                        <td colSpan="8" className="text-center text-muted">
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
                          <td>${r.totalPagar?.toLocaleString('es-CL')}</td>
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