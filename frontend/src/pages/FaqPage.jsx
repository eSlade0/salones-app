import Hero from "../components/faq/Hero";
import FAQList from "../components/faq/FAQList";
import ContactSidebar from "../components/faq/ContactSidebar";
import FloatingChat from "../components/faq/FloatingChat";

export default function FAQPage() {
  return (
    <div className="px-4 md:px-8">
      <Hero />
      <FloatingChat />
    </div>
  );
}
