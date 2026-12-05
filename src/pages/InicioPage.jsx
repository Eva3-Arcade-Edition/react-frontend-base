import TarjetaModulo from '../components/TarjetaModulo';
import './InicioPage.css';
import { Card, Col, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const modulos = [
  {
    numero: '01',
    titulo: 'Destinos',
    descripcion: 'Administra los lugares y rincones que forman parte de nuestras rutas.',
    ruta: '/destinos',
    etiqueta: 'EXPLORACIÓN',
    clase: 'destinos',
    icono: 'brujula',
  },
  {
    numero: '02',
    titulo: 'Clientes',
    descripcion: 'Mantén organizada la información de cada viajero y pasajero.',
    ruta: '/clientes',
    etiqueta: 'VIAJEROS',
    clase: 'clientes',
    icono: 'persona',
  },
  {
    numero: '03',
    titulo: 'Paquetes turísticos',
    descripcion: 'Organiza experiencias y conecta cada paquete con sus destinos.',
    ruta: '/paquetes',
    etiqueta: 'EXPERIENCIAS',
    clase: 'paquetes',
    icono: 'mochila',
  },
  {
    numero: '04',
    titulo: 'Reservas',
    descripcion: 'Consulta las reservas y lleva el control de los cupos disponibles.',
    ruta: '/reservas',
    etiqueta: 'OPERACIONES',
    clase: 'reservas',
    icono: 'calendario',
  },
];

function IconoNaturaleza({ tipo }) {
  const dibujos = {
    brujula: (
      <>
        <circle cx="24" cy="24" r="17" />
        <path d="m30 17-4 10-10 4 4-10 10-4Z" />
        <path d="M24 7v3M41 24h-3M24 41v-3M7 24h3" />
      </>
    ),
    persona: (
      <>
        <circle cx="24" cy="15" r="7" />
        <path d="M10 40c1-8 6-12 14-12s13 4 14 12" />
        <path d="M7 43h34" />
      </>
    ),
    mochila: (
      <>
        <path d="M16 14a8 8 0 0 1 16 0" />
        <rect x="11" y="14" width="26" height="29" rx="7" />
        <path d="M11 25h26M18 25v-4h12v4M17 34h14" />
      </>
    ),
    calendario: (
      <>
        <rect x="9" y="12" width="30" height="30" rx="4" />
        <path d="M16 8v8M32 8v8M9 21h30M17 28h4M27 28h4M17 35h4" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dibujos[tipo]}
    </svg>
  );
}

function FlechaAcceso() {
  return (
    <span className="modulo-flecha" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M6 18 18 6M7 6h11v11" />
      </svg>
    </span>
  );
}

function Montanas() {
  return (
    <div className="hero-paisaje" aria-hidden="true">
      {/* Cielo */}
      <div className="hero-cielo" />

      {/* Sol */}
      <div className="hero-sol" />

      {/* Montañas lejanas */}
      <svg
        className="hero-capa hero-montanas-lejanas"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 560 180 370 300 470 480 180 650 465 850 245 1040 480 1210 300 1440 550V800H0Z"
          fill="#7f9c98"
          fillOpacity="0.6"
        />
      </svg>

      {/* Montañas medias */}
      <svg
        className="hero-capa hero-montanas-medias"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 600 190 455 340 550 530 350 700 570 900 370 1080 565 1260 405 1440 590V800H0Z"
          fill="#4f7470"
        />
      </svg>

      {/* Montañas cercanas */}
      <svg
        className="hero-capa hero-montanas-cercanas"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 650 170 535 330 625 510 450 700 640 870 480 1050 640 1230 500 1440 650V800H0Z"
          fill="#2f5552"
        />
      </svg>

      {/* Colina frontal */}
      <svg
        className="hero-capa hero-colina"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 700Q250 620 480 690T920 675T1440 680V800H0Z"
          fill="#24443f"
        />
      </svg>

      {/* Niebla */}
      <div className="hero-niebla hero-niebla-uno" />
      <div className="hero-niebla hero-niebla-dos" />

      {/* Lago */}
      <svg
        className="hero-capa hero-lago"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 710Q360 680 720 710T1440 700V800H0Z"
          fill="#315c5b"
        />
        <path
          d="M180 745Q400 725 620 745M820 765Q1050 740 1280 760"
          fill="none"
          stroke="#b9d0c5"
          strokeOpacity="0.3"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Pinos dentro del hero */}
      <svg
        className="hero-pinos hero-pinos-lejanos"
        viewBox="0 0 1440 180"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 180V90L25 45 50 90H37L65 140H50L70 180ZM120 180V75L150 25 180 75H164L195 130H176L200 180ZM330 180V90L355 45 380 90H365L390 135H372L395 180ZM620 180V70L650 15 680 70H662L695 130H675L700 180ZM900 180V85L925 40 950 85H935L965 135H945L970 180ZM1190 180V75L1220 20 1250 75H1232L1265 130H1245L1270 180Z"
          fill="#193b35"
          fillOpacity="0.75"
        />
      </svg>

      <svg
        className="hero-pinos hero-pinos-cercanos"
        viewBox="0 0 1440 180"
        preserveAspectRatio="xMidYMax slice"
      >
        <path
          d="M0 180V80L35 15 70 80H50L90 140H65L90 180ZM180 180V100L210 45 240 100H222L255 150H235L250 180ZM450 180V75L485 10 520 75H500L540 140H515L540 180ZM790 180V100L820 45 850 100H832L865 150H845L860 180ZM1080 180V75L1115 10 1150 75H1130L1170 140H1145L1170 180ZM1320 180V90L1350 35 1380 90H1362L1395 145H1375L1390 180Z"
          fill="#183832"
        />
      </svg>
    </div>
  );
}

export default function InicioPage() {
  return (
    <main className="inicio-premium">
      <section className="hero-premium">
        <Montanas />

        <div className="hero-contenido">
          <span className="hero-sello">
            <span className="sello-punto" />
            NÓMADA AUSTRAL · CHILE
          </span>

          <h1 className="hero-titulo">
            <span>La aventura comienza</span>
            <em>mucho antes del viaje.</em>
          </h1>

          <p className="hero-descripcion">
            Un espacio para organizar experiencias, conectar destinos
            y hacer que cada viaje por el sur sea inolvidable.
          </p>

          <a className="hero-boton" href="#modulos">
            Explorar módulos
            <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className="hero-coordenadas">
          <span>45° 34' S</span>
          <span>·</span>
          <span>PATAGONIA</span>
        </div>

        <div className="hero-indicador">
          <span />
          DESLIZA PARA EXPLORAR
        </div>
      </section>

      <section className="modulos-premium" id="modulos">
        <div className="modulos-cabecera">
          <div>
            <span className="modulos-eyebrow">TU ESPACIO DE TRABAJO</span>
            <h2>Todo comienza aquí.</h2>
            <p>Elige un área para gestionar las operaciones de Nómada Austral.</p>
          </div>

          <span className="modulos-total">04 ÁREAS</span>
        </div>

        
<Row className="g-4">
  {modulos.map((modulo) => (
    <Col xs={12} sm={6} xl={3} key={modulo.ruta}>
      <TarjetaModulo
        numero={modulo.numero}
        titulo={modulo.titulo}
        descripcion={modulo.descripcion}
        ruta={modulo.ruta}
        etiqueta={modulo.etiqueta}
        clase={modulo.clase}
      >
        <IconoNaturaleza tipo={modulo.icono} />
      </TarjetaModulo>
    </Col>
  ))}
</Row>

      </section>

      <section className="estadisticas-na" aria-label="Resumen de la plataforma">
        <div className="estadistica-na">
          <strong>04</strong>
          <span>ÁREAS DE GESTIÓN</span>
        </div>

        <div className="estadistica-na">
          <strong>01</strong>
          <span>ESPACIO CENTRALIZADO</span>
        </div>

        <div className="estadistica-na">
          <strong>360°</strong>
          <span>VISIÓN OPERATIVA</span>
        </div>
      </section>

      <footer className="footer-premium">
        <svg
          className="footer-paisaje"
          viewBox="0 0 1440 190"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 140 180 45 290 112 470 20 650 130 820 52 1010 135 1190 42 1440 145V190H0Z"
            fill="#315b53"
          />
          <path
            d="M0 135 190 90 340 145 510 78 700 150 890 90 1080 145 1270 75 1440 130V190H0Z"
            fill="#234b43"
          />
        </svg>

        <div className="footer-contenido">
          <div className="footer-marca">NÓMADA AUSTRAL</div>
          <p>Conectando personas con los paisajes del sur de Chile.</p>
          <span>PLATAFORMA DE GESTIÓN TURÍSTICA</span>
        </div>
      </footer>
    </main>
  );
}
