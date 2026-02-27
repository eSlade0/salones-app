const API_URL = "http://localhost:4000/api/auth";

export const registerUser = async (userData, isFormData = false) => {
  const requestConfig = {
    method: "POST",
  };

  if (isFormData) {
    // Para FormData (archivos), no agregar Content-Type
    // El browser lo establece automáticamente con boundary
    requestConfig.body = userData;
  } else {
    // Para JSON normal (clientes)
    requestConfig.headers = { "Content-Type": "application/json" };
    requestConfig.body = JSON.stringify(userData);
  }

  const response = await fetch(`${API_URL}/register`, requestConfig);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error en el registro");
  }

  return data;
};

export const loginRequest = async (credentials) => {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials), // Ahora incluye recaptchaToken
  });
  return res.json();
};

export const cambiarPassword = async (passwordActual, passwordNueva) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ passwordActual, passwordNueva }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Error al cambiar la contraseña");
  }

  return data;
};
