export default function Galeria({ imagenes }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <img src={imagenes[0]} alt="principal" className="md:col-span-2 rounded-lg h-80 w-full object-cover" />
      <div className="grid grid-rows-2 gap-3">
        {imagenes.slice(1).map((img, i) => (
          <img key={i} src={img} alt={`extra-${i}`} className="rounded-lg h-38 w-full object-cover" />
        ))}
      </div>
    </div>
  );
}
