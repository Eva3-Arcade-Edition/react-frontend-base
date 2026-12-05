
function EncabezadoPagina({ etiqueta, titulo, descripcion }) {
  return (
    <div className="encabezado-pagina">
      <span className="encabezado-etiqueta">{etiqueta}</span>
      <h1>{titulo}</h1>
      <p>{descripcion}</p>
    </div>
  );
}

export default EncabezadoPagina;
