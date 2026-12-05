
import { Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function TarjetaModulo({
  numero,
  titulo,
  descripcion,
  ruta,
  etiqueta,
  clase,
  children,
}) {
  return (
    <Link to={ruta} className={`modulo-premium modulo-${clase}`}>
      <Card className="modulo-premium-card">
        <Card.Body>
          <div className="modulo-superior">
            <span className="modulo-numero">{numero}</span>
            <span className="modulo-icono">{children}</span>
          </div>

          <div className="modulo-textos">
            <span className="modulo-etiqueta">{etiqueta}</span>
            <h3>{titulo}</h3>
            <p>{descripcion}</p>
          </div>

          <div className="modulo-pie">
            <span>Acceder al módulo</span>
            <span className="modulo-flecha" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M6 18 18 6M7 6h11v11" />
              </svg>
            </span>
          </div>
        </Card.Body>
      </Card>
    </Link>
  );
}

export default TarjetaModulo;
