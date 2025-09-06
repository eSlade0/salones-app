export default function InputField({ id, name, type="text", value, onChange, placeholder, icon }) {
  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <i className={`fas ${icon} text-gray-400`}></i>
      </div>
      <input
        id={id}
        name={name}
        type={type}
        required
        value={value}
        onChange={onChange}
        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg 
                   focus:outline-none focus:ring-2 focus:ring-emerald-500 
                   focus:border-emerald-500 transition-colors duration-200"
        placeholder={placeholder}
      />
    </div>
  );
}
