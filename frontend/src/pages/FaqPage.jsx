import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/faq/Hero";
import FAQList from "../components/faq/FAQList";
import ContactSidebar from "../components/faq/ContactSidebar";
import FloatingChat from "../components/faq/FloatingChat";
import { CalendarCheck, Building2, CreditCard, UserCog, Send, CheckCircle } from "lucide-react";
import { faqsApi } from "../api/faqsApi";
import { enviarPregunta } from "../api/preguntasUsuariosApi";
import { useAuth } from "../contexts/AuthContext";

export default function FAQPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [faqsData, setFaqsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para formulario de pregunta
  const [pregunta, setPregunta] = useState("");
  const [enviandoPregunta, setEnviandoPregunta] = useState(false);
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState("");
  const [errorPregunta, setErrorPregunta] = useState("");

  // Cargar FAQs desde la API
  useEffect(() => {
    const cargarFaqs = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await faqsApi.getFaqsPublicas();

        // Mapear datos del backend al formato esperado por los componentes
        const faqsMapeadas = data.map(faq => ({
          id: faq.id,
          title: faq.titulo,
          category: faq.categoria,
          content: faq.contenido,
          // Extraer propiedades de detalles
          ...(faq.detalles?.details && { details: faq.detalles.details }),
          ...(faq.detalles?.sections && { sections: faq.detalles.sections }),
          ...(faq.detalles?.extra && { extra: faq.detalles.extra }),
          bgClass: faq.detalles?.bgClass || "bg-gray-50"
        }));

        setFaqsData(faqsMapeadas);
      } catch (err) {
        console.error('Error cargando FAQs:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    cargarFaqs();
  }, []);

  // Manejar envío de pregunta
  const handleEnviarPregunta = async (e) => {
    e.preventDefault();

    if (!pregunta.trim()) {
      setErrorPregunta("Por favor, escribe tu pregunta");
      return;
    }

    try {
      setEnviandoPregunta(true);
      setErrorPregunta("");
      setMensajeConfirmacion("");

      await enviarPregunta(pregunta);

      setMensajeConfirmacion("¡Pregunta enviada exitosamente! Te responderemos a la brevedad.");
      setPregunta("");

      // Limpiar mensaje de confirmación después de 5 segundos
      setTimeout(() => {
        setMensajeConfirmacion("");
      }, 5000);
    } catch (err) {
      setErrorPregunta(err.message || "Error al enviar la pregunta. Por favor intenta de nuevo.");
    } finally {
      setEnviandoPregunta(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Hero searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Error Message */}
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            Error al cargar las preguntas frecuentes: {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            <p className="text-gray-500 mt-4">Cargando preguntas frecuentes...</p>
          </div>
        ) : (
          <>
            {/* Categorías */}
            <section className="mb-16">
              <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
                ¿Qué necesitas saber?
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {/* Tarjeta de categoría Reservas */}
                <div
                  className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
                  onClick={() => setSelectedCategory("reservas")}
                >
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CalendarCheck className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Reservas</h3>
                  <p className="text-gray-600 text-sm">Cómo reservar, modificar y cancelar</p>
                </div>

                {/* Tarjeta de categoría Publicar */}
                <div
                  className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
                  onClick={() => setSelectedCategory("publicar")}
                >
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Building2 className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Publicar Salón</h3>
                  <p className="text-gray-600 text-sm">Guía para propietarios</p>
                </div>

                {/* Tarjeta de categoría Pagos */}
                <div
                  className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
                  onClick={() => setSelectedCategory("pagos")}
                >
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CreditCard className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Pagos</h3>
                  <p className="text-gray-600 text-sm">Métodos y facturación</p>
                </div>

                {/* Tarjeta de categoría Cuenta */}
                <div
                  className="bg-white rounded-xl shadow-lg p-8 text-center category-hover cursor-pointer"
                  onClick={() => setSelectedCategory("cuenta")}
                >
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UserCog className="w-8 h-8 text-orange-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Mi Cuenta</h3>
                  <p className="text-gray-600 text-sm">Perfil y configuración</p>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* FAQ Section */}
              <div className="lg:col-span-2">
                <FAQList
                  faqs={faqsData}
                  searchTerm={searchTerm}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                />
              </div>

              {/* Contact Sidebar */}
              <div className="lg:col-span-1">
                <ContactSidebar />
              </div>
            </div>

            {/* Sección: ¿No encontraste tu respuesta? */}
            {user ? (
              <section className="mt-16 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl shadow-lg p-8 border border-emerald-100">
                <div className="max-w-2xl mx-auto">
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center">
                      <Send className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 text-center mb-2">
                    ¿No encontraste tu respuesta?
                  </h3>
                  <p className="text-gray-600 text-center mb-6">
                    Envíanos tu pregunta y nuestro equipo te responderá a la brevedad
                  </p>

                  {mensajeConfirmacion && (
                    <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-green-700 text-sm">{mensajeConfirmacion}</p>
                    </div>
                  )}

                  {errorPregunta && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-700 text-sm">{errorPregunta}</p>
                    </div>
                  )}

                  <form onSubmit={handleEnviarPregunta} className="space-y-4">
                    <div>
                      <label htmlFor="pregunta" className="block text-sm font-medium text-gray-700 mb-2">
                        Tu pregunta
                      </label>
                      <textarea
                        id="pregunta"
                        name="pregunta"
                        value={pregunta}
                        onChange={(e) => setPregunta(e.target.value)}
                        placeholder="Escribe tu pregunta aquí..."
                        required
                        rows="4"
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                        disabled={enviandoPregunta}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={enviandoPregunta || !pregunta.trim()}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      {enviandoPregunta ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Enviar Pregunta
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </section>
            ) : (
              <section className="mt-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    ¿Tienes una pregunta?
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Inicia sesión para enviar tus preguntas y recibir respuestas personalizadas de nuestro equipo
                  </p>
                  <Link
                    to="/login"
                    className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
                  >
                    Iniciar Sesión
                  </Link>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}