
function EstadoVacio({
  icono = '📂',
  titulo = 'No hay registros todavía',
  descripcion = 'Cuando agregues información, aparecerá aquí.',
}) {
  return (
    <div className="estado-vacio">
      <div className="estado-vacio-icono">{icono}</div>
      <h3>{titulo}</h3>
      <p>{descripcion}</p>
    </div>
  );
}

export default EstadoVacio;
