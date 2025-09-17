import { FaComments } from "react-icons/fa";

export default function FloatingChat() {
  return (
    <div className="fixed bottom-8 right-8 z-50 animate-pulse">
      <button className="bg-emerald-600 text-white w-16 h-16 rounded-full shadow-lg hover:bg-emerald-700 flex items-center justify-center transition-colors">
        <FaComments className="text-xl" />
      </button>
    </div>
  );
}
