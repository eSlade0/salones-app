import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function CTASection() {
  return (
    <motion.section
      className="bg-blue-50 text-center py-16 px-6 rounded-2xl mt-16 shadow-inner"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-4">
        ¿Listo para reservar tu próximo evento?
      </h2>
      <p className="text-gray-600 mb-6">
        Regístrate ahora y accede a salones exclusivos con disponibilidad en
        tiempo real.
      </p>
      <Link
        to="/register"
        className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition"
      >
        Crear cuenta
      </Link>
    </motion.section>
  );
}
