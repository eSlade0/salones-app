function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-200 mt-8">
      <div className="container mx-auto py-6 px-6 flex flex-col md:flex-row justify-between items-center">
        <p>&copy; {new Date().getFullYear()} SalónCity. Todos los derechos reservados.</p>
        
        <div className="flex space-x-4 mt-4 md:mt-0">
          <a href="#" className="hover:text-white transition">Facebook</a>
          <a href="#" className="hover:text-white transition">Instagram</a>
          <a href="#" className="hover:text-white transition">WhatsApp</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
