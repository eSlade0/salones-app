import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SalonesPage from "./pages/SalonesPage";
import ProfilePage from "./pages/ProfilePage";
import DetallesSalones from "./pages/DetallesSalones";
import FaqPage from "./pages/FaqPage";
import PagoExitoso from "./pages/PagoExitoso";
import PagoFallido from "./pages/PagoFallido";
import PagoPendiente from "./pages/PagoPendiente";
import PagoFicticio from "./pages/PagoFicticio"; // 🆕 Página de pago ficticio

// Importar el dashboard admin
import AdminDashboard from "./components/admin/AdminDashboard";

// Importar contextos
import { useAuth } from "./contexts/AuthContext";
import { ChatProvider } from "./contexts/ChatContext";

function App() {
  const location = useLocation();
  const { user } = useAuth(); // obtenemos el usuario logueado del contexto

  // No ocultamos el header en ninguna página por ahora (solicitud del usuario)
  const hideHeader = false;
  
  // Ocultar Footer en login, register y rutas de admin
  const hideFooter = 
    location.pathname === "/login" || 
    location.pathname === "/register" || 
    location.pathname.startsWith("/admin") ||
    (location.pathname === "/perfil" && user?.rol === 2);

  // Componente de ruta protegida
  const ProtectedRoute = ({ children, roleRequired }) => {
    // si no hay usuario, redirige a login
    if (!user) return <Navigate to="/login" replace />;
    // si el usuario no tiene el rol requerido, redirige a inicio
    if (roleRequired && user.rol !== roleRequired) return <Navigate to="/" replace />;
    // si todo bien, muestra el contenido
    return children;
  };

  return (
    <ChatProvider>
      <Layout hideHeader={hideHeader} hideFooter={hideFooter}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/salones" element={<SalonesPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/como-funciona" element={<FaqPage />} />
          <Route path="/pago-exitoso" element={<PagoExitoso />} />
          <Route path="/pago-fallido" element={<PagoFallido />} />
          <Route path="/pago-pendiente" element={<PagoPendiente />} />
          <Route path="/pago-ficticio/:reservaId" element={<PagoFicticio />} /> {/* 🆕 */}

          {/* Ruta para detalles de salón */}
          <Route path="/salones/:id" element={<DetallesSalones />} />

          {/* 🔒 Ruta protegida para el administrador */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roleRequired={1}>
                <AdminDashboard user={user} />
              </ProtectedRoute>
            }
          />

          {/* Redirección por defecto si no se encuentra la ruta */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </ChatProvider>
  );
}

export default App;
