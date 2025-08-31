import { Link } from "react-router-dom";

function Header() {
  return (
    <header className="bg-indigo-600 text-white shadow-md">
      <nav className="container mx-auto flex items-center justify-between py-4 px-6">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold tracking-wide">
          SalónCity
        </Link>

        {/* Links */}
        <ul className="flex space-x-6">
          <li>
            <Link to="/" className="hover:text-indigo-200 transition">
              Inicio
            </Link>
          </li>
          <li>
            <Link to="/salones" className="hover:text-indigo-200 transition">
              Salones
            </Link>
          </li>
          <li>
            <Link to="/reservas" className="hover:text-indigo-200 transition">
              Mis Reservas
            </Link>
          </li>
          <li>
            <Link to="/login" className="hover:text-indigo-200 transition">
              Ingresar
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export default Header;
