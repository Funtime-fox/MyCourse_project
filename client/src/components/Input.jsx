export default function Input({ label, type = 'text', value, onChange, placeholder, required = false }) {
    return (
        <div className="mb-5">
            {label && <label className="block text-sm font-medium text-brand-dark mb-1.5">{label}</label>}
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                className="w-full px-4 py-2.5 border border-brand-pale rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-main focus:border-transparent bg-white transition-all"
            />
        </div>
    );
}