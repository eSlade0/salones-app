import HeroSection from "../components/HeroSection";
import CategoriasEventos from "../components/CategoriasEventos";
import MapSection from "../components/MapSection";
import SalonesCarrusel from "../components/SalonesCarrusel";
import ComoFunciona from "../components/ComoFunciona";
import FAQHome from "../components/FAQHome";
import CTAPropietarios from "../components/CTAPropietarios";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriasEventos />
      <MapSection />
      <SalonesCarrusel />
      <ComoFunciona />
      <FAQHome />
      <CTAPropietarios />
    </>
  );
}