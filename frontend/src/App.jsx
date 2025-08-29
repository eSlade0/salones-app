import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import SalonesPage from "./pages/SalonesPage";
import SalonDetallePage from "./pages/SalonDetallePage";
import ReservasPage from "./pages/ReservasPage";
import LoginPage from "./pages/LoginPage";

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/salones" element={<SalonesPage />} />
        <Route path="/salones/:id" element={<SalonDetallePage />} />
        <Route path="/reservas" element={<ReservasPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
