import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import authBg from '../assets/login_register_background.jpg';

export default function Register() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(email, password, fullName, role);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'Ошибка регистрации');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-white font-sans">
            
            {/* ЛЕВАЯ КОЛОНКА: Форма */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-24 py-12">
                <div className="w-full max-w-md mx-auto">
                    
                    {/* Логотип для мобильных */}
                    <Link to="/" className="lg:hidden flex items-center gap-2 mb-12">
                        <div className="h-8 w-8 rounded bg-brand-main" />
                        <span className="text-xl font-bold tracking-tight text-brand-dark">GetCourse</span>
                    </Link>

                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tighter text-brand-dark mb-4">
                        Создать аккаунт
                    </h1>
                    <p className="text-lg text-gray-500 mb-10">
                        Присоединяйтесь к платформе и начните учиться или создавать курсы.
                    </p>

                    {error && (
                        <div 
                            role="alert" 
                            className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Input
                            label="ФИО"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            autoComplete="name"
                            placeholder="Иван Иванов"
                            required
                        />

                        <Input
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            placeholder="you@example.com"
                            required
                        />

                        <Input
                            label="Пароль"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            placeholder="••••••••"
                            required
                        />

                        {/* Выбор роли */}
                        <div className="mb-5">
                            <label className="block text-sm font-bold text-brand-dark mb-2">
                                Я хочу...
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setRole('student')}
                                    className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all text-center ${
                                        role === 'student' 
                                            ? 'border-brand-main bg-brand-main/10 text-brand-dark' 
                                            : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                                    }`}
                                >
                                    Учиться (Студент)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('teacher')}
                                    className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all text-center ${
                                        role === 'teacher' 
                                            ? 'border-brand-main bg-brand-main/10 text-brand-dark' 
                                            : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                                    }`}
                                >
                                    Преподавать (Автор)
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full !py-4 !text-lg mt-4"
                        >
                            {loading ? 'Создаем аккаунт...' : 'Зарегистрироваться'}
                        </Button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-500">
                        Уже есть аккаунт?{' '}
                        <Link 
                            to="/login" 
                            className="font-bold text-brand-dark hover:text-brand-main transition-colors"
                        >
                            Войти
                        </Link>
                    </div>
                </div>
            </div>

            {/* ПРАВАЯ КОЛОНКА: Картинка на весь экран */}
            <div className="hidden lg:block w-1/2 relative bg-brand-dark">
                <img 
                    src={authBg} 
                    alt="Auth Background" 
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-brand-dark/10 mix-blend-multiply"></div>
            </div>

        </div>
    );
}