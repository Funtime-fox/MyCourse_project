import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, BookOpen, User, ArrowRight } from 'lucide-react';

export default function Catalog() {
    const [courses, setCourses] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);

    // Фильтры
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAuthor, setSelectedAuthor] = useState('all');
    const [priceFilter, setPriceFilter] = useState('all');

    useEffect(() => {
        Promise.all([
            api.get('/courses'),
            api.get('/courses/authors')
        ]).then(([coursesRes, authorsRes]) => {
            setCourses(coursesRes.data);
            setAuthors(authorsRes.data);
        }).catch(err => {
            console.error("Ошибка загрузки каталога:", err);
        }).finally(() => {
            setLoading(false);
        });
    }, []);

    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesAuthor = selectedAuthor === 'all' || course.author_name === selectedAuthor;
        
        let matchesPrice = true;
        if (priceFilter === 'free') matchesPrice = course.price === 0;
        if (priceFilter === 'paid') matchesPrice = course.price > 0;

        return matchesSearch && matchesAuthor && matchesPrice;
    });

    // Палитра цветов для курсов БЕЗ обложки
    const cardStyles = [
        { bg: '#85CED1', text: 'text-gray-900', border: 'border-transparent', btnBg: 'bg-gray-900', btnText: 'text-white', line: 'border-black/10', badgeBg: 'bg-white/40' },
        { bg: '#B7E2E4', text: 'text-gray-900', border: 'border-transparent', btnBg: 'bg-gray-900', btnText: 'text-white', line: 'border-black/10', badgeBg: 'bg-white/40' },
        { bg: '#F3FAFA', text: 'text-gray-900', border: 'border-gray-200', btnBg: 'bg-gray-900', btnText: 'text-white', line: 'border-black/10', badgeBg: 'bg-gray-100' },
        { bg: '#081616', text: 'text-white', border: 'border-transparent', btnBg: 'bg-[#85CED1]', btnText: 'text-gray-900', line: 'border-white/10', badgeBg: 'bg-white/10' },
    ];

    if (loading) return <div className="p-20 text-center text-gray-500 font-medium">Загрузка каталога...</div>;

    return (
        <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-[1600px] mx-auto">
                
                {/* Заголовок и Фильтры */}
                <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-12 border-b border-gray-200 pb-8">
                    <div>
                        <h1 className="text-5xl font-bold text-gray-900 mb-4 tracking-tight">Каталог курсов</h1>
                        <p className="text-xl text-gray-500 max-w-2xl">Найдите идеальный курс для своего развития. Изучайте новые навыки в удобном темпе.</p>
                    </div>

                    {/* Панель фильтров */}
                    <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-200">
                        <div className="relative min-w-[240px]">
                            <input 
                                type="text" 
                                placeholder="Поиск по названию..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-main focus:outline-none text-sm transition-all shadow-sm"
                            />
                            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>

                        <select 
                            value={selectedAuthor}
                            onChange={(e) => setSelectedAuthor(e.target.value)}
                            className="px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-main focus:outline-none text-sm transition-all cursor-pointer shadow-sm min-w-[160px]"
                        >
                            <option value="all">Все авторы</option>
                            {authors.map(author => (
                                <option key={author.id} value={author.full_name}>{author.full_name}</option>
                            ))}
                        </select>

                        <select 
                            value={priceFilter}
                            onChange={(e) => setPriceFilter(e.target.value)}
                            className="px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-main focus:outline-none text-sm transition-all cursor-pointer shadow-sm min-w-[140px]"
                        >
                            <option value="all">Любая цена</option>
                            <option value="free">Бесплатные</option>
                            <option value="paid">Платные</option>
                        </select>
                    </div>
                </div>

                {/* СЕТКА КУРСОВ */}
                {filteredCourses.length === 0 ? (
                    <div className="bg-gray-50 rounded-3xl border border-gray-200 p-20 text-center shadow-sm">
                        <BookOpen size={64} className="mx-auto text-gray-300 mb-6" />
                        <h3 className="text-2xl font-bold text-gray-700 mb-2">Ничего не найдено</h3>
                        <p className="text-gray-500 text-lg">Попробуйте изменить параметры поиска.</p>
                        <button 
                            onClick={() => { setSearchTerm(''); setSelectedAuthor('all'); setPriceFilter('all'); }} 
                            className="mt-8 bg-gray-900 text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors"
                        >
                            Сбросить фильтры
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                        {filteredCourses.map((course, index) => {
                            // Берем стиль из палитры по кругу (для курсов без обложек)
                            const style = cardStyles[index % cardStyles.length];
                            
                            return (
                                <Link 
                                    to={`/courses/${course.id}`} 
                                    key={course.id}
                                    style={{ backgroundColor: course.image_url ? '#081616' : style.bg }}
                                    className={`rounded-[2rem] p-8 lg:p-12 transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between min-h-[450px] relative overflow-hidden group border ${course.image_url ? 'border-transparent shadow-md' : style.border}`}
                                >
                                    {/* ОБЛОЖКА КУРСА (Если загружена) */}
                                    {course.image_url && (
                                        <div className="absolute inset-0 z-0">
                                            <img 
                                                src={course.image_url} 
                                                alt={course.title} 
                                                className="w-full h-full object-cover opacity-60 group-hover:opacity-70 group-hover:scale-105 transition-all duration-700" 
                                            />
                                            {/* Легкая черная вуаль для контраста (без белого градиента) */}
                                            <div className="absolute inset-0 bg-black/30"></div>
                                        </div>
                                    )}

                                    {/* Декоративный элемент на фоне (если нет обложки) */}
                                    {!course.image_url && (
                                        <div className={`absolute -bottom-20 -right-20 opacity-10 pointer-events-none transition-transform duration-700 group-hover:scale-110 group-hover:rotate-12 ${style.text}`}>
                                            <BookOpen size={300} />
                                        </div>
                                    )}

                                    {/* Верхняя часть (Заголовок и Описание) */}
                                    <div className="relative z-10">
                                        <h2 className={`text-4xl lg:text-5xl font-bold mb-6 tracking-tight line-clamp-3 ${course.image_url ? 'text-white' : style.text}`}>
                                            {course.title}
                                        </h2>
                                        <p className={`text-lg lg:text-xl leading-relaxed max-w-lg mb-8 line-clamp-3 ${course.image_url ? 'text-white/80' : style.text} opacity-90`}>
                                            {course.description || 'Описание курса появится позже.'}
                                        </p>
                                        
                                        <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium shadow-md transition-transform group-hover:scale-105 ${course.image_url ? 'bg-white text-gray-900' : `${style.btnBg} ${style.btnText}`}`}>
                                            Перейти к курсу <ArrowRight size={18} />
                                        </div>
                                    </div>

                                    {/* Нижняя часть (Автор и Цена) */}
                                    <div className={`relative z-10 flex items-center justify-between mt-12 pt-6 border-t ${course.image_url ? 'border-white/20' : style.line}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 backdrop-blur-sm rounded-full flex items-center justify-center border border-black/5 shadow-sm ${course.image_url ? 'bg-white/20 border-white/10' : style.badgeBg}`}>
                                                <User size={18} className={course.image_url ? 'text-white' : style.text} />
                                            </div>
                                            <span className={`font-semibold ${course.image_url ? 'text-white' : style.text}`}>
                                                {course.author_name}
                                            </span>
                                        </div>
                                        <div className={`backdrop-blur-md px-5 py-2 rounded-xl font-bold text-lg shadow-sm ${course.image_url ? 'bg-white/20 border border-white/10 text-white' : `${style.badgeBg} ${style.text}`}`}>
                                            {course.price > 0 ? `${course.price} ${course.currency || '₽'}` : 'Бесплатно'}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}