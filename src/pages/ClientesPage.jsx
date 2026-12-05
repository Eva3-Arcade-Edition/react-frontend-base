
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

import { clienteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import EncabezadoPagina from '../components/EncabezadoPagina';

export default function ClientesPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState({
    nombreCompleto: '',
    email: '',
    telefono: '',
    documentoIdentidad: '',
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const data = await clienteService.listar();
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
      await clienteService.crear(formulario);

      setFormulario({
        nombreCompleto: '',
        email: '',
        telefono: '',
        documentoIdentidad: '',
      });

      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Deseas eliminar este cliente?')) return;

    try {
      setError('');
      await clienteService.eliminar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="pagina-gestion">
      <EncabezadoPagina
        etiqueta="NÓMADA AUSTRAL · GESTIÓN"
        titulo="Gestión de Clientes"
        descripcion="Administra la información de los clientes registrados en el sistema."
      />

      <AlertaError
        mensaje={error}
        onClose={() => setError('')}
      />

      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm h-100">
            <Card.Header as="h5">
              Nuevo Cliente
            </Card.Header>

            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label htmlFor="nombreCompleto">
                    Nombre completo
                  </Form.Label>
                  <Form.Control
                    id="nombreCompleto"
                    name="nombreCompleto"
                    value={formulario.nombreCompleto}
                    onChange={handleChange}
                    placeholder="Ej: Juan Pérez"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="email">Correo electrónico</Form.Label>
                  <Form.Control
                    type="email"
                    id="email"
                    name="email"
                    value={formulario.email}
                    onChange={handleChange}
                    placeholder="correo@ejemplo.com"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="telefono">Teléfono</Form.Label>
                  <Form.Control
                    id="telefono"
                    name="telefono"
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder="+56912345678"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="documentoIdentidad">
                    Documento de identidad
                  </Form.Label>
                  <Form.Control
                    id="documentoIdentidad"
                    name="documentoIdentidad"
                    value={formulario.documentoIdentidad}
                    onChange={handleChange}
                    placeholder="Ej: 12345678-9"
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
              Clientes Registrados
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
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Teléfono</th>
                      <th>Documento</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan="6"
                          className="text-center text-muted"
                        >
                          No hay clientes disponibles.
                        </td>
                      </tr>
                    ) : (
                      items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombreCompleto}</td>
                          <td>{item.email}</td>
                          <td>{item.telefono}</td>
                          <td>{item.documentoIdentidad}</td>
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
