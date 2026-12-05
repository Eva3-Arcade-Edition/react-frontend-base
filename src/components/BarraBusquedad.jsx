
import { Form, InputGroup } from 'react-bootstrap';

function BarraBusqueda({
  valor,
  onChange,
  placeholder = 'Buscar registros...',
}) {
  return (
    <InputGroup className="barra-busqueda">
      <InputGroup.Text>
        <span aria-hidden="true">⌕</span>
      </InputGroup.Text>

      <Form.Control
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </InputGroup>
  );
}

export default BarraBusqueda;
