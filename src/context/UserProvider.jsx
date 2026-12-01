import { createContext, useContext, useEffect, useState } from "react";
import { api, session } from "../helpers/api";
const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);
export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!session.get());
  const [authError, setAuthError] = useState("");
  const restore = async () => {
    setLoading(true);
    setAuthError("");
    try {
      if (session.get()) setUser(await api("/me"));
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        session.set(null);
        setUser(null);
      } else setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    restore();
    const expire = () => setUser(null);
    window.addEventListener("eco:expired", expire);
    return () => window.removeEventListener("eco:expired", expire);
  }, []);
  const authenticate = async (mode, data) => {
    const result = await api(`/${mode}`, { method: "POST", body: data });
    session.set(result.token);
    setUser(result.user);
    setAuthError("");
  };
  const logout = async () => {
    await api("/logout", { method: "POST" });
    session.set(null);
    setUser(null);
  };
  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        loading,
        authError,
        restore,
        authenticate,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}
