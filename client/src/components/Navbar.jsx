import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="w-full bg-brand-dark text-white px-6 lg:px-10 h-20 flex items-center justify-between sticky top-0 z-50 shadow-md">
            {/* Логотип */}
            <Link to="/" className="flex items-center gap-2">
                <span className="text-2xl font-bold tracking-tighter text-brand-main">MyCourse</span>
            </Link>

            {/* Меню по центру - ИЗМЕНЕНО НА text-base (16px) */}
            <div className="hidden md:flex items-center gap-8 text-base font-medium">
                <Link to="/catalog" className="text-gray-300 hover:text-brand-main transition-colors">
                    Каталог курсов
                </Link>
                <a href="#" className="text-gray-300 hover:text-brand-main transition-colors">Цены</a>
                <a href="#" className="text-gray-300 hover:text-brand-main transition-colors">Контакты</a>
            </div>

            {/* Кнопки справа */}
            <div className="flex items-center gap-6">
                {user ? (
                    <>
                        {/* Ссылка на личный кабинет - ИЗМЕНЕНО НА text-base (16px) */}
                        <Link 
                            to="/my-courses" 
                            className="text-base font-medium text-gray-300 hover:text-brand-main transition-colors hidden sm:block"
                        >
                            Мои курсы
                        </Link>
                        
                        <span className="text-sm font-medium text-gray-400 hidden sm:block">
                            {user.fullName}
                        </span>
                        
                        {/* Кнопка создания курса для авторов/админов */}
                        {(user.role === 'admin' || user.role === 'teacher') && (
                            <Link 
                                to="/courses/new" 
                                className="text-sm font-medium text-brand-main hover:text-white transition-colors"
                            >
                                + Создать курс
                            </Link>
                        )}
                        
                        <button 
                            onClick={handleLogout} 
                            className="border border-gray-600 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-white hover:text-brand-dark transition-colors"
                        >
                            Выйти
                        </button>
                    </>
                ) : (
                    <>
                        <Link 
                            to="/login" 
                            className="text-sm font-bold text-gray-300 hover:text-brand-main transition-colors hidden sm:block"
                        >
                            Вход
                        </Link>
                        <Link 
                            to="/register" 
                            className="bg-brand-main text-brand-dark px-6 py-2.5 rounded-full text-sm font-bold hover:bg-brand-pale transition-colors"
                        >
                            Начать бесплатно
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}