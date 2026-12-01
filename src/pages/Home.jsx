import { Link } from "react-router-dom";
import Contact from "../components/Contact";
import {
  Icon,
  ServiceCard,
  Loading,
  ErrorMessage,
  useResource,
} from "../components/UI";
export default function Home() {
  const { data, error, loading } = useResource("/servicios?destacados=1");

  return (
    <main>
      <section className="hero">
        <img
          className="hero-image"
          src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2200&q=90"
          alt="La luz del sol atraviesa un bosque de árboles altos"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/bosque.svg";
          }}
        />
        <div className="hero-shade" />
        <div className="container hero-content">
          <span className="eyebrow light">
            <span className="tiny-line" /> NATURALEZA QUE SE SIENTE
          </span>
          <h1>
            Desconecta.
            <br />
            Respira.
            <br />
            <em>Vuelve a lo natural.</em>
          </h1>
          <p>
            Deja que el bosque marque el ritmo. Encuentra
            <br className="desktop-break" /> tu próxima aventura, a tu manera.
          </p>
          <Link to="/servicios" className="button cream">
            Explorar experiencias <Icon name="arrow" />
          </Link>
          <div className="hero-caption">
            <span>01 /</span> EL MEJOR PLAN ES SALIR.
          </div>
        </div>
        <div className="hero-vertical">MENOS RUIDO. MÁS VIDA.</div>
        <div className="hero-note">
          <Icon name="leaf" />
          <span>
            Un lugar para reconectar
            <br />
            <strong>con lo que importa.</strong>
          </span>
        </div>
      </section>
      <section className="intro-strip">
        <div className="container strip-inner">
          <span>
            <Icon name="tree" /> Caminos entre el bosque
          </span>
          <span>
            <Icon name="sun" /> Aventuras a tu ritmo
          </span>
          <span>
            <Icon name="people" /> Momentos para compartir
          </span>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">SAL DE LA RUTINA</span>
            <h2>
              Elige cómo quieres
              <br />
              <em>vivir la naturaleza.</em>
            </h2>
          </div>
          <div>
            <p>
              Una caminata, una noche bajo las estrellas
              <br />o simplemente el tiempo para detenerte.
            </p>
            <Link className="text-link" to="/servicios">
              Ver todas las experiencias <Icon name="arrow" />
            </Link>
          </div>
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage error={error} />
        ) : data?.data.length ? (
          <div className="card-grid">
            {data.data.slice(0, 3).map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        ) : (
          <p>Pronto encontrarás nuevas experiencias. Vuelve a visitarnos.</p>
        )}
      </section>
      <section className="philosophy">
        <div className="container philosophy-grid">
          <div className="philosophy-image">
            <img
              src="https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=85"
              alt="Un sendero rodeado de vegetación en el bosque"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/bosque.svg";
              }}
            />
            <span>CAMINA. OBSERVA. CONECTA.</span>
          </div>
          <div className="philosophy-copy">
            <span className="eyebrow">NUESTRA FORMA DE VIAJAR</span>
            <h2>
              Hay lugares que visitas.
              <br />
              <em>
                Y lugares que te
                <br />
                hacen volver a ti.
              </em>
            </h2>
            <p>
              Creemos en las experiencias que se viven sin prisa. En el aire
              fresco, las conversaciones alrededor del fuego y los caminos que
              se descubren paso a paso.
            </p>
            <p>
              Cada visita empieza con un pequeño compromiso: disfrutar la
              naturaleza y ayudar a cuidarla.
            </p>
            <div className="values">
              <span>
                <Icon name="leaf" /> Respeta el entorno
              </span>
              <span>
                <Icon name="tree" /> Sigue los senderos
              </span>
              <span>
                <Icon name="heart" /> Deja una buena huella
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="container section steps-section">
        <div>
          <span className="eyebrow">TU ESCAPADA, MÁS CERCA</span>
          <h2>
            Del primer clic
            <br />
            <em>al primer respiro.</em>
          </h2>
          <Link to="/servicios" className="button">
            Encuentra tu experiencia <Icon name="arrow" />
          </Link>
        </div>
        <div className="steps">
          {[
            [
              "01",
              "Encuentra tu plan",
              "Explora las experiencias y elige la que va contigo.",
            ],
            [
              "02",
              "Aparta tu lugar",
              "Elige tu fecha y cuéntanos cuántas personas vienen.",
            ],
            [
              "03",
              "Prepárate para salir",
              "Consulta el estado y los avisos en tu cuenta.",
            ],
          ].map(([n, t, d]) => (
            <div className="step" key={n}>
              <span>{n}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <Contact />
      <section className="closing">
        <div className="container">
          <Icon name="tree" size={42} />
          <span className="eyebrow light">HAZ ESPACIO PARA LO SIMPLE</span>
          <h2>
            Tu siguiente historia
            <br />
            <em>empieza afuera.</em>
          </h2>
          <Link to="/servicios" className="button cream">
            Quiero explorar <Icon name="arrow" />
          </Link>
        </div>
      </section>
    </main>
  );
}
