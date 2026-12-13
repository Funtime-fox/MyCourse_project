import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
// Импортируем картинку из папки assets
import authBg from '../assets/login_register_background.jpg';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Ошибка входа');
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
                        Войдите в аккаунт
                    </h1>
                    <p className="text-lg text-gray-500 mb-10">
                        Продолжите обучение с того места, где остановились.
                    </p>

                    {error && (
                        <div 
                            role="alert" 
                            className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            placeholder="you@example.com"
                            required
                        />

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label htmlFor="password" className="text-sm font-bold text-brand-dark">
                                    Пароль
                                </label>
                                <Link 
                                    to="/forgot-password" 
                                    className="text-sm font-medium text-brand-main hover:text-brand-dark transition-colors"
                                >
                                    Забыли пароль?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full !py-4 !text-lg mt-4"
                        >
                            {loading ? 'Входим...' : 'Войти'}
                        </Button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-gray-100 text-center text-sm text-gray-500">
                        Нет аккаунта?{' '}
                        <Link 
                            to="/register" 
                            className="font-bold text-brand-dark hover:text-brand-main transition-colors"
                        >
                            Создать бесплатно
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
                {/* Легкое затемнение, чтобы картинка не была слишком яркой (опционально) */}
                <div className="absolute inset-0 bg-brand-dark/10 mix-blend-multiply"></div>
            </div>

        </div>
    );
}