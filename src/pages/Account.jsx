import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useUser } from "../context/UserProvider";
import { api, money, dateLabel } from "../helpers/api";
import {
  Loading,
  ErrorMessage,
  Empty,
  ServiceCard,
  PageHeader,
  Pagination,
  Status,
  useResource,
} from "../components/UI";
export function Favorites() {
  const { data, error, loading, reload } = useResource("/favoritos");
  const [actionError, setActionError] = useState("");
  async function remove(id) {
    try {
      const f = data.find((item) => item.servicio_id === id);
      await api(`/favoritos/${f.id}`, { method: "DELETE" });
      reload();
    } catch (e) {
      setActionError(e.message);
    }
  }
  return (
    <main className="container section">
      <PageHeader eyebrow="PLANES PARA DESPUÉS" title="Mis favoritos." />
      <ErrorMessage error={error || actionError} />
      {loading ? (
        <Loading />
      ) : data?.length ? (
        <div className="card-grid">
          {data.map((f) => (
            <ServiceCard
              service={f.servicio}
              key={f.id}
              saved
              onFavorite={remove}
            />
          ))}
        </div>
      ) : (
        !error && <Empty>Guarda las experiencias que te gustaría vivir.</Empty>
      )}
    </main>
  );
}
function ReviewForm({ booking, onDone }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = Object.fromEntries(new FormData(e.currentTarget));
      await api("/resenas", {
        method: "POST",
        body: {
          ...d,
          calificacion: Number(d.calificacion),
          reservacion_id: booking.id,
        },
      });
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-stack review-form" onSubmit={submit}>
      <h4>¿Cómo viviste la experiencia?</h4>
      <label>
        Calificación
        <select name="calificacion" defaultValue="5">
          {[5, 4, 3, 2, 1].map((n) => (
            <option value={n} key={n}>
              {n} {n === 1 ? "estrella" : "estrellas"}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tu opinión
        <textarea name="comentario" maxLength={2000} rows={3} />
      </label>
      <ErrorMessage error={error} />
      <button disabled={busy} className="button small">
        {busy ? "Publicando…" : "Publicar reseña"}
      </button>
    </form>
  );
}
export function Reservations() {
  const [page, setPage] = useState(1),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(null),
    [message, setMessage] = useState("");
  const location = useLocation();
  const resource = useResource(`/reservaciones?page=${page}`);
  async function cancel(b) {
    const reason = window.prompt("Cuéntanos el motivo de la cancelación:");
    if (!reason?.trim()) return;
    setBusy(b.id);
    setError("");
    try {
      await api(`/reservaciones/${b.id}/cancelar`, {
        method: "PATCH",
        body: { motivo_cancelacion: reason },
      });
      resource.reload();
      setMessage("Tu reservación fue cancelada.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }
  return (
    <main className="container section">
      <PageHeader eyebrow="NOS VEMOS EN EL CAMINO" title="Mis reservaciones.">
        <Link to="/notificaciones" className="button secondary">
          Mis notificaciones
        </Link>
      </PageHeader>
      {(message || location.state?.success) && (
        <p className="notice success" role="status">
          {message || location.state.success}
        </p>
      )}
      <ErrorMessage error={resource.error || error} />
      {resource.loading ? (
        <Loading />
      ) : resource.data?.data.length ? (
        <div className="reservation-list">
          {resource.data.data.map((b) => (
            <article className="reservation" key={b.id}>
              <div className="reservation-head">
                <div>
                  <span className="eyebrow">RESERVACIÓN #{b.id}</span>
                  <h3>
                    <Link to={`/servicios/${b.servicio_id}`}>
                      {b.servicio?.titulo}
                    </Link>
                  </h3>
                </div>
                <Status value={b.estado} />
              </div>
              <div className="reservation-info">
                <span>
                  Visita<strong>{dateLabel(b.fecha_reservacion)}</strong>
                </span>
                <span>
                  Visitantes<strong>{b.numero_personas} personas</strong>
                </span>
                <span>
                  Total<strong>{money(b.precio_pagado)}</strong>
                </span>
                <span>
                  Forma de pago<strong>{b.metodo_pago}</strong>
                </span>
              </div>
              <p className="reference">
                Referencia: <strong>{b.referencia_pago}</strong>
              </p>
              {b.estado === "pendiente" && (
                <>
                  <p className="muted">
                    Coordina el pago con el centro y conserva esta referencia.
                    El administrador validará el pago y confirmará tu visita.
                  </p>
                  <button
                    className="button secondary small"
                    disabled={busy === b.id}
                    onClick={() => cancel(b)}
                  >
                    Cancelar reservación
                  </button>
                </>
              )}
              {b.estado === "completado" && !b.resena && (
                <ReviewForm
                  booking={b}
                  onDone={() => {
                    setMessage("Gracias por compartir tu experiencia.");
                    resource.reload();
                  }}
                />
              )}{" "}
              {b.resena && (
                <p className="notice success">
                  Ya compartiste tu reseña de esta visita.
                </p>
              )}
              {b.motivo_cancelacion && <p>Motivo: {b.motivo_cancelacion}</p>}
              {b.referencia_reembolso && (
                <p>Referencia de reembolso: {b.referencia_reembolso}</p>
              )}
            </article>
          ))}
        </div>
      ) : (
        !resource.error && (
          <Empty>Tu próxima aventura aún está por reservar.</Empty>
        )
      )}
      <Pagination data={resource.data} page={page} setPage={setPage} />
    </main>
  );
}
export function Profile() {
  const { user, setUser } = useUser();
  const [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form));
    if (!d.password) {
      delete d.password;
      delete d.password_confirmation;
      delete d.current_password;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setUser(await api("/me", { method: "PATCH", body: d }));
      setMessage("Tus datos se actualizaron correctamente.");
      form
        .querySelectorAll("input[type=password]")
        .forEach((input) => (input.value = ""));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container section">
      <PageHeader eyebrow="TU ESPACIO EN RAÍZ" title="Mi cuenta.">
        <Link to="/notificaciones" className="button secondary">
          Notificaciones
        </Link>
      </PageHeader>
      <form onSubmit={submit} className="panel form-stack profile-form">
        <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
        <label>
          Nombre
          <input
            name="name"
            required
            maxLength={100}
            defaultValue={user.name}
            autoComplete="name"
          />
        </label>
        <label>
          Correo electrónico
          <input
            type="email"
            name="email"
            required
            defaultValue={user.email}
            autoComplete="email"
          />
        </label>
        <h3>Cambiar contraseña</h3>
        <p className="muted">Completa estos campos solo si deseas cambiarla.</p>
        <label>
          Contraseña actual
          <input
            type="password"
            name="current_password"
            autoComplete="current-password"
          />
        </label>
        <label>
          Nueva contraseña
          <input
            type="password"
            name="password"
            minLength={8}
            maxLength={100}
            autoComplete="new-password"
          />
        </label>
        <label>
          Confirmar nueva contraseña
          <input
            type="password"
            name="password_confirmation"
            minLength={8}
            autoComplete="new-password"
          />
        </label>
        <ErrorMessage error={error} />
        {message && (
          <p className="notice success" role="status">
            {message}
          </p>
        )}
        <button className="button" disabled={busy}>
          {busy ? "Guardando…" : "Guardar mis datos"}
        </button>
      </form>
    </main>
  );
}
export function Notifications() {
  const [page, setPage] = useState(1),
    [error, setError] = useState("");
  const resource = useResource(`/notificaciones?page=${page}`);
  async function read(n) {
    try {
      await api(`/notificaciones/${n.id}/leer`, { method: "PATCH" });
      resource.reload();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <main className="container section">
      <PageHeader eyebrow="MANTENTE AL TANTO" title="Mis notificaciones." />
      <ErrorMessage error={resource.error || error} />
      {resource.loading ? (
        <Loading />
      ) : resource.data?.data.length ? (
        resource.data.data.map((n) => (
          <article
            className={`notification panel ${n.leida_at ? "read" : ""}`}
            key={n.id}
          >
            <div>
              <h3>{n.titulo}</h3>
              <p>{n.mensaje}</p>
              <small>{dateLabel(n.created_at)}</small>
            </div>
            {!n.leida_at && (
              <button
                className="button secondary small"
                onClick={() => read(n)}
              >
                Marcar como leída
              </button>
            )}
          </article>
        ))
      ) : (
        !resource.error && <Empty>No tienes notificaciones por ahora.</Empty>
      )}
      <Pagination data={resource.data} page={page} setPage={setPage} />
    </main>
  );
}
