import HeroSection from "../components/HeroSection";
import QuickSearch from "../components/QuickSearch";
import MapSection from "../components/MapSection";
import SalonesCarrusel from "../components/SalonesCarrusel";
import ComoFunciona from "../components/ComoFunciona";
import FAQHome from "../components/FAQHome";
import CTAPropietarios from "../components/CTAPropietarios";

export default function HomePage() {
  return (
    <div className="bg-gray-50">
      <HeroSection />
      {/* Search Bar overlaps with HeroSection bottom */}
      <div className="relative -mt-24 z-20 mb-20">
        <QuickSearch />
      </div>
      <div className="pt-10">
        <MapSection />
      </div>
      <SalonesCarrusel />
      <ComoFunciona />
      <FAQHome />
      <CTAPropietarios />
    </div>
  );
}