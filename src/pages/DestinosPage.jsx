
import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Form,
  Modal,
  Spinner,
} from 'react-bootstrap';

import { destinoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';
import './DestinosPage.css';

const formularioInicial = {
  ciudad: '',
  pais: '',
  descripcion: '',
  imagenUrl: '',
};

function Icono({ nombre, size = 18 }) {
  const propiedades = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  const iconos = {
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></>,
    list: <><path d="M9 5h11M9 12h11M9 19h11" /><path d="M4 5h.01M4 12h.01M4 19h.01" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2.2 5-4.8 2 2-4.8 5-2.2Z" /></>,
    mountain: <><path d="m2.5 19 7-12 4.2 7 2.4-3.8L21.5 19H2.5Z" /><path d="m7.5 10 2 2M14 14l1.2 1.5" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2" /></>,
  };

  return <svg {...propiedades}>{iconos[nombre]}</svg>;
}

function MontanasDecorativas() {
  return (
    <svg
      className="destinos-montanas"
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        fill="#a9c2ae"
        opacity=".24"
        d="M0 150 150 75l85 53 160-94 130 104 130-72 120 76 145-103 120 95 120-68 160 92 120-62v124H0Z"
      />
      <path
        fill="#789b87"
        opacity=".23"
        d="m0 174 170-63 110 49 160-94 150 108 150-77 140 65 150-83 150 91 150-56 110 42v64H0Z"
      />
      <path
        fill="#527c6d"
        opacity=".16"
        d="m0 190 190-43 125 38 160-58 130 62 160-48 145 49 150-58 145 48 135-38v78H0Z"
      />
    </svg>
  );
}

function TarjetaEsqueleto() {
  return (
    <div className="destino-esqueleto" aria-hidden="true">
      <div className="destino-esqueleto-imagen" />
      <div className="destino-esqueleto-contenido">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export default function DestinosPage() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [formulario, setFormulario] = useState(formularioInicial);
  const [busqueda, setBusqueda] = useState('');
  const [paisActivo, setPaisActivo] = useState('Todos');
  const [vista, setVista] = useState('cuadricula');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [destinoEditando, setDestinoEditando] = useState(null);
  const [destinoEliminar, setDestinoEliminar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setError('');

      const data = await destinoService.listar();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No pudimos cargar los destinos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const paises = useMemo(() => {
    return [...new Set(items.map((item) => item.pais).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'es'));
  }, [items]);

  const destinosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase('es');

    return items.filter((item) => {
      const coincidePais = paisActivo === 'Todos' || item.pais === paisActivo;
      const texto = `${item.ciudad || ''} ${item.pais || ''} ${item.descripcion || ''}`
        .toLocaleLowerCase('es');

      return coincidePais && texto.includes(termino);
    });
  }, [items, busqueda, paisActivo]);

  const abrirNuevo = () => {
    setDestinoEditando(null);
    setFormulario(formularioInicial);
    setError('');
    setMostrarFormulario(true);
  };

  const abrirEdicion = (destino) => {
    setDestinoEditando(destino);
    setFormulario({
      ciudad: destino.ciudad || '',
      pais: destino.pais || '',
      descripcion: destino.descripcion || '',
      imagenUrl: destino.imagenUrl || '',
    });
    setError('');
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    if (guardando) return;
    setMostrarFormulario(false);
    setDestinoEditando(null);
    setFormulario(formularioInicial);
  };

  const handleChange = (e) => {
    setFormulario((actual) => ({
      ...actual,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setGuardando(true);
      setError('');

      if (destinoEditando) {
        await destinoService.actualizar(destinoEditando.id, formulario);
      } else {
        await destinoService.crear(formulario);
      }

      setMostrarFormulario(false);
      setDestinoEditando(null);
      setFormulario(formularioInicial);
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No pudimos guardar el destino.');
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    if (!destinoEliminar) return;

    try {
      setEliminando(true);
      setError('');

      await destinoService.eliminar(destinoEliminar.id);
      setDestinoEliminar(null);
      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No pudimos eliminar el destino.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <main className="destinos-page">
      <section className="destinos-portada">
        <MontanasDecorativas />

        <div className="destinos-portada-contenido">
          <div className="destinos-portada-texto">
            <span className="destinos-eyebrow">
              <span className="destinos-eyebrow-punto" />
              EXPLORACIÓN · NÓMADA AUSTRAL
            </span>

            <h1>
              Los rincones de
              <br />
              <em>nuestras rutas</em>
            </h1>

            <p>
              Lugares que invitan a detenerse, descubrir y vivir el sur
              de una manera diferente.
            </p>
          </div>

          <Button className="destinos-boton-nuevo" onClick={abrirNuevo}>
            <Icono nombre="plus" size={17} />
            <span>Nuevo destino</span>
          </Button>
        </div>

        <div className="destinos-portada-firma">
          <span>48° S</span>
          <span>·</span>
          <span>TIERRA DE EXPLORACIÓN</span>
        </div>
      </section>

      <div className="destinos-contenido">
        <AlertaError mensaje={error} onClose={() => setError('')} />

        <section className="destinos-herramientas" aria-label="Herramientas de destinos">
          <div className="destinos-busqueda">
            <Icono nombre="search" size={19} />
            <Form.Control
              type="search"
              aria-label="Buscar destinos"
              placeholder="Buscar por ciudad, país o descripción..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button
                type="button"
                className="destinos-limpiar-busqueda"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
              >
                <Icono nombre="close" size={15} />
              </button>
            )}
          </div>

          <div className="destinos-herramientas-inferior">
            <div className="destinos-filtros" aria-label="Filtrar por país">
              <button
                type="button"
                className={`destinos-chip ${paisActivo === 'Todos' ? 'activo' : ''}`}
                onClick={() => setPaisActivo('Todos')}
                aria-pressed={paisActivo === 'Todos'}
              >
                Todos
              </button>

              {paises.map((pais) => (
                <button
                  type="button"
                  className={`destinos-chip ${paisActivo === pais ? 'activo' : ''}`}
                  key={pais}
                  onClick={() => setPaisActivo(pais)}
                  aria-pressed={paisActivo === pais}
                >
                  {pais}
                </button>
              ))}
            </div>

            <div className="destinos-herramientas-derecha">
              <div className="destinos-total">
                <strong>{destinosFiltrados.length.toString().padStart(2, '0')}</strong>
                <span>
                  {destinosFiltrados.length === 1 ? 'DESTINO' : 'DESTINOS'}
                </span>
              </div>

              <div className="destinos-selector-vista" aria-label="Cambiar vista">
                <button
                  type="button"
                  className={vista === 'cuadricula' ? 'activo' : ''}
                  onClick={() => setVista('cuadricula')}
                  aria-label="Vista de cuadrícula"
                  aria-pressed={vista === 'cuadricula'}
                >
                  <Icono nombre="grid" />
                </button>
                <button
                  type="button"
                  className={vista === 'lista' ? 'activo' : ''}
                  onClick={() => setVista('lista')}
                  aria-label="Vista de lista"
                  aria-pressed={vista === 'lista'}
                >
                  <Icono nombre="list" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {cargando ? (
          <section className="destinos-grilla" aria-label="Cargando destinos" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <TarjetaEsqueleto key={index} />
            ))}
          </section>
        ) : items.length === 0 ? (
          <section className="destinos-vacio">
            <div className="destinos-vacio-ilustracion">
              <Icono nombre="mountain" size={48} />
              <Icono nombre="compass" size={25} />
            </div>
            <span className="destinos-vacio-etiqueta">EL VIAJE COMIENZA AQUÍ</span>
            <h2>Aún no hay destinos</h2>
            <p>Cuando agregues lugares, aparecerán aquí para que puedas administrarlos.</p>
            <Button className="destinos-boton-nuevo" onClick={abrirNuevo}>
              <Icono nombre="plus" size={17} />
              Crear el primero
            </Button>
          </section>
        ) : destinosFiltrados.length === 0 ? (
          <section className="destinos-sin-resultados">
            <Icono nombre="compass" size={30} />
            <h2>No encontramos ese destino</h2>
            <p>Prueba con otra búsqueda o cambia el filtro seleccionado.</p>
            <Button
              variant="link"
              onClick={() => {
                setBusqueda('');
                setPaisActivo('Todos');
              }}
            >
              Limpiar filtros
            </Button>
          </section>
        ) : (
          <section
            className={`destinos-grilla ${vista === 'lista' ? 'vista-lista' : ''}`}
            aria-label="Destinos disponibles"
          >
            {destinosFiltrados.map((item, index) => (
              <Card
                className="destino-card"
                key={item.id}
                style={{ '--destino-delay': `${Math.min(index, 8) * 65}ms` }}
              >
                <div className="destino-card-imagen">
                  {item.imagenUrl ? (
                    <img
                      src={item.imagenUrl}
                      alt={`Paisaje de ${item.ciudad}, ${item.pais}`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : null}

                  <div className="destino-imagen-placeholder">
                    <Icono nombre="mountain" size={36} />
                    <span>NÓMADA AUSTRAL</span>
                  </div>

                  <span className="destino-etiqueta-pais">
                    {item.pais || 'Destino'}
                  </span>

                  <div className="destino-card-acciones">
                    <button
                      type="button"
                      onClick={() => abrirEdicion(item)}
                      aria-label={`Editar destino ${item.ciudad}`}
                    >
                      <Icono nombre="edit" size={16} />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      className="accion-eliminar"
                      onClick={() => setDestinoEliminar(item)}
                      aria-label={`Eliminar destino ${item.ciudad}`}
                    >
                      <Icono nombre="trash" size={16} />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>

                <Card.Body className="destino-card-cuerpo">
                  <span className="destino-card-ubicacion">
                    <Icono nombre="pin" size={14} />
                    {item.pais || 'Ubicación no especificada'}
                  </span>

                  <h2>{item.ciudad}</h2>

                  <p>{item.descripcion || 'Un lugar por descubrir en nuestras rutas.'}</p>

                  <div className="destino-card-pie">
                    <span>DESCUBRIR DESTINO</span>
                    <span className="destino-card-flecha">
                      <Icono nombre="arrow" size={16} />
                    </span>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </section>
        )}

        <footer className="destinos-pie-pagina">
          <span>NÓMADA AUSTRAL</span>
          <span>UN VIAJE, MUCHOS HORIZONTES</span>
        </footer>
      </div>

      <Modal
        show={mostrarFormulario}
        onHide={cerrarFormulario}
        centered
        className="destinos-modal"
        backdrop={guardando ? 'static' : true}
        keyboard={!guardando}
      >
        <Modal.Header closeButton={!guardando}>
          <div>
            <span className="destinos-modal-etiqueta">
              {destinoEditando ? 'ACTUALIZAR INFORMACIÓN' : 'AMPLIAR LAS RUTAS'}
            </span>
            <Modal.Title>
              {destinoEditando ? 'Editar destino' : 'Un nuevo lugar'}
            </Modal.Title>
          </div>
        </Modal.Header>

        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <p className="destinos-modal-intro">
              {destinoEditando
                ? 'Modifica los datos de este destino turístico.'
                : 'Incorpora un nuevo lugar a las experiencias de Nómada Austral.'}
            </p>

            <Form.Group className="destinos-campo">
              <Form.Label htmlFor="destino-ciudad">Nombre del destino</Form.Label>
              <Form.Control
                id="destino-ciudad"
                name="ciudad"
                value={formulario.ciudad}
                onChange={handleChange}
                placeholder="Ej: Puerto Varas"
                required
                maxLength={100}
              />
            </Form.Group>

            <Form.Group className="destinos-campo">
              <Form.Label htmlFor="destino-pais">País</Form.Label>
              <Form.Control
                id="destino-pais"
                name="pais"
                value={formulario.pais}
                onChange={handleChange}
                placeholder="Ej: Chile"
                required
                maxLength={100}
              />
            </Form.Group>

            <Form.Group className="destinos-campo">
              <Form.Label htmlFor="destino-descripcion">Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                id="destino-descripcion"
                name="descripcion"
                value={formulario.descripcion}
                onChange={handleChange}
                placeholder="Describe brevemente sus atractivos..."
                required
                maxLength={500}
              />
              <Form.Text>Cuéntanos qué hace especial a este lugar.</Form.Text>
            </Form.Group>

            <Form.Group className="destinos-campo">
              <Form.Label htmlFor="destino-imagen">URL de imagen</Form.Label>
              <Form.Control
                type="url"
                id="destino-imagen"
                name="imagenUrl"
                value={formulario.imagenUrl}
                onChange={handleChange}
                placeholder="https://ejemplo.com/imagen.jpg"
              />
              <Form.Text>Este campo es opcional.</Form.Text>
            </Form.Group>
          </Modal.Body>

          <Modal.Footer>
            <Button
              type="button"
              className="destinos-boton-secundario"
              onClick={cerrarFormulario}
              disabled={guardando}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="destinos-boton-nuevo"
              disabled={guardando}
            >
              {guardando ? (
                <>
                  <Spinner size="sm" />
                  Guardando...
                </>
              ) : (
                <>
                  {destinoEditando ? 'Guardar cambios' : 'Guardar destino'}
                  <Icono nombre="arrow" size={16} />
                </>
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal
        show={Boolean(destinoEliminar)}
        onHide={() => !eliminando && setDestinoEliminar(null)}
        centered
        className="destinos-modal destinos-modal-confirmacion"
      >
        <Modal.Body>
          <div className="destinos-confirmacion-icono">
            <Icono nombre="trash" size={25} />
          </div>
          <span className="destinos-modal-etiqueta">CONFIRMAR ACCIÓN</span>
          <h2>¿Eliminar este destino?</h2>
          <p>
            {destinoEliminar
              ? `Se eliminará ${destinoEliminar.ciudad}, ${destinoEliminar.pais}. Esta acción no se puede deshacer.`
              : ''}
          </p>

          <div className="destinos-confirmacion-botones">
            <Button
              className="destinos-boton-secundario"
              onClick={() => setDestinoEliminar(null)}
              disabled={eliminando}
            >
              Volver
            </Button>
            <Button
              className="destinos-boton-eliminar-confirmar"
              onClick={confirmarEliminar}
              disabled={eliminando}
            >
              {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </main>
  );
}
