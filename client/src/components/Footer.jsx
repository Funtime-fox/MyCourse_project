import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="w-full bg-brand-dark text-white pt-20 pb-10 px-6 lg:px-10">
            <div className="max-w-7xl mx-auto">
                
                {/* Верхняя часть футера (Колонки) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-20">
                    
                    {/* Логотип и копирайт */}
                    <div className="lg:col-span-1">
                        <Link to="/" className="text-3xl font-black tracking-tight text-white mb-4 block">
                            YourCourse
                        </Link>
                        <p className="text-sm text-gray-400">
                            © {new Date().getFullYear()} MyCourse Labs, Inc.
                        </p>
                    </div>

                    {/* Ссылки 1 */}
                    <div>
                        <h4 className="font-bold text-lg mb-6">Возможности</h4>
                        <ul className="space-y-4 text-sm text-gray-300">
                            <li><a href="#" className="hover:text-white transition-colors">Онлайн-курсы</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Цифровые продукты</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Коучинг</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Сообщество</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">События</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Конструктор сайтов</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Email-маркетинг</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Интернет-магазин</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Все функции</a></li>
                        </ul>
                    </div>

                    {/* Ссылки 2 */}
                    <div>
                        <h4 className="font-bold text-lg mb-6">Ресурсы</h4>
                        <ul className="space-y-4 text-sm text-gray-300">
                            <li><a href="#" className="hover:text-white transition-colors">Авторам</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Блог</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Живые демо</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Альтернативы</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Интеграции</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Обновления</a></li>
                        </ul>
                    </div>

                    {/* Ссылки 3 */}
                    <div>
                        <h4 className="font-bold text-lg mb-6">Компания</h4>
                        <ul className="space-y-4 text-sm text-gray-300">
                            <li><a href="#" className="hover:text-white transition-colors">О нас</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Цены</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Партнерская программа</a></li>
                        </ul>
                    </div>

                    {/* Ссылки 4 */}
                    <div>
                        <h4 className="font-bold text-lg mb-6">Поддержка</h4>
                        <ul className="space-y-4 text-sm text-gray-300">
                            <li><a href="#" className="hover:text-white transition-colors">Справочный центр</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Связаться с нами</a></li>
                        </ul>
                    </div>
                </div>

                {/* Нижняя часть футера */}
                <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-gray-800">
                    
                    {/* Социальные сети (заглушки в виде текста/иконок) */}
                    <div className="flex items-center gap-6 mb-6 md:mb-0 text-gray-400">
                        <a href="#" className="hover:text-white transition-colors font-bold text-lg">in</a>
                        <a href="#" className="hover:text-white transition-colors font-bold text-lg">X</a>
                        <a href="#" className="hover:text-white transition-colors font-bold text-lg">▶</a>
                        <a href="#" className="hover:text-white transition-colors font-bold text-lg">ig</a>
                        <a href="#" className="hover:text-white transition-colors font-bold text-lg">f</a>
                    </div>

                    {/* Юридическая информация */}
                    <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
                        <a href="#" className="hover:text-white transition-colors">Политика конфиденциальности</a>
                        <a href="#" className="hover:text-white transition-colors">Условия использования</a>
                        <a href="#" className="hover:text-white transition-colors">Допустимое использование</a>
                        <a href="#" className="hover:text-white transition-colors">Настройки Cookie</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}