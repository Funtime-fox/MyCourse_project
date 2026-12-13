import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Button from '../components/Button';

export default function EditLesson() {
    const { id, lessonId } = useParams(); // id курса, lessonId урока
    const navigate = useNavigate();

    const [lesson, setLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Данные формы
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [videoUrl, setVideoUrl] = useState('');

    useEffect(() => {
        api.get(`/courses/lessons/${lessonId}`)
            .then(res => {
                setLesson(res.data);
                setTitle(res.data.title);
                setContent(res.data.content || '');
                setVideoUrl(res.data.video_url || '');
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [lessonId]);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put(`/courses/lessons/${lessonId}`, {
                title,
                content,
                videoUrl
            });
            navigate(`/courses/${id}/edit`); // Возвращаемся к редактированию курса
        } catch (err) {
            alert('Ошибка сохранения урока');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-20 text-center text-gray-500">Загрузка...</div>;
    if (!lesson) return <div className="p-20 text-center text-gray-500">Урок не найден</div>;

    return (
        <div className="w-full max-w-6xl mx-auto px-6 py-12 font-sans bg-[#FBFBFB] min-h-screen">
            {/* Заголовок страницы */}
            <h1 className="text-4xl font-bold tracking-tight text-brand-dark mb-8">Edit lesson</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* ЛЕВАЯ КОЛОНКА: Контент (2/3 ширины) */}
                <div className="lg:col-span-2">
                    <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        {/* Название урока */}
                        <div className="p-6 border-b border-gray-100">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="text-2xl font-bold text-brand-dark w-full focus:outline-none placeholder-gray-300"
                                placeholder="Название урока"
                                required
                            />
                        </div>

                        {/* Превью видео (как на скрине) */}
                        <div className="relative aspect-video bg-black flex items-center justify-center group cursor-pointer">
                            {videoUrl ? (
                                <iframe 
                                    src={videoUrl.replace('watch?v=', 'embed/')} 
                                    className="w-full h-full pointer-events-none"
                                    title="Video Preview"
                                ></iframe>
                            ) : (
                                <div className="text-gray-400 flex flex-col items-center">
                                    <span className="text-4xl mb-2">▶</span>
                                    <span className="text-sm">Добавьте ссылку на видео ниже</span>
                                </div>
                            )}
                            {/* Оверлей для визуального эффекта */}
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                        </div>

                        {/* Текст урока */}
                        <div className="p-6">
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Начните писать текст урока..."
                                className="w-full h-64 text-gray-600 leading-relaxed focus:outline-none resize-none"
                            ></textarea>
                        </div>

                        {/* Кнопка сохранения (внизу слева) */}
                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
                            <Button type="submit" disabled={saving} className="!py-2.5 !px-6">
                                {saving ? 'Сохранение...' : 'Сохранить изменения'}
                            </Button>
                        </div>
                    </form>
                </div>

                {/* ПРАВАЯ КОЛОНКА: Настройки (Options) */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
                        <h2 className="text-lg font-bold text-brand-dark mb-6">Options</h2>

                        {/* Ссылка на видео */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Видео (URL)</label>
                            <input
                                type="text"
                                value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                placeholder="https://youtube.com/watch?v=..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-main focus:outline-none"
                            />
                        </div>

                        {/* Заглушки для остальных опций (как на скрине) */}
                        <div className="space-y-4 mb-8 opacity-50 pointer-events-none">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50">
                                    <option>≡ (Text)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
                                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50">
                                    <option>Visible</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Store preview</label>
                                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50">
                                    <option>Enabled</option>
                                </select>
                            </div>
                        </div>

                        <hr className="border-gray-100 mb-4" />

                        {/* Кнопки внизу */}
                        <div className="space-y-3">
                            <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-dark transition-colors">
                                <span>👁</span> Preview lesson
                            </button>
                            <button className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors">
                                <span>🗑</span> Delete lesson...
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}