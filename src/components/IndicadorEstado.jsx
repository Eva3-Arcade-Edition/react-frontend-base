
function IndicadorEstado({ estado }) {
  const estados = {
    confirmado: 'estado-confirmado',
    activa: 'estado-confirmado',
    activo: 'estado-confirmado',
    pendiente: 'estado-pendiente',
    cancelada: 'estado-cancelado',
    cancelado: 'estado-cancelado',
    inactivo: 'estado-cancelado',
  };

  const clase = estados[estado?.toLowerCase()] || 'estado-predeterminado';

  return (
    <span className={`indicador-estado ${clase}`}>
      {estado}
    </span>
  );
}

export default IndicadorEstado;
