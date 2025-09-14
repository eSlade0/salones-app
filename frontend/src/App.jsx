import { Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SalonesPage from "./pages/SalonesPage"; 
import ProfilePage from "./pages/ProfilePage";
import DetallesSalones from "./pages/DetallesSalones"; // 👈 importa la nueva página
import FaqPage from "./pages/FaqPage";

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
        {/* Nueva ruta detalle */}
        <Route path="/salon/:id" element={<DetallesSalones />} /> 
      </Routes>
    </Layout>
  );
}

export default App;
