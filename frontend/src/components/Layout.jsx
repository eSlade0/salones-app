// Layout.jsx
import Header from "./Header";
import Footer from "./Footer";

function Layout({ children, hideHeaderFooter }) { // agregamos la prop
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header arriba */}
      {!hideHeaderFooter && <Header />}

      {/* Contenido dinámico */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer abajo */}
      {!hideHeaderFooter && <Footer />}
    </div>
  );
}

export default Layout;
