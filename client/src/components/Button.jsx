export default function Button({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) {
    const base = 'px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';
    const variants = {
        // Основная кнопка — тёмная, как в Podia
        primary: 'bg-brand-dark text-white hover:bg-ink-soft shadow-sm',
        // Вторичная — мягкая бирюзовая
        secondary: 'bg-brand-pale text-brand-dark hover:bg-brand-main/50',
        // Контурная
        outline: 'border-2 border-brand-dark text-brand-dark hover:bg-brand-dark hover:text-white',
        // Опасная
        danger: 'bg-red-500 text-white hover:bg-red-600',
    };
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${base} ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    );
}