
import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  Row,
  Spinner,
  Table,
} from 'react-bootstrap';

import {
  paqueteService,
  destinoService,
} from '../api/entidadService';

import AlertaError from '../components/AlertaError';
import EncabezadoPagina from '../components/EncabezadoPagina';

export default function PaquetesPage() {
  const [paquetes, setPaquetes] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState({
    titulo: '',
    dias: '',
    precioPorPersona: '',
    cuposDisponibles: '',
    destinoId: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const [datosPaquetes, datosDestinos] = await Promise.all([
        paqueteService.listar(),
        destinoService.listar(),
      ]);

      setPaquetes(Array.isArray(datosPaquetes) ? datosPaquetes : []);
      setDestinos(Array.isArray(datosDestinos) ? datosDestinos : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'No se pudieron cargar los datos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError('');

      const payload = {
        titulo: formulario.titulo,
        dias: Number(formulario.dias),
        precioPorPersona: Number(formulario.precioPorPersona),
        cuposDisponibles: Number(formulario.cuposDisponibles),
        destino: {
          id: Number(formulario.destinoId),
        },
      };

      await paqueteService.crear(payload);

      setFormulario({
        titulo: '',
        dias: '',
        precioPorPersona: '',
        cuposDisponibles: '',
        destinoId: '',
      });

      await cargarDatos();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'No se pudo guardar el paquete.'
      );
    }
  };

  return (
    <div className="pagina-modulo">
      <EncabezadoPagina
        etiqueta="NÓMADA AUSTRAL · GESTIÓN"
        titulo="Paquetes turísticos"
        descripcion="Organiza experiencias y administra las opciones de viaje disponibles."
      />

      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Header as="h5">Nuevo paquete</Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="titulo">Nombre del paquete</Form.Label>
                  <Form.Control
                    id="titulo"
                    name="titulo"
                    value={formulario.titulo}
                    onChange={handleChange}
                    placeholder="Ej: Aventura en la Patagonia"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="destinoId">Destino</Form.Label>
                  <Form.Select
                    id="destinoId"
                    name="destinoId"
                    value={formulario.destinoId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecciona un destino</option>
                    {destinos.map((destino) => (
                      <option key={destino.id} value={destino.id}>
                        {destino.ciudad}, {destino.pais}
                      </option>
                    ))}
                  </Form.Select>
                  {destinos.length === 0 && (
                    <Form.Text className="text-muted">
                      Primero debes registrar un destino.
                    </Form.Text>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="dias">Duración (días)</Form.Label>
                  <Form.Control
                    id="dias"
                    name="dias"
                    type="number"
                    min="1"
                    value={formulario.dias}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="precioPorPersona">
                    Precio por persona
                  </Form.Label>
                  <Form.Control
                    id="precioPorPersona"
                    name="precioPorPersona"
                    type="number"
                    min="1"
                    value={formulario.precioPorPersona}
                    onChange={handleChange}
                    placeholder="Ej: 150000"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="cuposDisponibles">
                    Cupos disponibles
                  </Form.Label>
                  <Form.Control
                    id="cuposDisponibles"
                    name="cuposDisponibles"
                    type="number"
                    min="1"
                    value={formulario.cuposDisponibles}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                  disabled={destinos.length === 0}
                >
                  Guardar Registro
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Paquetes registrados</Card.Header>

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
                      <th>Paquete</th>
                      <th>Destino</th>
                      <th>Días</th>
                      <th>Precio</th>
                      <th>Cupos</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paquetes.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">
                          No hay paquetes registrados.
                        </td>
                      </tr>
                    ) : (
                      paquetes.map((paquete) => (
                        <tr key={paquete.id}>
                          <td>{paquete.id}</td>
                          <td>{paquete.titulo}</td>
                          <td>
                            {paquete.destino?.ciudad || 'Sin destino'}
                          </td>
                          <td>{paquete.dias}</td>
                          <td>
                            ${Number(paquete.precioPorPersona || 0).toLocaleString('es-CL')}
                          </td>
                          <td>{paquete.cuposDisponibles}</td>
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
