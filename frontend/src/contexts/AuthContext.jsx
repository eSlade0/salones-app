// src/contexts/AuthContext.jsx
import { createContext, useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  // 🔹 Login: hace la petición al backend CON reCAPTCHA
  const login = async ({ email, password, recaptchaToken }) => {
    try {
      console.log("AuthContext - Enviando login con:", {
        email,
        hasPassword: !!password,
        hasRecaptchaToken: !!recaptchaToken
      });

      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password,
          recaptchaToken // ✅ Ahora incluye el token de reCAPTCHA
        }),
      });

      const data = await res.json();

      console.log("AuthContext - Respuesta del servidor:", data);

      if (!res.ok) {
        // Return full data to handle specific errors like suspension
        return { 
          error: data.error || "Error al iniciar sesión",
          reason: data.reason,
          endDate: data.endDate
        };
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
      console.error("AuthContext - Error en login:", error);
      return { error: "Error de conexión con el servidor" };
    }
  };


  const logout = () => {

    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
    

    window.location.href = "/"; 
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

  const updateUser = (newUserData) => {
    const updated = { ...user, ...newUserData };
    setUser(updated);
    localStorage.setItem("user", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// 👇 Hook personalizado
export const useAuth = () => useContext(AuthContext);
