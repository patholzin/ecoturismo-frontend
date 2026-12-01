import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../context/UserProvider";
import { api, money, todayLocal } from "../helpers/api";
import {
  Loading,
  ErrorMessage,
  Empty,
  Icon,
  ServiceCard,
  PageHeader,
  Pagination,
  useResource,
} from "../components/UI";
export function Catalog() {
  const [category, setCategory] = useState(""),
    [search, setSearch] = useState(""),
    [query, setQuery] = useState(""),
    [page, setPage] = useState(1);
  const categories = useResource("/categorias"),
    services = useResource(
      `/servicios?${new URLSearchParams({ buscar: query, ...(category ? { categoria_id: category } : {}), page })}`,
    );
  return (
    <main className="container section">
      <PageHeader
        eyebrow="ENCUENTRA TU PROPIO CAMINO"
        title="Experiencias para reconectar."
      />
      <p className="lead">Elige tu ritmo. El resto lo pone la naturaleza.</p>
      <div className="catalog-tools">
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search);
            setPage(1);
          }}
        >
          <label className="sr-only" htmlFor="buscar">
            Buscar experiencias
          </label>
          <input
            id="buscar"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="¿Qué te gustaría vivir?"
            maxLength={100}
          />
          <button className="button" type="submit">
            Buscar
          </button>
        </form>
        <div className="filter-chips" aria-label="Filtrar por categoría">
          <button
            className={!category ? "active" : ""}
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
          >
            Todas
          </button>
          {categories.data?.map((c) => (
            <button
              key={c.id}
              className={category === String(c.id) ? "active" : ""}
              onClick={() => {
                setCategory(String(c.id));
                setPage(1);
              }}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      </div>
      <ErrorMessage error={categories.error} />
      {services.loading ? (
        <Loading />
      ) : services.error ? (
        <ErrorMessage error={services.error} />
      ) : services.data?.data.length ? (
        <>
          <p className="result-count">
            {services.data.total} experiencias por descubrir
          </p>
          <div className="card-grid">
            {services.data.data.map((s) => (
              <ServiceCard service={s} key={s.id} />
            ))}
          </div>
          <Pagination data={services.data} page={page} setPage={setPage} />
        </>
      ) : (
        <Empty>No encontramos experiencias con esos filtros.</Empty>
      )}
    </main>
  );
}
function Discussions({ id }) {
  const { user } = useUser();
  const [page, setPage] = useState(1),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState(null);
  const comments = useResource(`/comentarios?servicio_id=${id}&page=${page}`),
    reviews = useResource(`/resenas?servicio_id=${id}`);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    try {
      await api(editing ? `/comentarios/${editing.id}` : "/comentarios", {
        method: editing ? "PATCH" : "POST",
        body: {
          contenido: new FormData(form).get("contenido"),
          servicio_id: Number(id),
        },
      });
      form.reset();
      setEditing(null);
      comments.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove(comment) {
    if (!window.confirm("¿Eliminar este comentario?")) return;
    try {
      await api(`/comentarios/${comment.id}`, { method: "DELETE" });
      comments.reload();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <section className="discussions">
      <h2>Lo que se comparte en el camino.</h2>
      <h3>Reseñas de visitas completadas</h3>
      <ErrorMessage error={reviews.error} />
      {reviews.loading ? (
        <Loading />
      ) : reviews.data?.data.length ? (
        reviews.data.data.map((r) => (
          <article className="comment" key={r.id}>
            <strong>{r.usuario?.name}</strong>
            <span className="stars">
              {"★".repeat(r.calificacion)}
              {"☆".repeat(5 - r.calificacion)}
            </span>
            <p>{r.comentario}</p>
          </article>
        ))
      ) : (
        <p className="muted">
          Este lugar todavía espera sus primeras historias.
        </p>
      )}
      <h3>Preguntas y comentarios</h3>
      <ErrorMessage error={comments.error} />
      {comments.loading ? (
        <Loading />
      ) : (
        comments.data?.data.map((c) => (
          <article key={c.id} className="comment">
            <strong>{c.usuario?.name}</strong>
            <p>{c.contenido}</p>
            {user && (user.id === c.usuario_id || user.role === "admin") && (
              <div className="inline-actions">
                <button className="text-link" onClick={() => setEditing(c)}>
                  Editar
                </button>
                <button
                  className="text-link danger-text"
                  onClick={() => remove(c)}
                >
                  Eliminar
                </button>
              </div>
            )}
          </article>
        ))
      )}
      <Pagination data={comments.data} page={page} setPage={setPage} />
      {user ? (
        <form
          className="form-stack"
          onSubmit={submit}
          key={editing?.id || "new"}
        >
          <label>
            {editing
              ? "Editar comentario"
              : "Comparte una pregunta o un comentario"}
            <textarea
              name="contenido"
              required
              maxLength={2000}
              rows={3}
              defaultValue={editing?.contenido || ""}
            />
          </label>
          <ErrorMessage error={error} />
          <div className="inline-actions">
            <button className="button" disabled={busy}>
              {busy
                ? "Guardando…"
                : editing
                  ? "Guardar cambios"
                  : "Publicar comentario"}
            </button>
            {editing && (
              <button
                type="button"
                className="button secondary"
                onClick={() => setEditing(null)}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      ) : (
        <Link
          className="text-link"
          to="/auth"
          state={{ from: `/servicios/${id}` }}
        >
          Inicia sesión para comentar <Icon name="arrow" />
        </Link>
      )}
    </section>
  );
}
export function ServiceDetail() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { user } = useUser();
  const service = useResource(`/servicios/${id}`);
  const [people, setPeople] = useState(1),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function reserve(e) {
    e.preventDefault();
    if (!user) {
      navigate("/auth", { state: { from: `/servicios/${id}` } });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      await api("/reservaciones", {
        method: "POST",
        body: {
          ...body,
          servicio_id: Number(id),
          numero_personas: Number(body.numero_personas),
        },
      });
      navigate("/mis-reservaciones", {
        state: {
          success:
            "Tu lugar está apartado. Consulta la referencia y espera la validación de tu pago por el centro.",
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function favorite() {
    if (!user) {
      navigate("/auth", { state: { from: `/servicios/${id}` } });
      return;
    }
    try {
      await api("/favoritos", {
        method: "POST",
        body: { servicio_id: Number(id) },
      });
      setMessage("Experiencia guardada en tus favoritos.");
    } catch (e) {
      setError(e.message);
    }
  }
  if (service.loading) return <Loading />;
  if (service.error)
    return (
      <main className="container section">
        <ErrorMessage error={service.error} />
        <Link to="/servicios">Volver a experiencias</Link>
      </main>
    );
  const s = service.data;
  return (
    <main className="container section detail">
      <Link to="/servicios" className="back-link">
        ← Todas las experiencias
      </Link>
      <span className="eyebrow">{s.categoria?.nombre}</span>
      <h1>{s.titulo}</h1>
      <p className="lead">{s.descripcion}</p>
      <img
        className="detail-hero"
        src={s.imagen || "/bosque.svg"}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "/bosque.svg";
        }}
        alt={s.titulo}
      />
      <div className="detail-grid">
        <div>
          <div className="detail-facts">
            <span>
              <Icon name="clock" /> {s.duracion}
            </span>
            <span>
              <Icon name="people" /> Hasta {s.cupo} personas por día
            </span>
          </div>
          <h2>Una pausa que se vive.</h2>
          <p className="preserve-lines">{s.detalles}</p>
          <h3>Tu experiencia incluye</h3>
          <ul className="included">
            {(s.incluye || []).map((item) => (
              <li key={item}>
                <Icon name="check" />
                {item}
              </li>
            ))}
          </ul>
          <div className="notice">
            Ven con calzado cómodo, agua y protección para el clima. Consulta al
            centro las condiciones del recorrido antes de tu visita.
          </div>
          <button className="button secondary" onClick={favorite}>
            <Icon name="heart" /> Guardar experiencia
          </button>
          {message && (
            <p role="status" className="notice success">
              {message}
            </p>
          )}
        </div>
        <aside className="booking-panel">
          <span className="eyebrow">TU PRÓXIMA ESCAPADA</span>
          <p className="booking-price">
            {money(s.precio)} <small>MXN / persona</small>
          </p>
          <form className="form-stack" onSubmit={reserve}>
            <label>
              Fecha de visita
              <input
                type="date"
                name="fecha_reservacion"
                min={todayLocal()}
                required
              />
            </label>
            <label>
              ¿Cuántas personas vienen?
              <input
                type="number"
                name="numero_personas"
                min="1"
                max={s.cupo}
                required
                value={people}
                onChange={(e) => setPeople(e.target.value)}
              />
            </label>
            <label>
              Forma de pago
              <select name="metodo_pago">
                <option value="efectivo">Efectivo en el centro</option>
                <option value="transferencia">
                  Transferencia por coordinar
                </option>
              </select>
            </label>
            <div className="booking-total">
              <span>Total estimado</span>
              <strong>{money(s.precio * Number(people))}</strong>
            </div>
            <ErrorMessage error={error} />
            <button className="button" disabled={busy || !s.disponible}>
              {!s.disponible
                ? "No disponible"
                : busy
                  ? "Reservando…"
                  : user
                    ? "Apartar mi lugar"
                    : "Inicia sesión para reservar"}
              <Icon name="arrow" />
            </button>
            <small>
              El cupo se valida al reservar. La reserva queda pendiente hasta
              que el centro registre el pago.
            </small>
          </form>
        </aside>
      </div>
      <Discussions id={id} />
    </main>
  );
}
