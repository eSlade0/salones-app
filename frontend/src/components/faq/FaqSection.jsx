import FaqItem from "./FaqItem";

export default function FaqSection({ title, items }) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-green-700 mb-4">{title}</h2>
      <div className="bg-white rounded-xl shadow divide-y">
        {items.map((item, i) => (
          <FaqItem key={i} question={item.question} answer={item.answer} />
        ))}
      </div>
    </div>
  );
}
