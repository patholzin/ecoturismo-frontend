import { useEffect, useState } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../context/UserProvider";
import { api, money } from "../helpers/api";
export function Icon({ name, size = 20, ...props }) {
  const paths = {
    tree: (
      <>
        <path d="m12 3 7 13H5L12 3Z" />
        <path d="M12 16v5M8 11h8" />
      </>
    ),
    arrow: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 3C8 2 2 8 5 15s16 7 15-12ZM4 21 15 10" />
      </>
    ),
    star: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
    check: <path d="m5 12 4 4L20 5" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.leaf}
    </svg>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <span className="spinner" />
      Cargando tu próxima experiencia…
    </div>
  );
}
export function ErrorMessage({ error }) {
  return error ? (
    <p className="notice error" role="alert">
      {error.message || error}
    </p>
  ) : null;
}
export function Empty({ children }) {
  return (
    <div className="empty">
      <Icon name="leaf" size={36} />
      <p>{children}</p>
      <Link to="/servicios" className="text-link">
        Explorar experiencias <Icon name="arrow" />
      </Link>
    </div>
  );
}
export function useResource(path) {
  const [data, setData] = useState(null),
    [error, setError] = useState(null),
    [loading, setLoading] = useState(true),
    [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api(path)
      .then((value) => {
        if (active) setData(value);
      })
      .catch((e) => {
        if (active) setError(e);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path, version]);
  return { data, error, loading, reload: () => setVersion((v) => v + 1) };
}
export function ProtectedRoute({ admin = false }) {
  const { user, loading, authError, restore } = useUser();
  const location = useLocation();
  if (loading) return <Loading />;
  if (authError)
    return (
      <main className="container section">
        <ErrorMessage error={authError} />
        <button onClick={restore}>Reintentar conexión</button>
      </main>
    );
  if (!user)
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return <Outlet />;
}
export function PageHeader({ eyebrow, title, children }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  );
}
export function Pagination({ data, page, setPage }) {
  return data?.last_page > 1 ? (
    <div className="pagination">
      <button
        className="button secondary"
        disabled={page <= 1}
        onClick={() => setPage(page - 1)}
      >
        Anterior
      </button>
      <span>
        Página {page} de {data.last_page}
      </span>
      <button
        className="button secondary"
        disabled={page >= data.last_page}
        onClick={() => setPage(page + 1)}
      >
        Siguiente
      </button>
    </div>
  ) : null;
}
export function Status({ value }) {
  return <span className={`status ${value}`}>{value}</span>;
}
export function ServiceCard({ service, onFavorite, saved }) {
  return (
    <article className="service-card">
      <div className="card-image">
        <Link to={`/servicios/${service.id}`}>
          <img
            src={service.imagen || "/bosque.svg"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/bosque.svg";
            }}
            alt={service.titulo}
            loading="lazy"
          />
        </Link>
        <span className="image-label">{service.categoria?.nombre}</span>
        {onFavorite && (
          <button
            className={`favorite ${saved ? "saved" : ""}`}
            aria-label={
              saved
                ? `Quitar ${service.titulo} de favoritos`
                : `Guardar ${service.titulo}`
            }
            onClick={() => onFavorite(service.id)}
          >
            <Icon name="heart" />
          </button>
        )}
      </div>
      <div className="card-copy">
        <div className="card-meta">
          <span>
            <Icon name="clock" size={15} />
            {service.duracion}
          </span>
          <span>
            {service.resenas_count > 0 ? (
              <>
                <Icon name="star" size={14} />
                {Number(service.resenas_avg_calificacion).toFixed(1)}
              </>
            ) : (
              "Por descubrir"
            )}
          </span>
        </div>
        <h3>
          <Link to={`/servicios/${service.id}`}>{service.titulo}</Link>
        </h3>
        <p>{service.descripcion}</p>
        <div className="card-bottom">
          <div>
            <strong>{money(service.precio)}</strong>
            <small> / persona</small>
          </div>
          <Link
            to={`/servicios/${service.id}`}
            className="round-link"
            aria-label={`Ver ${service.titulo}`}
          >
            <Icon name="arrow" />
          </Link>
        </div>
        {!service.disponible && (
          <span className="status cancelado">No disponible</span>
        )}
      </div>
    </article>
  );
}
