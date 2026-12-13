import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Modal from '../components/Modal';
import Button from '../components/Button';
import { ChevronLeft, Upload, Image as ImageIcon, Save, Trash2, Archive } from 'lucide-react';

export default function CourseSettings() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    
    const [form, setForm] = useState({
        title: '',
        description: '',
        price: 0,
        imageUrl: '',
        isArchived: false
    });

    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'info', title: '', message: '', onConfirm: null });
    const showModal = (type, title, message, onConfirm = null) => {
        setModalConfig({ isOpen: true, type, title, message, onConfirm });
    };
    const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

    useEffect(() => {
        api.get(`/courses/${id}`)
            .then(res => {
                setForm({
                    title: res.data.title || '',
                    description: res.data.description || '',
                    price: res.data.price || 0,
                    imageUrl: res.data.image_url || '',
                    isArchived: res.data.is_archived || false
                });
            })
            .catch(err => {
                showModal('error', 'Ошибка', 'Не удалось загрузить данные курса.');
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            showModal('error', 'Файл слишком большой', 'Максимальный размер 5 МБ.');
            return;
        }

        setUploadingImage(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/courses/upload-file', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setForm(prev => ({ ...prev, imageUrl: res.data.fileUrl }));
        } catch (err) {
            showModal('error', 'Ошибка загрузки', 'Не удалось загрузить обложку.');
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            showModal('error', 'Внимание', 'Название курса не может быть пустым.');
            return;
        }

        setSaving(true);
        try {
            await api.put(`/courses/${id}`, form);
            showModal('success', 'Успех', 'Настройки курса сохранены!', () => {
                navigate('/my-courses');
            });
        } catch (err) {
            showModal('error', 'Ошибка', err.response?.data?.message || 'Не удалось сохранить настройки.');
        } finally {
            setSaving(false);
        }
    };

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

            <div className="w-full max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
                <Link to="/my-courses" className="inline-flex items-center text-gray-500 hover:text-brand-dark mb-6 transition-colors text-sm font-medium">
                    <ChevronLeft size={16} className="mr-1" /> Назад к курсам
                </Link>

                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-brand-dark tracking-tight">Настройки курса</h1>
                    <p className="text-lg text-gray-500 mt-2">Измените основную информацию о вашем курсе.</p>
                </div>

                <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    
                    {/* Обложка (Увеличенный блок) */}
                    <div className="p-8 md:p-12 border-b border-gray-100">
                        <label className="block text-xl font-bold text-brand-dark mb-6">Обложка курса</label>
                        
                        <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-12">
                            <div className="w-full lg:w-[480px] aspect-video bg-brand-light rounded-2xl overflow-hidden border border-gray-200 relative group flex-shrink-0 shadow-sm">
                                {form.imageUrl ? (
                                    <>
                                        <img src={form.imageUrl} alt="Обложка" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-brand-dark/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                type="button"
                                                onClick={() => setForm(prev => ({ ...prev, imageUrl: '' }))}
                                                className="bg-white text-brand-dark p-3 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors shadow-lg"
                                                title="Удалить обложку"
                                            >
                                                <Trash2 size={28} />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                                        <ImageIcon size={48} className="text-brand-main opacity-50 mb-3" />
                                        <span className="text-sm font-medium">Нет обложки</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col justify-center h-full pt-2">
                                <div className="relative inline-block mb-4">
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={handleImageUpload} 
                                        disabled={uploadingImage}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                                    />
                                    <Button type="button" variant="secondary" className="!py-3 !px-6 !text-lg">
                                        <Upload size={20} className="inline mr-2" /> 
                                        {uploadingImage ? 'Загрузка...' : 'Загрузить новую'}
                                    </Button>
                                </div>
                                <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
                                    Рекомендуемый размер: 1280x720.<br/>Форматы: JPG или PNG до 5 МБ.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Основная информация */}
                    <div className="p-8 space-y-8">
                        <div>
                            <label className="block text-xl font-bold text-brand-dark mb-3">Название курса</label>
                            <input 
                                type="text" 
                                value={form.title} 
                                onChange={e => setForm({ ...form, title: e.target.value })} 
                                className="w-full px-5 py-4 border border-gray-300 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-brand-main bg-white" 
                                required 
                            />
                        </div>

                        <div>
                            <label className="block text-xl font-bold text-brand-dark mb-3">Описание курса</label>
                            <textarea 
                                value={form.description} 
                                onChange={e => setForm({ ...form, description: e.target.value })} 
                                className="w-full px-5 py-4 border border-gray-300 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-brand-main resize-none h-40 bg-white" 
                            />
                        </div>

                        <div>
                            <label className="block text-xl font-bold text-brand-dark mb-3">Стоимость (₽)</label>
                            <input 
                                type="number" 
                                min="0"
                                value={form.price} 
                                onChange={e => setForm({ ...form, price: Number(e.target.value) })} 
                                className="w-full px-5 py-4 border border-gray-300 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-brand-main bg-white" 
                            />
                            <p className="text-sm text-gray-500 mt-3">Укажите 0, если курс бесплатный.</p>
                        </div>

                        {/* Секция архивации */}
                        <div className="pt-6 border-t border-gray-100">
                            <div className="flex items-center justify-between p-6 bg-brand-light rounded-xl border border-brand-pale">
                                <div className="flex items-center gap-4">
                                    <Archive size={28} className="text-brand-dark" />
                                    <div>
                                        <p className="text-xl font-bold text-brand-dark mb-1">Архивировать курс</p>
                                        <p className="text-sm text-gray-600">Студенты не увидят курс в каталоге, но данные сохранятся.</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        className="sr-only peer" 
                                        checked={form.isArchived}
                                        onChange={(e) => setForm({ ...form, isArchived: e.target.checked })}
                                    />
                                    <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-brand-main"></div>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Футер формы */}
                    <div className="p-8 bg-gray-50 border-t border-gray-200 flex justify-end gap-4">
                        <Button type="button" variant="secondary" onClick={() => navigate('/my-courses')} className="!px-8 !py-3 !text-lg">
                            Отмена
                        </Button>
                        <Button type="submit" disabled={saving || uploadingImage} className="!px-10 !py-3 !text-lg">
                            <Save size={20} className="inline mr-2" />
                            {saving ? 'Сохранение...' : 'Сохранить'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}