import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { api, money, dateLabel } from "../helpers/api";
import {
  Loading,
  ErrorMessage,
  PageHeader,
  Pagination,
  Status,
  Icon,
  useResource,
} from "../components/UI";
const sections = [
  ["/dashboard", "Resumen"],
  ["/admin/servicios", "Servicios"],
  ["/categorias", "Categorías"],
  ["/usuarios", "Usuarios"],
  ["/reservaciones", "Reservaciones"],
  ["/ventas", "Ventas"],
  ["/resenas", "Reseñas"],
  ["/reportes", "Reportes"],
];
const names = {
  servicios: "Servicios",
  categorias: "Categorías",
  usuarios: "Usuarios",
};
const transition = {
  pendiente: ["pagado", "cancelado"],
  pagado: ["confirmado", "reembolsado"],
  confirmado: ["completado", "reembolsado"],
};
function RecordForm({ kind, record, categories, onClose, onSaved }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (kind === "servicios") {
      for (const key of ["categoria_id", "precio", "cupo"])
        data[key] = Number(data[key]);
      data.incluye = data.incluye
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      data.es_destacado = data.es_destacado === "on";
      data.disponible = data.disponible === "on";
      if (!data.imagen) data.imagen = null;
    }
    if (kind === "usuarios") {
      data.suspended_indefinitely = data.suspended_indefinitely === "on";
      data.suspended_until = data.suspended_until || null;
      if (!data.password) delete data.password;
    }
    setBusy(true);
    setError("");
    try {
      await api(`/${kind}${record?.id ? `/${record.id}` : ""}`, {
        method: record?.id ? "PATCH" : "POST",
        body: data,
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel editor">
      <div className="editor-heading">
        <h2>
          {record?.id ? "Editar" : "Crear"}{" "}
          {kind === "servicios"
            ? "servicio"
            : kind === "categorias"
              ? "categoría"
              : "usuario"}
        </h2>
        <button
          type="button"
          className="button secondary small"
          onClick={onClose}
        >
          Cerrar
        </button>
      </div>
      <form className="form-grid" onSubmit={save}>
        {kind === "servicios" ? (
          <>
            <label>
              Título
              <input
                name="titulo"
                defaultValue={record?.titulo}
                required
                maxLength={150}
              />
            </label>
            <label>
              Categoría
              <select
                name="categoria_id"
                defaultValue={record?.categoria_id || ""}
                required
              >
                <option value="" disabled>
                  Selecciona una categoría
                </option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="full">
              Descripción
              <textarea
                name="descripcion"
                defaultValue={record?.descripcion}
                required
                maxLength={3000}
              />
            </label>
            <label className="full">
              Detalles
              <textarea
                name="detalles"
                defaultValue={record?.detalles}
                rows={4}
                maxLength={10000}
              />
            </label>
            <label>
              Precio por persona (MXN)
              <input
                name="precio"
                type="number"
                min="0"
                max="999999.99"
                step="0.01"
                defaultValue={record?.precio}
                required
              />
            </label>
            <label>
              Cupo diario
              <input
                name="cupo"
                type="number"
                min="1"
                max="10000"
                defaultValue={record?.cupo}
                required
              />
            </label>
            <label>
              Duración
              <input
                name="duracion"
                defaultValue={record?.duracion}
                required
                maxLength={100}
              />
            </label>
            <label>
              URL de la imagen
              <input
                name="imagen"
                type="url"
                maxLength={2000}
                defaultValue={record?.imagen}
                placeholder="https://…"
              />
            </label>
            <label className="full">
              Incluye (un elemento por línea)
              <textarea
                name="incluye"
                defaultValue={record?.incluye?.join("\n")}
                rows={3}
              />
            </label>
            <label className="checkbox">
              <input
                name="es_destacado"
                type="checkbox"
                defaultChecked={record?.es_destacado}
              />{" "}
              Destacado en inicio
            </label>
            <label className="checkbox">
              <input
                name="disponible"
                type="checkbox"
                defaultChecked={record?.disponible ?? true}
              />{" "}
              Disponible para reservar
            </label>
          </>
        ) : kind === "categorias" ? (
          <>
            <label>
              Nombre
              <input
                name="nombre"
                defaultValue={record?.nombre}
                maxLength={100}
                required
              />
            </label>
            <label className="full">
              Descripción
              <textarea
                name="descripcion"
                defaultValue={record?.descripcion}
                maxLength={2000}
              />
            </label>
          </>
        ) : (
          <>
            <label>
              Nombre
              <input
                name="name"
                defaultValue={record?.name}
                required
                maxLength={100}
              />
            </label>
            <label>
              Correo electrónico
              <input
                type="email"
                name="email"
                defaultValue={record?.email}
                maxLength={255}
                required
              />
            </label>
            {!record?.id && (
              <label>
                Contraseña inicial
                <input
                  type="password"
                  name="password"
                  minLength={8}
                  maxLength={100}
                  required
                  autoComplete="new-password"
                />
              </label>
            )}
            <label>
              Rol
              <select name="role" defaultValue={record?.role || "usuario"}>
                <option value="usuario">Usuario</option>
                <option value="admin">Administrador</option>
              </select>
            </label>
            {record?.id && (
              <>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    name="suspended_indefinitely"
                    defaultChecked={record?.suspended_indefinitely}
                  />{" "}
                  Suspensión indefinida
                </label>
                <label>
                  Suspender hasta (opcional)
                  <input
                    type="datetime-local"
                    name="suspended_until"
                    defaultValue={record?.suspended_until?.slice(0, 16)}
                  />
                </label>
                <label className="full">
                  Motivo de suspensión
                  <input
                    name="suspension_reason"
                    defaultValue={record?.suspension_reason || ""}
                    maxLength={255}
                  />
                </label>
              </>
            )}
          </>
        )}
        <div className="full">
          <ErrorMessage error={error} />
          <button className="button" disabled={busy}>
            {busy ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </form>
    </section>
  );
}
function Records({ kind }) {
  const [page, setPage] = useState(1),
    [editing, setEditing] = useState(null),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(null);
  const resource = useResource(`/${kind}?page=${page}`),
    categories = useResource("/categorias");
  const rows =
    resource.data?.data || (Array.isArray(resource.data) ? resource.data : []);
  async function remove(row) {
    if (!window.confirm(`¿Eliminar ${row.titulo || row.nombre || row.name}?`))
      return;
    setBusy(row.id);
    setError("");
    try {
      await api(`/${kind}/${row.id}`, { method: "DELETE" });
      resource.reload();
      setMessage("Registro eliminado.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <PageHeader eyebrow="ADMINISTRACIÓN" title={names[kind]}>
        <button
          className="button"
          onClick={() => {
            setEditing({});
            setMessage("");
          }}
        >
          Crear{" "}
          {kind === "servicios"
            ? "servicio"
            : kind === "categorias"
              ? "categoría"
              : "usuario"}{" "}
          <Icon name="arrow" />
        </button>
      </PageHeader>
      <ErrorMessage error={resource.error || categories.error || error} />
      {message && (
        <p className="notice success" role="status">
          {message}
        </p>
      )}
      {editing && (
        <RecordForm
          kind={kind}
          record={editing}
          categories={categories.data}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setMessage("Cambios guardados.");
            resource.reload();
            categories.reload();
          }}
        />
      )}{" "}
      {resource.loading ? (
        <Loading />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                {kind === "servicios" ? (
                  <>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Disponibilidad</th>
                  </>
                ) : kind === "usuarios" ? (
                  <>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                  </>
                ) : (
                  <>
                    <th>Descripción</th>
                    <th>Servicios</th>
                  </>
                )}
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.titulo || row.nombre || row.name}</strong>
                  </td>
                  {kind === "servicios" ? (
                    <>
                      <td>{row.categoria?.nombre}</td>
                      <td>{money(row.precio)}</td>
                      <td>{row.disponible ? "Disponible" : "Desactivado"}</td>
                    </>
                  ) : kind === "usuarios" ? (
                    <>
                      <td>{row.email}</td>
                      <td>{row.role}</td>
                      <td>
                        {row.suspended_indefinitely ||
                        (row.suspended_until &&
                          new Date(row.suspended_until) > new Date())
                          ? "Suspendido"
                          : "Activo"}
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{row.descripcion}</td>
                      <td>{row.servicios_count}</td>
                    </>
                  )}
                  <td>
                    <div className="inline-actions">
                      <button
                        className="text-link"
                        onClick={() => {
                          setEditing(row);
                          setMessage("");
                        }}
                      >
                        Editar
                      </button>
                      <button
                        className="text-link danger-text"
                        disabled={busy === row.id}
                        onClick={() => remove(row)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="empty">Todavía no hay registros.</p>}
        </div>
      )}
      <Pagination data={resource.data} page={page} setPage={setPage} />
    </>
  );
}
function BookingTable({ rows, actionable, onUpdate, busy }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Referencia / visitante</th>
            <th>Experiencia / visita</th>
            <th>Personas</th>
            <th>Total</th>
            <th>Estado</th>
            {actionable && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.id}>
              <td>
                <strong>
                  #{b.id} · {b.usuario?.name}
                </strong>
                <small>{b.usuario?.email}</small>
                <small className="table-reference">{b.referencia_pago}</small>
              </td>
              <td>
                {b.servicio?.titulo}
                <small>{dateLabel(b.fecha_reservacion)}</small>
              </td>
              <td>{b.numero_personas}</td>
              <td>
                {money(b.precio_pagado)}
                <small>{b.metodo_pago}</small>
              </td>
              <td>
                <Status value={b.estado} />
              </td>
              {actionable && (
                <td>
                  <div className="state-actions">
                    {(transition[b.estado] || []).map((state) => (
                      <button
                        className="button secondary small"
                        disabled={busy === b.id}
                        key={state}
                        onClick={() => onUpdate(b, state)}
                      >
                        {state === "pagado"
                          ? "Registrar pago"
                          : state === "confirmado"
                            ? "Confirmar visita"
                            : state === "completado"
                              ? "Completar"
                              : state === "reembolsado"
                                ? "Registrar reembolso"
                                : "Cancelar"}
                      </button>
                    ))}
                    {["cancelado", "reembolsado"].includes(b.estado) && (
                      <button
                        className="text-link"
                        onClick={() => onUpdate(b, "archivar")}
                      >
                        Archivar
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="empty">No hay reservaciones en esta lista.</p>
      )}
    </div>
  );
}
function Bookings() {
  const [page, setPage] = useState(1),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(null);
  const resource = useResource(`/reservaciones?todas=1&page=${page}`);
  async function update(b, state) {
    const body = { estado: state };
    if (state === "archivar") {
      if (
        !window.confirm(
          "¿Archivar esta reservación? El historial se conservará.",
        )
      )
        return;
    } else if (state === "cancelado" || state === "reembolsado") {
      body.motivo_cancelacion = window.prompt(
        "Motivo de la cancelación o reembolso:",
      );
      if (!body.motivo_cancelacion?.trim()) return;
      if (state === "reembolsado") {
        body.referencia_reembolso = window.prompt(
          "Referencia del reembolso ya realizado:",
        );
        if (!body.referencia_reembolso?.trim()) return;
      }
    } else if (
      !window.confirm(
        state === "pagado"
          ? "Confirma que ya verificaste el pago fuera de la plataforma."
          : `¿Cambiar la reservación a ${state}?`,
      )
    )
      return;
    setBusy(b.id);
    setError("");
    try {
      await api(
        `/reservaciones/${b.id}${state === "archivar" ? "" : "/estado"}`,
        {
          method: state === "archivar" ? "DELETE" : "PATCH",
          ...(state === "archivar" ? {} : { body }),
        },
      );
      resource.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <PageHeader eyebrow="OPERACIÓN DEL CENTRO" title="Reservaciones." />
      <p className="muted">
        Registra pagos después de verificarlos. Los reembolsos se realizan fuera
        de la plataforma y aquí se guarda su referencia.
      </p>
      <ErrorMessage error={resource.error || error} />
      {resource.loading ? (
        <Loading />
      ) : (
        <BookingTable
          rows={resource.data?.data || []}
          actionable
          onUpdate={update}
          busy={busy}
        />
      )}
      <Pagination data={resource.data} page={page} setPage={setPage} />
    </>
  );
}
function Overview({ sales = false, reports = false }) {
  const [page, setPage] = useState(1);
  const resource = useResource(`/reservaciones/reporte/ventas?page=${page}`),
    reviews = useResource("/resenas/reporte/general");
  const d = resource.data;
  return (
    <>
      <PageHeader
        eyebrow="UNA VISTA DEL CENTRO"
        title={
          sales
            ? "Ventas y pagos."
            : reports
              ? "Reportes del centro."
              : "Todo empieza aquí."
        }
      />
      <ErrorMessage error={resource.error || reviews.error} />
      {resource.loading ? (
        <Loading />
      ) : (
        d && (
          <>
            <div className="metric-grid">
              {[
                ["Pagos registrados", money(d.ingresos)],
                ["Reservaciones", d.reservaciones],
                ["Pendientes de pago", d.pendientes],
                ["Usuarios", d.usuarios],
                ["Servicios", d.servicios],
                [
                  "Calificación",
                  reviews.data?.total
                    ? `${reviews.data.promedio} / 5`
                    : "Sin reseñas",
                ],
              ].map(([label, value]) => (
                <div className="metric" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <p className="muted">
              Ingresos: pagos registrados, visitas confirmadas y completadas.
              Excluye reservaciones pendientes, canceladas y reembolsadas.
            </p>
            {!sales && (
              <section className="panel report-panel">
                <h2>Reservaciones por estado</h2>
                {d.por_estado.length ? (
                  d.por_estado.map((s) => (
                    <div className="bar-row" key={s.estado}>
                      <span>{s.estado}</span>
                      <div className="bar-track">
                        <div
                          style={{
                            width: `${(100 * s.total) / Math.max(1, d.reservaciones)}%`,
                          }}
                        />
                      </div>
                      <strong>{s.total}</strong>
                    </div>
                  ))
                ) : (
                  <p>Aquí verás el movimiento de tus primeras reservaciones.</p>
                )}
              </section>
            )}
            {reports && reviews.data && (
              <section className="panel report-panel">
                <h2>Opiniones de visitantes</h2>
                <p>{reviews.data.total} reseñas de visitas completadas.</p>
                {reviews.data.distribucion.map((r) => (
                  <div className="bar-row" key={r.calificacion}>
                    <span>{r.calificacion} estrellas</span>
                    <div className="bar-track">
                      <div
                        style={{
                          width: `${(100 * r.total) / Math.max(1, reviews.data.total)}%`,
                        }}
                      />
                    </div>
                    <strong>{r.total}</strong>
                  </div>
                ))}
              </section>
            )}
            <h2>Pagos registrados</h2>
            <BookingTable rows={d.ventas.data} />
            <Pagination data={d.ventas} page={page} setPage={setPage} />
          </>
        )
      )}
    </>
  );
}
function Reviews() {
  const [page, setPage] = useState(1);
  const resource = useResource(`/resenas?page=${page}`);
  return (
    <>
      <PageHeader eyebrow="LA VOZ DE LOS VISITANTES" title="Reseñas." />
      <ErrorMessage error={resource.error} />
      {resource.loading ? (
        <Loading />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Visitante</th>
                <th>Experiencia</th>
                <th>Calificación</th>
                <th>Opinión</th>
              </tr>
            </thead>
            <tbody>
              {resource.data?.data.map((r) => (
                <tr key={r.id}>
                  <td>{r.usuario?.name}</td>
                  <td>{r.servicio?.titulo}</td>
                  <td>
                    <span className="stars">{"★".repeat(r.calificacion)}</span>
                  </td>
                  <td>{r.comentario || "Sin comentario"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!resource.data?.data.length && (
            <p className="empty">Todavía no hay reseñas.</p>
          )}
        </div>
      )}
      <Pagination data={resource.data} page={page} setPage={setPage} />
    </>
  );
}
export default function Admin() {
  const { pathname } = useLocation();
  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <span className="eyebrow">GESTIÓN RAÍZ</span>
        <nav aria-label="Administración">
          {sections.map(([path, label]) => (
            <NavLink to={path} key={path} end>
              {label}
              <Icon name="arrow" size={16} />
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="admin-content">
        {["/usuarios", "/categorias", "/admin/servicios"].includes(pathname) ? (
          <Records key={pathname} kind={pathname.split("/").at(-1)} />
        ) : pathname === "/reservaciones" ? (
          <Bookings />
        ) : pathname === "/resenas" ? (
          <Reviews />
        ) : (
          <Overview
            key={pathname}
            sales={pathname === "/ventas"}
            reports={pathname === "/reportes"}
          />
        )}
      </div>
    </main>
  );
}
