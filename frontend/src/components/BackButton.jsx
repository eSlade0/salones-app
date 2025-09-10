import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

export default function BackButton({ to }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1); // vuelve una página atrás
    }
  };

  return (
    <button
      onClick={handleClick}
      className="fixed top-4 left-4 z-20 flex items-center justify-center bg-white/90 backdrop-blur-md text-emerald-600 hover:text-emerald-800 rounded-full p-2 shadow-md transition-all"
    >
      <FaArrowLeft size={18} />
    </button>
  );
}
