
import { Modal, Button } from 'react-bootstrap';

function ConfirmarAccion({
  mostrar,
  titulo = '¿Estás seguro?',
  mensaje = 'Esta acción no se puede deshacer.',
  onCancelar,
  onConfirmar,
}) {
  return (
    <Modal show={mostrar} onHide={onCancelar} centered>
      <Modal.Header closeButton>
        <Modal.Title>{titulo}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {mensaje}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onCancelar}>
          Cancelar
        </Button>

        <Button variant="danger" onClick={onConfirmar}>
          Confirmar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ConfirmarAccion;
