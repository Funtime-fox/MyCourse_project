import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { 
    Plus, Search, LayoutGrid, List, Trash2, Settings, PlayCircle, Eye, Users
} from 'lucide-react';

export default function MyCourses() {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('courses');
    const [viewMode, setViewMode] = useState('grid');

    const isAdmin = user?.role === 'admin';
    const isTeacher = user?.role === 'teacher';
    const isAuthorOrAdmin = isAdmin || isTeacher;

    // Модальное окно
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'info', title: '', message: '', onConfirm: null });
    const showModal = (type, title, message, onConfirm = null) => {
        setModalConfig({ isOpen: true, type, title, message, onConfirm });
    };
    const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

    const loadCourses = () => {
        api.get('/courses/my')
            .then(res => setCourses(res.data))
            .catch(err => {
                console.error(err);
                showModal('error', 'Ошибка', 'Не удалось загрузить список курсов.');
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadCourses();
    }, []);

    const handleDeleteCourse = (courseId, courseTitle) => {
        showModal(
            'confirm',
            'Удаление курса',
            `Вы уверены, что хотите удалить курс "${courseTitle}"? Это действие нельзя отменить.`,
            async () => {
                try {
                    await api.delete(`/courses/${courseId}`);
                    setCourses(courses.filter(c => c.id !== courseId));
                    showModal('success', 'Успех', 'Курс успешно удален.');
                } catch (err) {
                    showModal('error', 'Ошибка', err.response?.data?.message || 'Не удалось удалить курс.');
                }
            }
        );
    };

    const filteredCourses = courses.filter(course => 
        course.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <div className="p-20 text-center text-gray-500">Загрузка...</div>;

    return (
        <div className="w-full min-h-screen bg-[#FBFBFB] font-sans">
            <Modal 
                isOpen={modalConfig.isOpen} 
                onClose={closeModal} 
                onConfirm={modalConfig.onConfirm}
                type={modalConfig.type}
                title={modalConfig.title}
                message={modalConfig.message}
            />

            <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10">
                
                {/* --- ЗАГОЛОВОК И КНОПКИ --- */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <h1 className="text-3xl font-bold text-brand-dark tracking-tight">
                        {isAdmin ? 'Управление платформой' : 'Мои курсы'}
                    </h1>
                    
                    <div className="flex gap-3">
                        {/* Кнопка панели администратора (только для админа) */}
                        {isAdmin && (
                            <button 
                                onClick={() => navigate('/admin/users')}
                                className="bg-white border border-gray-300 text-brand-dark px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                <Users size={18} /> Пользователи
                            </button>
                        )}
                        
                        {/* Кнопка создания курса (для админа и препода) */}
                        {isAuthorOrAdmin && (
                            <button 
                                onClick={() => navigate('/courses/new')}
                                className="bg-brand-main text-brand-dark px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-brand-pale transition-colors shadow-sm"
                            >
                                <Plus size={18} /> Создать курс
                            </button>
                        )}
                    </div>
                </div>

                {/* --- ВКЛАДКИ --- */}
                <div className="flex items-center gap-8 border-b border-gray-200 mb-6 overflow-x-auto">
                    <button 
                        onClick={() => setActiveTab('courses')}
                        className={`pb-3 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'courses' ? 'border-brand-main text-brand-dark' : 'border-transparent text-gray-400 hover:text-brand-dark'}`}
                    >
                        {isAdmin ? 'Все курсы' : 'Курсы'}
                    </button>
                    {isAuthorOrAdmin && (
                        <button 
                            onClick={() => setActiveTab('archived')}
                            className={`pb-3 text-sm font-bold transition-colors border-b-2 whitespace-nowrap ${activeTab === 'archived' ? 'border-brand-main text-brand-dark' : 'border-transparent text-gray-400 hover:text-brand-dark'}`}
                        >
                            Архив
                        </button>
                    )}
                </div>

                {/* --- ПОИСК И ВИД --- */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
                    <div className="relative w-full lg:max-w-md">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Поиск по названию..." 
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-main bg-white"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white">
                            <button 
                                onClick={() => setViewMode('grid')}
                                className={`p-2.5 ${viewMode === 'grid' ? 'bg-brand-dark text-white' : 'text-gray-400 hover:bg-gray-50'}`}
                            >
                                <LayoutGrid size={18} />
                            </button>
                            <button 
                                onClick={() => setViewMode('list')}
                                className={`p-2.5 ${viewMode === 'list' ? 'bg-brand-dark text-white' : 'text-gray-400 hover:bg-gray-50'}`}
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* --- СЕТКА КУРСОВ --- */}
                {filteredCourses.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-gray-300">
                        <h3 className="text-xl font-bold text-brand-dark mb-2">Курсы не найдены</h3>
                        <p className="text-gray-500 mb-6">
                            {isAuthorOrAdmin 
                                ? 'Попробуйте изменить запрос или создайте новый курс.'
                                : 'Вы еще не записались ни на один курс. Перейдите в каталог, чтобы найти что-то интересное.'}
                        </p>
                    </div>
                ) : (
                    <div className={viewMode === 'grid' 
                        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                        : "flex flex-col gap-4"
                    }>
                        {filteredCourses.map(course => (
                            <div 
                                key={course.id} 
                                className={`group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 flex ${viewMode === 'list' ? 'flex-row items-center' : 'flex-col'}`}
                            >
                                {/* Обложка */}
                                <div className={`bg-brand-light relative overflow-hidden ${viewMode === 'list' ? 'w-64 h-40 flex-shrink-0' : 'aspect-[4/3] w-full'}`}>
                                    {course.image_url ? (
                                        <img 
                                            src={course.image_url} 
                                            alt={course.title} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-brand-main">
                                            <PlayCircle size={48} className="opacity-50" />
                                        </div>
                                    )}
                                </div>

                                {/* Контент */}
                                <div className="p-6 flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-lg font-bold text-brand-dark leading-tight mb-2 group-hover:text-brand-main transition-colors line-clamp-2">
                                            {course.title}
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-4">
                                            {isAdmin ? `Автор: ${course.author_name}` : (course.author_name || 'Вы')}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-brand-main"></span>
                                            <span className="text-xs font-bold text-gray-500">Опубликован</span>
                                        </div>
                                        
                                        <div className="flex items-center gap-1">
                                            {/* Кнопка "Просмотр" ведет сразу в уроки */}
                                            <Link 
                                                to={`/courses/${course.id}?view=lessons`} 
                                                className="p-2 text-gray-400 hover:text-brand-dark hover:bg-gray-100 rounded-lg transition-colors" 
                                                title="Просмотр"
                                            >
                                                <Eye size={18} />
                                            </Link>
                                            
                                            {isAuthorOrAdmin && (
                                                <>
                                                    <Link 
                                                        to={`/courses/${course.id}/settings`} 
                                                        className="p-2 text-gray-400 hover:text-brand-dark hover:bg-gray-100 rounded-lg transition-colors" 
                                                        title="Настройки курса"
                                                    >
                                                        <Settings size={18} />
                                                    </Link>
                                                    <button 
                                                        onClick={() => handleDeleteCourse(course.id, course.title)}
                                                        className="p-2 text-gray-400 hover:text-brand-dark hover:bg-gray-100 rounded-lg transition-colors" 
                                                        title="Удалить"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}