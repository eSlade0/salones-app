import { Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SalonesPage from "./pages/SalonesPage";
import ProfilePage from "./pages/ProfilePage";
import DetallesSalones from "./pages/DetallesSalones";
import FaqPage from "./pages/FaqPage";
import PagoExitoso from './pages/PagoExitoso';
import PagoFallido from './pages/PagoFallido';
import PagoPendiente from './pages/PagoPendiente';


function App() {
  const location = useLocation();
  
  // Ocultar Header y Footer en login y register
  const hideHeaderFooter =
    location.pathname === "/login" || location.pathname === "/register";
    
  return (
    <Layout hideHeaderFooter={hideHeaderFooter}>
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
        {/* Ruta corregida: /salones/:id en lugar de /salon/:id */}
        <Route path="/salones/:id" element={<DetallesSalones />} />
      </Routes>
    </Layout>
  );
}

export default App;