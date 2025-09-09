import HeroSection from "../components/HeroSection";
import SalonesCarrusel from "../components/SalonesCarrusel";
import ComoFunciona from "../components/ComoFunciona";
import MapSection from "../components/MapSection";


export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MapSection />      
      <SalonesCarrusel />
      <ComoFunciona />
    </>
  );
}
