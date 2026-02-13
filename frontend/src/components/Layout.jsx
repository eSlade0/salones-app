// Layout.jsx
import Header from "./Header";
import Footer from "./Footer";
import ChatBubble from "./ChatBubble";

function Layout({ children, hideHeader, hideFooter }) { // agregamos la prop
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header arriba */}
      {!hideHeader && <Header />}

      {/* Contenido dinámico */}
      <main className={`flex-1 ${hideFooter ? "" : "container mx-auto px-4 py-6"}`}>
        {children}
      </main>

      {/* Footer abajo */}
      {!hideFooter && <Footer />}
      
      {/* Chat Bubble para clientes */}
      {!hideFooter && <ChatBubble />}
    </div>
  );
}

export default Layout;
