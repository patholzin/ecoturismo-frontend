import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useUser } from "./context/UserProvider";
import { Icon, ErrorMessage, ProtectedRoute } from "./components/UI";
import Home from "./pages/Home";
import { Catalog, ServiceDetail } from "./pages/Experiences";
import Auth from "./pages/Auth";
import {
  Favorites,
  Reservations,
  Profile,
  Notifications,
} from "./pages/Account";
import Admin from "./pages/Admin";
function Layout() {
  const { user, logout } = useUser();
  const [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const location = useLocation(),
    navigate = useNavigate();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  async function signOut() {
    try {
      await logout();
      navigate("/");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <header className="site-header">
        <div className="container nav-inner">
          <Link className="brand" to="/">
            <span className="brand-mark">
              <Icon name="tree" size={31} />
            </span>
            <span>
              raíz<small>CENTRO ECOTURÍSTICO</small>
            </span>
          </Link>
          <button
            className="menu-button"
            aria-label="Abrir menú"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name="menu" />
          </button>
          <nav
            className={open ? "nav-links open" : "nav-links"}
            aria-label="Navegación principal"
          >
            <NavLink to="/" end>
              Inicio
            </NavLink>
            <NavLink to="/servicios">Experiencias</NavLink>
            {user ? (
              <>
                <NavLink to="/mis-reservaciones">Mis reservaciones</NavLink>
                <NavLink to="/favoritos">Favoritos</NavLink>
                <NavLink to="/perfil">Mi cuenta</NavLink>
                {user.role === "admin" && (
                  <NavLink to="/dashboard">Administración</NavLink>
                )}
                <button className="nav-logout" onClick={signOut}>
                  Salir
                </button>
              </>
            ) : (
              <Link to="/auth" className="button small">
                Iniciar sesión <Icon name="arrow" size={16} />
              </Link>
            )}
          </nav>
        </div>
      </header>
      {error && (
        <div className="container">
          <ErrorMessage error={error} />
        </div>
      )}
      <div id="contenido">
        <Outlet />
      </div>
      <footer>
        <div className="container footer-top">
          <div>
            <Link className="brand" to="/">
              <Icon name="tree" size={32} />
              raíz
            </Link>
            <p>Un respiro. Un camino. Una forma de volver a ti.</p>
          </div>
          <div>
            <h4>Tu próxima escapada</h4>
            <Link to="/servicios">Explorar experiencias</Link>
            <Link to="/mis-reservaciones">Consultar mi reservación</Link>
            <Link to="/perfil">Mi cuenta</Link>
          </div>
          <div>
            <h4>Viaja con cuidado</h4>
            <p>
              Respeta los senderos y la vida silvestre.
              <br />
              Lleva contigo todos tus residuos.
              <br />
              Cuida el lugar que vienes a disfrutar.
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Raíz · Centro ecoturístico</span>
          <span>
            Proyecto de demostración · Experiencias e imágenes ilustrativas
          </span>
        </div>
      </footer>
    </>
  );
}
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="auth" element={<Auth />} />
        <Route path="servicios" element={<Catalog />} />
        <Route path="servicios/:id" element={<ServiceDetail />} />
        <Route element={<ProtectedRoute />}>
          <Route path="mis-reservaciones" element={<Reservations />} />
          <Route path="favoritos" element={<Favorites />} />
          <Route path="perfil" element={<Profile />} />
          <Route path="notificaciones" element={<Notifications />} />
        </Route>
        <Route element={<ProtectedRoute admin />}>
          {[
            "dashboard",
            "usuarios",
            "categorias",
            "ventas",
            "reservaciones",
            "resenas",
            "reportes",
            "admin/servicios",
          ].map((path) => (
            <Route key={path} path={path} element={<Admin />} />
          ))}
        </Route>
        <Route
          path="*"
          element={
            <main className="container section">
              <h1>Este sendero no existe.</h1>
              <p>La página que buscas no está disponible.</p>
              <Link className="button" to="/">
                Volver al inicio
              </Link>
            </main>
          }
        />
      </Route>
    </Routes>
  );
}
