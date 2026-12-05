
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const enlaces = [
  { texto: 'Destinos', ruta: '/destinos' },
  { texto: 'Clientes', ruta: '/clientes' },
  { texto: 'Paquetes', ruta: '/paquetes' },
  { texto: 'Reservas', ruta: '/reservas' },
];

function IsotipoMontana() {
  return (
    <svg viewBox="0 0 42 42" fill="none" aria-hidden="true">
      <path
        d="M4 31 15.5 12 22 22 27 16 38 31H4Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m12.5 17 3-5 3.2 5M24.5 19l2.5-3 3.1 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7 35h28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function NavbarApp({ titulo = 'Nómada Austral' }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [conScroll, setConScroll] = useState(false);

  useEffect(() => {
    const revisarScroll = () => setConScroll(window.scrollY > 24);

    revisarScroll();
    window.addEventListener('scroll', revisarScroll, { passive: true });

    return () => window.removeEventListener('scroll', revisarScroll);
  }, []);

  useEffect(() => {
    const cerrarConEscape = (evento) => {
      if (evento.key === 'Escape') setMenuAbierto(false);
    };

    window.addEventListener('keydown', cerrarConEscape);
    return () => window.removeEventListener('keydown', cerrarConEscape);
  }, []);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <header className={`navbar-na ${conScroll ? 'navbar-na-scroll' : ''}`}>
      <nav className="navbar-na-contenido" aria-label="Navegación principal">
        <Link to="/" className="navbar-na-marca" onClick={cerrarMenu}>
          <span className="navbar-na-isotipo">
            <IsotipoMontana />
          </span>
          <span>{titulo}</span>
        </Link>

        <button
          type="button"
          className={`navbar-na-toggle ${menuAbierto ? 'activo' : ''}`}
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          aria-controls="menu-principal-na"
          onClick={() => setMenuAbierto((actual) => !actual)}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          id="menu-principal-na"
          className={`navbar-na-menu ${menuAbierto ? 'navbar-na-menu-abierto' : ''}`}
        >
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              onClick={cerrarMenu}
              className={({ isActive }) =>
                `navbar-na-enlace ${isActive ? 'navbar-na-enlace-activo' : ''}`
              }
            >
              {enlace.texto}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
