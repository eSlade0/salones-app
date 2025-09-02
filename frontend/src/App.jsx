import { Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";

function App() {
  const location = useLocation();

  // Ocultar Header y Footer solo en login
  const hideHeaderFooter = location.pathname === "/login";

  return (
    <Layout hideHeaderFooter={hideHeaderFooter}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Layout>
  );
}

export default App;
