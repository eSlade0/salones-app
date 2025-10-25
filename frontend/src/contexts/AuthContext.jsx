// src/contexts/AuthContext.jsx
import { createContext, useState, useEffect, useContext } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  // 🔹 Login: hace la petición al backend
  const login = async ({ email, password }) => {
    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { error: data.error || "Error al iniciar sesión" };
      }

      // Guardar en estado y localStorage
      // 🔹 Asegurar que incluya el rol correcto
      const userData = {
        id: data.user.id,
        nombre: data.user.nombre,
        apellido: data.user.apellido,
        email: data.user.email,
        rol: data.user.rol, // 👈 esto es clave
        estado: data.user.estado,
        last_login: data.user.last_login,
      };

      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      return data;
    } catch (error) {
      return { error: "Error de conexión con el servidor" };
    }
  };

  // 🔹 Logout: limpia sesión
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // 🔹 Persistencia: recargar sesión si había token
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 👇 Nuevo hook personalizado
export const useAuth = () => useContext(AuthContext);
