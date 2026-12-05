
import { Spinner } from 'react-bootstrap';

function Cargando({ mensaje = 'Cargando información...' }) {
  return (
    <div className="estado-cargando" role="status">
      <Spinner animation="border" variant="success" />
      <p>{mensaje}</p>
    </div>
  );
}

export default Cargando;
