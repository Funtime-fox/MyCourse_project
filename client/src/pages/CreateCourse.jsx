import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ChevronLeft, ArrowRight, BookOpen, Image as ImageIcon, DollarSign, Type, Upload, X } from 'lucide-react';

export default function CreateCourse() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [error, setError] = useState('');
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: 0,
        currency: 'RUB', // По умолчанию рубли
        imageUrl: ''
    });

    // Функция загрузки обложки с компьютера
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Проверка размера (макс 5 МБ)
        if (file.size > 5 * 1024 * 1024) {
            alert('Файл слишком большой (макс. 5 МБ)');
            return;
        }

        setUploadingImage(true);
        const uploadData = new FormData();
        uploadData.append('file', file);

        try {
            const res = await api.post('/courses/upload-file', uploadData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            // Сохраняем полученный URL в форму
            setFormData(prev => ({ ...prev, imageUrl: res.data.fileUrl }));
        } catch (err) {
            alert('Ошибка загрузки обложки: ' + (err.response?.data?.message || err.message));
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            setError('Название курса обязательно');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await api.post('/courses', formData);
            navigate('/my-courses');
        } catch (err) {
            setError(err.response?.data?.message || 'Ошибка при создании курса');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FBFBFB] py-12 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-[1200px] mx-auto">
                
                {/* Навигация */}
                <div className="mb-8">
                    <Link to="/my-courses" className="inline-flex items-center gap-2 text-gray-500 hover:text-brand-dark font-medium transition-colors">
                        <ChevronLeft size={20} /> Назад в кабинет
                    </Link>
                </div>

                {/* Заголовок */}
                <div className="mb-12 text-center md:text-left">
                    <h1 className="text-5xl font-bold text-gray-900 mb-4 tracking-tight">Создание нового курса</h1>
                    <p className="text-xl text-gray-500 max-w-2xl">
                        Заполните основную информацию. Вы всегда сможете добавить модули, уроки и тесты позже.
                    </p>
                </div>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* ЛЕВАЯ КОЛОНКА: Основные поля (7 колонок) */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="bg-white p-8 sm:p-10 rounded-[2rem] border border-gray-200 shadow-sm">
                            
                            {/* Название */}
                            <div className="mb-8">
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
                                    <Type size={18} className="text-brand-main" />
                                    Название курса
                                </label>
                                <input 
                                    type="text" 
                                    value={formData.title}
                                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                                    placeholder="Например: Основы веб-разработки"
                                    className="w-full text-2xl font-bold px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-main focus:outline-none transition-all placeholder:font-normal placeholder:text-gray-400"
                                    required
                                />
                            </div>

                            {/* Описание */}
                            <div>
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
                                    <BookOpen size={18} className="text-brand-main" />
                                    Описание
                                </label>
                                <textarea 
                                    value={formData.description}
                                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    placeholder="Расскажите, о чем этот курс, для кого он и какие навыки получит студент..."
                                    className="w-full h-48 px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-main focus:outline-none transition-all text-lg leading-relaxed resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* ПРАВАЯ КОЛОНКА: Настройки (5 колонок) */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-white p-8 sm:p-10 rounded-[2rem] border border-gray-200 shadow-sm sticky top-6">
                            
                            {/* Цена и Валюта */}
                            <div className="mb-8">
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
                                    <DollarSign size={18} className="text-brand-main" />
                                    Стоимость
                                </label>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <input 
                                            type="number" 
                                            min="0"
                                            value={formData.price}
                                            onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                                            className="w-full text-xl font-bold pl-4 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-main focus:outline-none transition-all"
                                        />
                                    </div>
                                    
                                    {/* Выбор валюты */}
                                    <select
                                        value={formData.currency}
                                        onChange={(e) => setFormData({...formData, currency: e.target.value})}
                                        className="w-28 px-3 py-4 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-700 focus:ring-2 focus:ring-brand-main focus:outline-none cursor-pointer"
                                    >
                                        <option value="RUB">₽ RUB</option>
                                        <option value="USD">$ USD</option>
                                        <option value="EUR">€ EUR</option>
                                    </select>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">Введите 0, чтобы сделать курс бесплатным.</p>
                            </div>

                            {/* Обложка */}
                            <div className="mb-8">
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">
                                    <ImageIcon size={18} className="text-brand-main" />
                                    Обложка курса
                                </label>
                                
                                {/* Блок загрузки */}
                                {!formData.imageUrl ? (
                                    <div className="relative group">
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            onChange={handleImageUpload} 
                                            disabled={uploadingImage} 
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                                        />
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center transition-colors group-hover:bg-gray-50 group-hover:border-brand-main bg-gray-50/50">
                                            {uploadingImage ? (
                                                <div className="text-brand-main font-medium animate-pulse">Загрузка файла...</div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center text-gray-500">
                                                    <Upload size={28} className="mb-3 text-brand-main" />
                                                    <span className="font-medium text-gray-700">Нажмите, чтобы загрузить</span>
                                                    <span className="text-xs mt-1">PNG, JPG до 5 МБ</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="relative aspect-video rounded-xl overflow-hidden border border-gray-200 group">
                                        <img src={formData.imageUrl} alt="Превью" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button 
                                                onClick={() => setFormData(prev => ({...prev, imageUrl: ''}))}
                                                className="bg-white text-red-500 p-2 rounded-full hover:bg-red-50 transition-colors shadow-lg"
                                                title="Удалить обложку"
                                            >
                                                <X size={20} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Кнопка отправки */}
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                            >
                                {loading ? 'Создание...' : 'Опубликовать курс'} <ArrowRight size={20} />
                            </button>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
}