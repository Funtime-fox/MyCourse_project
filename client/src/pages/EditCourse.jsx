import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import Button from '../components/Button';

export default function EditCourse() {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);

    // Состояния для добавления модуля
    const [newModuleTitle, setNewModuleTitle] = useState('');
    
    // Состояния для добавления урока (привязка к конкретному модулю)
    const [addingLessonTo, setAddingLessonTo] = useState(null);
    const [lessonData, setLessonData] = useState({ title: '', content: '', videoUrl: '' });

    const loadCourse = () => {
        api.get(`/courses/${id}`)
            .then(res => setCourse(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadCourse();
    }, [id]);

    const handleAddModule = async (e) => {
        e.preventDefault();
        if (!newModuleTitle.trim()) return;
        try {
            await api.post(`/courses/${id}/modules`, { title: newModuleTitle });
            setNewModuleTitle('');
            loadCourse(); // Перезагружаем структуру, чтобы увидеть новый модуль
        } catch (err) {
            alert('Ошибка добавления модуля');
        }
    };

    const handleAddLesson = async (e, moduleId) => {
        e.preventDefault();
        if (!lessonData.title.trim()) return;
        
        try {
            await api.post(`/courses/${id}/lessons`, {
                moduleId: moduleId,
                title: lessonData.title,
                content: lessonData.content,
                videoUrl: lessonData.videoUrl
            });
            setAddingLessonTo(null);
            setLessonData({ title: '', content: '', videoUrl: '' });
            loadCourse();
        } catch (err) {
            alert('Ошибка добавления урока');
        }
    };

    if (loading) return <div className="p-20 text-center text-gray-500">Загрузка...</div>;
    if (!course) return <div className="p-20 text-center text-gray-500">Курс не найден</div>;

    return (
        <div className="w-full max-w-5xl mx-auto px-6 py-12 font-sans">
            
            {/* Шапка страницы */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div>
                    <Link to="/my-courses" className="text-sm text-gray-500 hover:text-brand-dark mb-2 inline-block">
                        ← Назад к моим курсам
                    </Link>
                    <h1 className="text-3xl font-bold text-brand-dark mb-2">Редактирование: {course.title}</h1>
                    <p className="text-gray-500">Управляйте структурой курса, добавляйте модули и уроки.</p>
                </div>
                <div className="flex gap-4">
                    <Link to={`/courses/${id}`} className="px-5 py-2.5 border border-gray-300 rounded-full text-sm font-bold text-brand-dark hover:bg-gray-50 transition-colors">
                        Посмотреть как студент
                    </Link>
                </div>
            </div>

            {/* Форма добавления модуля */}
            <form onSubmit={handleAddModule} className="flex flex-col sm:flex-row gap-3 mb-10 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <input 
                    type="text" 
                    placeholder="Название нового модуля (например: Неделя 1)" 
                    value={newModuleTitle}
                    onChange={e => setNewModuleTitle(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-main"
                />
                <Button type="submit" variant="primary" className="whitespace-nowrap">
                    + Добавить модуль
                </Button>
            </form>

            {/* Список модулей */}
            <div className="space-y-6">
                {course.modules?.map((module, index) => (
                    <div key={module.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                        
                        {/* Шапка модуля */}
                        <div className="bg-[#F7F7F7] px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-brand-dark flex items-center gap-3">
                                <span className="text-gray-400 text-sm font-normal">Модуль {index + 1}</span>
                                {module.title}
                            </h3>
                            <button 
                                onClick={() => setAddingLessonTo(module.id)}
                                className="text-sm font-bold text-brand-main hover:text-brand-dark transition-colors"
                            >
                                + Добавить урок
                            </button>
                        </div>

                        {/* Список уроков */}
                        <div className="p-6 space-y-3">
                            {module.lessons.length === 0 ? (
                                <p className="text-gray-400 text-sm italic py-2">В этом модуле пока нет уроков.</p>
                            ) : (
                                module.lessons.map((lesson) => (
                                    <div key={lesson.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <span className="text-gray-400 text-lg">≡</span>
                                            <span className="font-medium text-gray-700">{lesson.title}</span>
                                        </div>
                                        <Link 
                                            to={`/courses/${id}/lessons/${lesson.id}/edit`} 
                                            className="text-sm font-medium text-gray-400 group-hover:text-brand-main transition-colors"
                                        >
                                            Редактировать
                                        </Link>
                                    </div>
                                ))
                            )}

                            {/* Форма добавления урока (появляется при клике) */}
                            {addingLessonTo === module.id && (
                                <form onSubmit={(e) => handleAddLesson(e, module.id)} className="mt-4 p-5 border border-brand-main/30 bg-brand-light/20 rounded-xl space-y-3 animate-fade-in">
                                    <h4 className="font-bold text-sm text-brand-dark mb-2">Новый урок</h4>
                                    <input 
                                        type="text" 
                                        placeholder="Название урока"
                                        value={lessonData.title}
                                        onChange={e => setLessonData({...lessonData, title: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-main text-sm"
                                        required
                                    />
                                    <input 
                                        type="text" 
                                        placeholder="Ссылка на видео (YouTube)"
                                        value={lessonData.videoUrl}
                                        onChange={e => setLessonData({...lessonData, videoUrl: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-main text-sm"
                                    />
                                    <textarea 
                                        placeholder="Текстовое описание урока"
                                        value={lessonData.content}
                                        onChange={e => setLessonData({...lessonData, content: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-main resize-none text-sm"
                                        rows="3"
                                    ></textarea>
                                    <div className="flex gap-2 justify-end pt-2">
                                        <button 
                                            type="button" 
                                            onClick={() => { setAddingLessonTo(null); setLessonData({ title: '', content: '', videoUrl: '' }); }} 
                                            className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700"
                                        >
                                            Отмена
                                        </button>
                                        <Button type="submit" className="!py-2 !px-5 !text-sm">
                                            Сохранить
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}