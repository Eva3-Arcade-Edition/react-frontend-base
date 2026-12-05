import { useEffect, useState } from 'react';
import { Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { destinoService, paqueteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const FORM_INICIAL = {
  titulo: '',
  dias: '',
  precioPorPersona: '',
  cuposDisponibles: '',
  destinoId: '',
};

export default function PaquetesPage() {
  const [paquetes, setPaquetes] = useState([]);
  const [destinos, setDestinos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(FORM_INICIAL);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');
      const [listaPaquetes, listaDestinos] = await Promise.all([
        paqueteService.listar(),
        destinoService.listar(),
      ]);
      setPaquetes(listaPaquetes);
      setDestinos(listaDestinos);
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
    if (!formulario.destinoId) {
      setError('Debes seleccionar un destino.');
      return;
    }
    try {
      setError('');
      await paqueteService.crear({
        titulo: formulario.titulo,
        dias: Number(formulario.dias),
        precioPorPersona: Number(formulario.precioPorPersona),
        cuposDisponibles: Number(formulario.cuposDisponibles),
        destino: { id: Number(formulario.destinoId) }, // objeto anidado (@ManyToOne)
      });
      setFormulario(FORM_INICIAL);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Paquetes Turísticos</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Paquete</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="titulo">Título</Form.Label>
                  <Form.Control id="titulo" name="titulo" value={formulario.titulo}
                    onChange={handleChange} placeholder="Ej: Aventura W en Torres del Paine" />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="dias">Días</Form.Label>
                  <Form.Control id="dias" name="dias" type="number" value={formulario.dias}
                    onChange={handleChange} />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="precioPorPersona">Precio por persona</Form.Label>
                  <Form.Control id="precioPorPersona" name="precioPorPersona" type="number"
                    value={formulario.precioPorPersona} onChange={handleChange} />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="cuposDisponibles">Cupos disponibles</Form.Label>
                  <Form.Control id="cuposDisponibles" name="cuposDisponibles" type="number"
                    value={formulario.cuposDisponibles} onChange={handleChange} />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="destinoId">Destino</Form.Label>
                  <Form.Select id="destinoId" name="destinoId" value={formulario.destinoId}
                    onChange={handleChange}>
                    <option value="">Seleccione un destino...</option>
                    {destinos.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.ciudad}, {d.pais}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Button type="submit" variant="success" className="w-100">
                  Guardar Paquete
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Paquetes Existentes</Card.Header>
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
                      <th>Título</th>
                      <th>Destino</th>
                      <th>Días</th>
                      <th>Tarifa</th>
                      <th>Cupos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paquetes.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">
                          No hay paquetes disponibles.
                        </td>
                      </tr>
                    ) : (
                      paquetes.map((p) => (
                        <tr key={p.id}>
                          <td>{p.id}</td>
                          <td>{p.titulo}</td>
                          <td>{p.destino?.ciudad}</td>
                          <td>{p.dias}</td>
                          <td>${p.precioPorPersona?.toLocaleString('es-CL')}</td>
                          <td>{p.cuposDisponibles}</td>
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