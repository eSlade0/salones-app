import { Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SalonesPage from "./pages/SalonesPage"; // 👈 Importa tu nueva página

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
        <Route path="/salones" element={<SalonesPage />} /> {/* 👈 Nueva ruta */}
      </Routes>
    </Layout>
  );
}

export default App;
