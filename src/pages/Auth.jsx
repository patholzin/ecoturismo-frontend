import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserProvider";
import { Icon, ErrorMessage } from "../components/UI";
export default function Auth() {
  const { user, authenticate } = useUser();
  const [mode, setMode] = useState("login"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const navigate = useNavigate(),
    location = useLocation();
  const from = location.state?.from || "/servicios";
  if (user) return <Navigate to={from} replace />;
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      await authenticate(mode, data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-layout">
      <div className="auth-photo">
        <div>
          <span className="eyebrow light">TU PRÓXIMA ESCAPADA</span>
          <h2>
            La naturaleza
            <br />
            <em>te está esperando.</em>
          </h2>
        </div>
      </div>
      <div className="auth-panel">
        <span className="eyebrow">BIENVENIDO A RAÍZ</span>
        <h1>
          {mode === "login" ? "Qué gusto verte." : "Empieza tu aventura."}
        </h1>
        <p>
          {mode === "login"
            ? "Entra a tu cuenta y sigue explorando."
            : "Crea tu cuenta para reservar y guardar tus experiencias."}
        </p>
        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Iniciar sesión
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Crear cuenta
          </button>
        </div>
        <form onSubmit={submit} key={mode} className="form-stack">
          {mode === "register" && (
            <label>
              Tu nombre
              <input
                name="name"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="¿Cómo te llamas?"
              />
            </label>
          )}
          <label>
            Correo electrónico
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tu@correo.com"
            />
          </label>
          <label>
            Contraseña
            <input
              name="password"
              type="password"
              required
              minLength={mode === "register" ? 8 : 1}
              maxLength={100}
              autoComplete={
                mode === "register" ? "new-password" : "current-password"
              }
              placeholder={
                mode === "register" ? "Mínimo 8 caracteres" : "Tu contraseña"
              }
            />
          </label>
          {mode === "register" && (
            <label>
              Confirma tu contraseña
              <input
                name="password_confirmation"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
          )}
          <ErrorMessage error={error} />
          <button className="button" disabled={busy}>
            {busy
              ? "Un momento…"
              : mode === "login"
                ? "Entrar a mi cuenta"
                : "Crear mi cuenta"}
            <Icon name="arrow" />
          </button>
        </form>
      </div>
    </main>
  );
}
