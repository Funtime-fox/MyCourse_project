import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function CourseList() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/courses')
            .then(res => setCourses(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="w-full bg-white flex flex-col font-sans">
            
            {/* 1. HERO SECTION (Две колонки) */}
            <section className="w-full max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-32 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <div className="flex flex-col items-start">
                    <span className="text-sm font-bold tracking-widest text-gray-500 uppercase mb-6">
                        — GetCourse
                    </span>
                    {/* Убран font-serif, используется основной шрифт */}
                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tighter text-brand-dark leading-[1.1] mb-6">
                        Платформа для создания и продажи онлайн-курсов
                    </h1>
                    <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-lg leading-relaxed">
                        Создавайте вовлекающие курсы, которые студенты действительно проходят до конца. Все инструменты для запуска вашей онлайн-школы — в одном месте.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                        <Link 
                            to="/register" 
                            className="bg-brand-main text-brand-dark px-8 py-3.5 rounded-full font-bold text-lg hover:bg-brand-pale transition-colors text-center"
                        >
                            Начать бесплатно
                        </Link>
                        <a 
                            href="#courses" 
                            className="border border-gray-300 text-brand-dark px-8 py-3.5 rounded-full font-bold text-lg hover:border-brand-dark transition-colors text-center"
                        >
                            Смотреть курсы
                        </a>
                    </div>
                </div>
                
                {/* Мокап (Ноутбук) */}
                <div className="relative w-full aspect-square lg:aspect-auto lg:h-[600px] bg-gray-100 rounded-2xl overflow-hidden shadow-sm flex items-end justify-center pt-10">
                    {/* Заглушка вместо реальной картинки ноутбука */}
                    <div className="w-[90%] bg-brand-dark rounded-t-xl h-[80%] p-4 flex flex-col relative shadow-2xl">
                        <div className="flex gap-2 mb-4">
                            <div className="w-3 h-3 rounded-full bg-gray-600"></div>
                            <div className="w-3 h-3 rounded-full bg-gray-600"></div>
                            <div className="w-3 h-3 rounded-full bg-gray-600"></div>
                        </div>
                        <div className="flex flex-1 gap-4">
                            <div className="w-1/3 bg-gray-800 rounded-lg p-4 flex flex-col gap-3">
                                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                                <div className="h-4 bg-brand-main/20 rounded w-full mt-4"></div>
                            </div>
                            <div className="w-2/3 bg-gray-800 rounded-lg p-4 flex flex-col gap-4">
                                <div className="h-32 bg-brand-main/10 rounded-lg border border-brand-main/20 flex items-center justify-center">
                                    <span className="text-brand-main font-bold">Видео-урок</span>
                                </div>
                                <div className="h-4 bg-gray-700 rounded w-full"></div>
                                <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. СЕКЦИЯ С ПРЕИМУЩЕСТВАМИ (Серый фон) */}
            <section className="w-full bg-[#F7F7F7] py-24">
                <div className="max-w-7xl mx-auto px-6 lg:px-10">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        {/* Убран font-serif, добавлен font-bold и tracking-tight */}
                        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-brand-dark mb-6">
                            Создавайте курсы, которые удерживают внимание
                        </h2>
                        <p className="text-lg text-gray-600">
                            Вовлеченные студенты проходят курс до конца и возвращаются снова. Мы даем инструменты для создания идеального учебного опыта.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        {/* Левая колонка: Карточка-интерфейс */}
                        <div className="bg-blue-900 rounded-2xl p-6 lg:p-10 shadow-xl">
                            <div className="bg-white rounded-xl p-6">
                                <h3 className="font-bold text-brand-dark text-lg mb-4">Программа курса</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg bg-white">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">1</div>
                                        <div className="flex-1">
                                            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                                            <div className="h-3 bg-gray-100 rounded w-3/4"></div>
                                        </div>
                                        <div className="bg-blue-600 text-white text-xs px-3 py-1 rounded">Начать</div>
                                    </div>
                                    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg bg-gray-50 opacity-70">
                                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">2</div>
                                        <div className="flex-1">
                                            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                                            <div className="h-3 bg-gray-100 rounded w-3/4"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Правая колонка: Текст */}
                        <div className="space-y-10">
                            <div>
                                {/* Убран font-serif */}
                                <h3 className="text-2xl font-bold text-brand-dark mb-3">Обучение на любых устройствах</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    Ваши студенты могут учиться где угодно. Курсы адаптированы для мобильных телефонов, планшетов и компьютеров.
                                </p>
                            </div>
                            <div>
                                {/* Убран font-serif */}
                                <h3 className="text-2xl font-bold text-brand-dark mb-3">Осмысленное вовлечение</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    Мотивируйте студентов и отслеживайте их прогресс с помощью автоматических тестов, сертификатов и геймификации.
                                </p>
                            </div>
                            <div>
                                {/* Убран font-serif */}
                                <h3 className="text-2xl font-bold text-brand-dark mb-3">Инструменты для роста</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    Привлекайте нужную аудиторию с помощью встроенных маркетинговых инструментов, партнерских программ и апселлов.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
}