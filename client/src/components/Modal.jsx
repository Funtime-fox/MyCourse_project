import { X, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';

export default function Modal({ isOpen, onClose, onConfirm, title, message, type = 'info' }) {
    if (!isOpen) return null;

    // Настройки в зависимости от типа (СТРОГО ПО ПАЛИТРЕ)
    const config = {
        info: {
            icon: <HelpCircle size={48} className="text-brand-main" />,
            btnColor: 'bg-brand-main text-brand-dark hover:bg-brand-pale',
            btnText: 'ОК'
        },
        error: {
            icon: <AlertCircle size={48} className="text-brand-dark" />,
            btnColor: 'bg-brand-dark text-white hover:bg-black',
            btnText: 'Понятно'
        },
        success: {
            icon: <CheckCircle2 size={48} className="text-brand-main" />,
            btnColor: 'bg-brand-main text-brand-dark hover:bg-brand-pale',
            btnText: 'Отлично'
        },
        confirm: {
            icon: <HelpCircle size={48} className="text-brand-dark" />,
            btnColor: 'bg-brand-dark text-white hover:bg-black',
            btnText: 'Подтвердить'
        }
    };

    const currentConfig = config[type] || config.info;

    return (
        // animate-fade-in для затемнения фона
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-sm animate-fade-in">
            {/* animate-scale-in для появления самой карточки */}
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-scale-in">
                
                {/* Шапка */}
                <div className="flex justify-end p-4 pb-0">
                    <button 
                        onClick={onClose} 
                        className="text-gray-400 hover:text-brand-dark transition-colors p-1 rounded-lg hover:bg-brand-light"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Контент */}
                <div className="px-6 pb-6 pt-2 flex flex-col items-center text-center">
                    <div className="mb-4">
                        {currentConfig.icon}
                    </div>
                    <h3 className="text-xl font-bold text-brand-dark mb-2">{title}</h3>
                    <p className="text-gray-600 mb-6 text-sm leading-relaxed">
                        {message}
                    </p>

                    {/* Кнопки */}
                    <div className="flex gap-3 w-full">
                        {type === 'confirm' ? (
                            <>
                                <button 
                                    onClick={onClose}
                                    className="flex-1 py-2.5 rounded-xl font-bold text-brand-dark bg-brand-light hover:bg-brand-pale transition-colors border border-brand-pale"
                                >
                                    Отмена
                                </button>
                                <button 
                                    onClick={() => { onConfirm(); onClose(); }}
                                    className={`flex-1 py-2.5 rounded-xl font-bold transition-colors ${currentConfig.btnColor}`}
                                >
                                    {currentConfig.btnText}
                                </button>
                            </>
                        ) : (
                            <button 
                                onClick={onClose}
                                className={`w-full py-2.5 rounded-xl font-bold transition-colors ${currentConfig.btnColor}`}
                            >
                                {currentConfig.btnText}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}