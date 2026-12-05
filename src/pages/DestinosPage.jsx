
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

import { destinoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import EncabezadoPagina from '../components/EncabezadoPagina';

export default function DestinosPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState({
    ciudad: '',
    pais: '',
    descripcion: '',
    imagenUrl: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await destinoService.listar();
      setItems(Array.isArray(data) ? data : []);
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
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError('');
      await destinoService.crear(formulario);

      setFormulario({
        ciudad: '',
        pais: '',
        descripcion: '',
        imagenUrl: '',
      });

      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Deseas eliminar este destino?')) return;

    try {
      setError('');
      await destinoService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="pagina-gestion">
      <EncabezadoPagina
        etiqueta="NÓMADA AUSTRAL · GESTIÓN"
        titulo="Gestión de Destinos"
        descripcion="Administra los destinos turísticos disponibles para los viajeros."
      />

      <AlertaError
        mensaje={error}
        onClose={() => setError('')}
      />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Header as="h5">
              Nuevo Destino
            </Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="ciudad">Ciudad</Form.Label>
                  <Form.Control
                    id="ciudad"
                    name="ciudad"
                    value={formulario.ciudad}
                    onChange={handleChange}
                    placeholder="Ej: Puerto Varas"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="pais">País</Form.Label>
                  <Form.Control
                    id="pais"
                    name="pais"
                    value={formulario.pais}
                    onChange={handleChange}
                    placeholder="Ej: Chile"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="descripcion">
                    Descripción
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    id="descripcion"
                    name="descripcion"
                    value={formulario.descripcion}
                    onChange={handleChange}
                    placeholder="Describe brevemente el destino"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="imagenUrl">
                    URL de imagen
                  </Form.Label>
                  <Form.Control
                    type="url"
                    id="imagenUrl"
                    name="imagenUrl"
                    value={formulario.imagenUrl}
                    onChange={handleChange}
                    placeholder="https://ejemplo.com/imagen.jpg"
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="success"
                  className="w-100"
                >
                  Guardar Registro
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">
              Destinos Registrados
            </Card.Header>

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
                      <th>Ciudad</th>
                      <th>País</th>
                      <th>Descripción</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center text-muted"
                        >
                          No hay destinos disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.ciudad}</td>
                          <td>{item.pais}</td>
                          <td>{item.descripcion}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleEliminar(item.id)}
                            >
                              Eliminar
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
