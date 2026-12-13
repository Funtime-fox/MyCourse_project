import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import LandingPage from '../components/LandingPage';
import Modal from '../components/Modal';
import { 
    Plus, ChevronLeft, Video, Settings, Menu, ChevronRight, 
    ChevronDown, X, Trash2, CheckCircle2, Download, Save, 
    Upload, Play, FileText, HelpCircle, Search
} from 'lucide-react';

export default function CourseDetail() {
    const { id } = useParams();
    const [searchParams] = useSearchParams(); // <-- Хук для чтения параметров URL
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeLesson, setActiveLesson] = useState(null);
    const [enrolling, setEnrolling] = useState(false);
    const [expandedModules, setExpandedModules] = useState({});
    const [completedLessons, setCompletedLessons] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [deleting, setDeleting] = useState(false);

    // Модальное окно
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'info', title: '', message: '', onConfirm: null });
    const showModal = (type, title, message, onConfirm = null) => {
        setModalConfig({ isOpen: true, type, title, message, onConfirm });
    };
    const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

    // Определяем режим по умолчанию (если в ссылке есть ?view=lessons, то уроки)
    const initialViewMode = searchParams.get('view') === 'lessons' ? 'lessons' : 'landing_view';
    const [viewMode, setViewMode] = useState(initialViewMode);
    
    // Конфиг лендинга
    const [landingConfig, setLandingConfig] = useState({ 
        blocks: [], 
        colors: { primary: '#85CED1', accent: '#000000', text: '#ffffff' } 
    });
    const [activeBlockIndex, setActiveBlockIndex] = useState(null);
    const [uploadingBgImage, setUploadingBgImage] = useState(false);

    // Состояния для модулей
    const [isAddingModule, setIsAddingModule] = useState(false);
    const [newModuleTitle, setNewModuleTitle] = useState('');
    const [openMenuModuleId, setOpenMenuModuleId] = useState(null);

    // Состояния для редактирования урока
    const [editingLessonId, setEditingLessonId] = useState(null); 
    const [lessonForm, setLessonForm] = useState({ 
        title: '', type: 'video', content: '', videoUrl: '', thumbnailUrl: '',
        testData: [], passingScore: 70, attachmentUrl: ''
    });

    const [uploadingVideo, setUploadingVideo] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingAttachment, setUploadingAttachment] = useState(false);
    const [savingLesson, setSavingLesson] = useState(false);

    // Состояния для тестов
    const [testAnswers, setTestAnswers] = useState({});
    const [testResult, setTestResult] = useState(null);

    const loadCourse = () => {
        api.get(`/courses/${id}`)
            .then(res => {
                setCourse(res.data);
                
                if (res.data.landing_config) {
                    const config = typeof res.data.landing_config === 'string' 
                        ? JSON.parse(res.data.landing_config) 
                        : res.data.landing_config;
                    setLandingConfig(config);
                } else {
                    setLandingConfig({
                        colors: { primary: '#85CED1', accent: '#000000', text: '#ffffff' },
                        blocks: [
                            { type: 'hero', title: res.data.title, subtitle: res.data.description || 'Описание', image: res.data.image_url || '' },
                            { type: 'features', title: 'Для кого этот курс?', items: ['Доступ навсегда', 'Практические задания', 'Поддержка автора'] }
                        ]
                    });
                }

                if (res.data.modules) {
                    const initialExpanded = {};
                    res.data.modules.forEach(m => { initialExpanded[m.id] = true; });
                    setExpandedModules(initialExpanded);
                }
                if (!editingLessonId && res.data.modules && res.data.modules.length > 0) {
                    const firstMod = res.data.modules.find(m => m.lessons && m.lessons.length > 0);
                    if (firstMod && !activeLesson) setActiveLesson(firstMod.lessons[0]);
                }
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => { loadCourse(); }, [id]);

    useEffect(() => {
        setTestAnswers({});
        setTestResult(null);
    }, [activeLesson]);

    const toggleModule = (moduleId) => {
        setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
        setOpenMenuModuleId(null); 
    };

    const handleEnterCourse = () => {
        if (!user) {
            navigate('/login');
        } else {
            setViewMode('lessons');
        }
    };

    const handleCompleteLesson = () => {
        if (!activeLesson) return;
        if (!completedLessons.includes(activeLesson.id)) {
            setCompletedLessons([...completedLessons, activeLesson.id]);
        }
        
        const allLessons = course.modules.flatMap(m => m.lessons);
        const currentIndex = allLessons.findIndex(l => l.id === activeLesson.id);
        if (currentIndex !== -1 && currentIndex < allLessons.length - 1) {
            setActiveLesson(allLessons[currentIndex + 1]);
        } else {
            showModal('success', 'Курс завершен!', 'Поздравляем! Вы успешно прошли весь курс.');
        }
    };

    const totalLessons = course?.modules?.reduce((acc, m) => acc + m.lessons.length, 0) || 0;
    const progressPercent = totalLessons === 0 ? 0 : Math.round((completedLessons.length / totalLessons) * 100);

    const getLessonIcon = (type) => {
        if (type === 'test') return <HelpCircle size={14} className="text-brand-main" />;
        if (type === 'homework') return <FileText size={14} className="text-brand-dark" />;
        return <Video size={14} className="text-gray-400" />;
    };

    const filteredModules = course?.modules?.map(module => ({
        ...module,
        lessons: module.lessons.filter(l => l.title.toLowerCase().includes(searchQuery.toLowerCase()))
    }));

    const handleEnroll = async () => {
        if (!user) { navigate('/login'); return; }
        
        setEnrolling(true);
        try {
            await api.post(`/courses/${id}/enroll`);
            setViewMode('lessons');
            window.location.reload();
        } catch (err) { showModal('error', 'Ошибка записи', err.response?.data?.message || 'Не удалось записаться на курс.'); } 
        finally { setEnrolling(false); }
    };

    const handleDeleteCourse = () => {
        showModal(
            'confirm', 
            'Удаление курса', 
            'Вы уверены, что хотите удалить этот курс? Это действие нельзя отменить.', 
            async () => {
                setDeleting(true);
                try {
                    await api.delete(`/courses/${id}`);
                    navigate('/my-courses');
                } catch (err) {
                    showModal('error', 'Ошибка', err.response?.data?.message || 'Не удалось удалить курс.');
                    setDeleting(false);
                }
            }
        );
    };

    // --- ВИЗУАЛЬНЫЙ РЕДАКТОР (LANDING EDIT) ---
    const handleSaveLanding = async () => {
        try {
            await api.put(`/courses/${id}/landing`, { landingConfig });
            showModal('success', 'Успех', 'Дизайн курса успешно сохранен!');
            setViewMode('landing_view');
            setActiveBlockIndex(null);
        } catch (err) {
            showModal('error', 'Ошибка', 'Не удалось сохранить дизайн.');
        }
    };

    const handleInlineUpdate = (blockIndex, path, newValue) => {
        const newBlocks = [...landingConfig.blocks];
        const block = { ...newBlocks[blockIndex] };
        
        const keys = path.split('.'); 
        let current = block;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!isNaN(key)) current = current[Number(key)];
            else current = current[key];
        }
        const lastKey = keys[keys.length - 1];
        if (!isNaN(lastKey)) current[Number(lastKey)] = newValue;
        else current[lastKey] = newValue;

        newBlocks[blockIndex] = block;
        setLandingConfig({ ...landingConfig, blocks: newBlocks });
    };

    const handleBgImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            showModal('error', 'Файл слишком большой', 'Максимальный размер файла — 5 МБ.');
            return;
        }

        setUploadingBgImage(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/courses/upload-file', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            const nb = [...landingConfig.blocks];
            nb[activeBlockIndex].styles = { ...nb[activeBlockIndex].styles, bgImage: res.data.fileUrl };
            setLandingConfig({ ...landingConfig, blocks: nb });
        } catch (err) {
            showModal('error', 'Ошибка загрузки', err.response?.data?.message || 'Не удалось загрузить картинку.');
        } finally {
            setUploadingBgImage(false);
        }
    };

    const addBlockFromPreview = (type) => {
        let newBlock = { type };
        if (type === 'hero') newBlock = { type: 'hero', title: 'Новый заголовок', subtitle: 'Описание', image: '' };
        if (type === 'features') newBlock = { type: 'features', title: 'Заголовок', items: ['Первый пункт'] };
        if (type === 'banner') newBlock = { type: 'banner', title: 'Текст баннера', image: '' };
        if (type === 'why') newBlock = { type: 'why', title: 'Почему мы?', background: '', items: [{ title: 'Пункт 1', text: 'Описание' }, { title: 'Пункт 2', text: 'Описание' }, { title: 'Пункт 3', text: 'Описание' }] };
        if (type === 'pricing') newBlock = { type: 'pricing', title: 'Тарифы', subtitle: 'Выберите план', plans: [{ name: 'Базовый', features: ['Доступ'], badge: '' }] };
        if (type === 'faq') newBlock = { type: 'faq', items: [{ question: 'Вопрос?', answer: 'Ответ.' }] };
        if (type === 'program') newBlock = { type: 'program', title: 'Программа', items: ['Модуль 1'] };
        
        setLandingConfig({ ...landingConfig, blocks: [...landingConfig.blocks, newBlock] });
        setActiveBlockIndex(landingConfig.blocks.length);
    };

    // --- МОДУЛИ И УРОКИ ---
    const handleAddModule = async (e) => {
        e.preventDefault();
        if (!newModuleTitle.trim()) return;
        try {
            const res = await api.post(`/courses/${id}/modules`, { title: newModuleTitle });
            setNewModuleTitle('');
            setIsAddingModule(false);
            setExpandedModules(prev => ({ ...prev, [res.data.id]: true }));
            loadCourse();
        } catch (err) { showModal('error', 'Ошибка', 'Не удалось добавить модуль.'); }
    };

    const startCreatingLesson = (moduleId, type) => {
        setActiveLesson(null);
        setEditingLessonId(moduleId);
        setLessonForm({ 
            title: '', type: type, content: '', videoUrl: '', thumbnailUrl: '', 
            testData: type === 'test' ? [{ question: '', options: [{ text: '', isCorrect: false }] }] : [],
            passingScore: 70, attachmentUrl: ''
        });
        setOpenMenuModuleId(null);
        setExpandedModules(prev => ({ ...prev, [moduleId]: true }));
    };

    const startEditingLesson = (lesson) => {
        setEditingLessonId('edit');
        let parsedTestData = [];
        if (lesson.test_data) {
            parsedTestData = typeof lesson.test_data === 'string' ? JSON.parse(lesson.test_data) : lesson.test_data;
        }
        setLessonForm({ 
            title: lesson.title, type: lesson.type || 'video',
            content: lesson.content || '', videoUrl: lesson.video_url || '',
            thumbnailUrl: lesson.thumbnail_url || '',
            testData: parsedTestData.length > 0 ? parsedTestData : (lesson.type === 'test' ? [{ question: '', options: [{ text: '', isCorrect: false }] }] : []),
            passingScore: lesson.passing_score || 70, attachmentUrl: lesson.attachment_url || ''
        });
        setActiveLesson(lesson);
    };

    const handleSaveLesson = async (e) => {
        e.preventDefault();
        if (!lessonForm.title.trim()) { showModal('error', 'Внимание', 'Название урока обязательно для заполнения.'); return; }
        setSavingLesson(true);
        try {
            if (editingLessonId === 'edit' && activeLesson) {
                await api.put(`/courses/lessons/${activeLesson.id}`, lessonForm);
            } else {
                await api.post(`/courses/${id}/lessons`, { moduleId: editingLessonId, ...lessonForm });
            }
            setEditingLessonId(null); loadCourse(); 
        } catch (err) { showModal('error', 'Ошибка', 'Не удалось сохранить урок.'); } finally { setSavingLesson(false); }
    };

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;
        const maxSize = type === 'video' ? 5 * 1024 * 1024 * 1024 : (type === 'attachment' ? 50 * 1024 * 1024 : 5 * 1024 * 1024);
        if (file.size > maxSize) { showModal('error', 'Файл слишком большой', 'Размер файла превышает допустимый лимит.'); return; }

        if (type === 'video') setUploadingVideo(true);
        else if (type === 'image') setUploadingImage(true);
        else if (type === 'attachment') setUploadingAttachment(true);

        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await api.post('/courses/upload-file', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (type === 'video') setLessonForm(prev => ({ ...prev, videoUrl: res.data.fileUrl }));
            else if (type === 'image') setLessonForm(prev => ({ ...prev, thumbnailUrl: res.data.fileUrl }));
            else if (type === 'attachment') setLessonForm(prev => ({ ...prev, attachmentUrl: res.data.fileUrl }));
        } catch (err) { showModal('error', 'Ошибка загрузки', 'Не удалось загрузить файл.'); } finally {
            if (type === 'video') setUploadingVideo(false);
            else if (type === 'image') setUploadingImage(false);
            else if (type === 'attachment') setUploadingAttachment(false);
        }
    };

    const addQuestion = () => setLessonForm(prev => ({ ...prev, testData: [...prev.testData, { question: '', options: [{ text: '', isCorrect: false }] }] }));
    const removeQuestion = (qIndex) => setLessonForm(prev => ({ ...prev, testData: prev.testData.filter((_, i) => i !== qIndex) }));
    const updateQuestionText = (qIndex, text) => { const n = [...lessonForm.testData]; n[qIndex].question = text; setLessonForm(p => ({...p, testData: n})); };
    const addOption = (qIndex) => { const n = [...lessonForm.testData]; n[qIndex].options.push({ text: '', isCorrect: false }); setLessonForm(p => ({...p, testData: n})); };
    const removeOption = (qIndex, oIndex) => { const n = [...lessonForm.testData]; n[qIndex].options = n[qIndex].options.filter((_, i) => i !== oIndex); setLessonForm(p => ({...p, testData: n})); };
    const updateOption = (qIndex, oIndex, field, value) => { const n = [...lessonForm.testData]; n[qIndex].options[oIndex][field] = value; setLessonForm(p => ({...p, testData: n})); };

    const handleCheckTest = () => {
        let correctCount = 0;
        activeLesson.test_data.forEach((q, qIndex) => {
            if (testAnswers[qIndex] !== undefined && q.options[testAnswers[qIndex]].isCorrect) correctCount++;
        });
        const percentage = Math.round((correctCount / activeLesson.test_data.length) * 100);
        setTestResult({ percentage, passed: percentage >= (activeLesson.passing_score || 70), correctCount, totalQuestions: activeLesson.test_data.length });
    };

    if (loading) return <div className="p-20 text-center text-gray-500">Загрузка...</div>;
    if (!course) return <div className="p-20 text-center text-gray-500">Курс не найден</div>;

    const hasAccess = user?.role === 'admin' || user?.role === 'teacher' || user?.id === course.author_id;
    const isAuthor = user?.id === course.author_id;

    let activeTestData = [];
    if (activeLesson?.type === 'test' && activeLesson.test_data) {
        activeTestData = typeof activeLesson.test_data === 'string' ? JSON.parse(activeLesson.test_data) : activeLesson.test_data;
    }

    // Если мы в режиме лендинга (или не записаны)
    if (viewMode === 'landing_view') {
        return (
            <div className="w-full h-screen overflow-y-auto bg-white relative">
                <div className="absolute top-6 left-6 z-50">
                    <Link to="/catalog" className="bg-black/50 text-white px-4 py-2 rounded-xl backdrop-blur-md flex items-center gap-2 hover:bg-black/70 transition-colors shadow-lg">
                        <ChevronLeft size={20} /> В каталог
                    </Link>
                </div>

                {isAuthor && (
                    <div className="absolute top-6 right-6 z-50">
                        <button 
                            onClick={() => setViewMode('landing_edit')} 
                            className="bg-brand-dark text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-black transition-colors shadow-lg"
                        >
                            <Settings size={18} /> Редактировать дизайн
                        </button>
                    </div>
                )}

                <LandingPage 
                    course={{ ...course, landing_config: landingConfig }} 
                    isEnrolled={false}
                    onEnroll={handleEnterCourse}
                />
            </div>
        );
    }

    if (viewMode === 'landing_edit' && isAuthor) {
        // ... Визуальный редактор ...
        return (
             <div className="relative w-full h-screen flex overflow-hidden bg-white">
                 <div className="flex-1 overflow-y-auto pb-32">
                     <LandingPage 
                         course={{...course, landing_config: landingConfig}} 
                         isEnrolled={true} 
                         onEnroll={handleEnterCourse}
                         isEditing={true}
                         onUpdateBlock={handleInlineUpdate}
                         activeBlockIndex={activeBlockIndex}
                         onSelectBlock={setActiveBlockIndex}
                     />
                 </div>
                 <div className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl border-l border-gray-200 z-50 transition-transform duration-300 transform ${activeBlockIndex !== null ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
                     <div className="p-4 border-t border-gray-200 bg-gray-50 flex gap-3">
                         <button onClick={handleSaveLanding} className="flex-1 bg-brand-main text-brand-dark py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-pale transition-colors shadow-sm">
                             <Save size={18} /> Сохранить
                         </button>
                         <button onClick={() => { setViewMode('landing_view'); setActiveBlockIndex(null); }} className="px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-colors">
                             Выйти
                         </button>
                     </div>
                 </div>
             </div>
        );
    }

    // === РЕЖИМ УРОКОВ (lessons) ===
    return (
        <div className="w-full h-screen flex bg-white font-sans overflow-hidden">
            <Modal 
                isOpen={modalConfig.isOpen} 
                onClose={closeModal} 
                onConfirm={modalConfig.onConfirm}
                type={modalConfig.type}
                title={modalConfig.title}
                message={modalConfig.message}
            />

            {/* ЛЕВАЯ ПАНЕЛЬ */}
            <aside className="w-80 h-full bg-[#F7F7F7] border-r border-gray-200 flex flex-col flex-shrink-0">
                
                <div className="p-6 border-b border-gray-200 bg-white">
                    <button onClick={() => setViewMode('landing_view')} className="text-sm text-gray-500 hover:text-brand-dark mb-4 flex items-center gap-1">
                        <ChevronLeft size={16} /> На страницу курса
                    </button>
                    <h2 className="text-xl font-bold text-brand-dark mb-4 line-clamp-2">{course.title}</h2>
                    
                    <div className="mb-2 flex justify-between text-xs font-bold text-gray-500">
                        <span>{progressPercent}% завершено</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div className="bg-brand-main h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>

                <div className="p-4 bg-[#F7F7F7]">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Поиск по урокам..." 
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-main"
                        />
                    </div>
                </div>

                <div className="px-4 pb-2">
                    {isAuthor && (
                        isAddingModule ? (
                            <form onSubmit={handleAddModule} className="bg-white p-3 rounded-lg border border-brand-main shadow-sm">
                                <input type="text" autoFocus placeholder="Название модуля..." value={newModuleTitle} onChange={(e) => setNewModuleTitle(e.target.value)} className="w-full text-sm px-2 py-1.5 border border-gray-200 rounded mb-2 focus:outline-none focus:border-brand-main" />
                                <div className="flex justify-end gap-2">
                                    <button type="button" onClick={() => setIsAddingModule(false)} className="text-xs text-gray-500 hover:text-gray-700">Отмена</button>
                                    <button type="submit" className="text-xs bg-brand-dark text-white px-3 py-1 rounded hover:bg-black transition-colors">ОК</button>
                                </div>
                            </form>
                        ) : (
                            <button onClick={() => setIsAddingModule(true)} className="w-full py-2.5 bg-white border border-dashed border-gray-300 rounded-lg text-sm font-bold text-gray-500 hover:text-brand-dark hover:border-brand-main flex items-center justify-center gap-2 transition-colors">
                                <Plus size={16} /> Добавить модуль
                            </button>
                        )
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {filteredModules?.map((module) => {
                        const completedInModule = module.lessons.filter(l => completedLessons.includes(l.id)).length;
                        const totalInModule = module.lessons.length;

                        return (
                            <div key={module.id} className="mb-4 relative">
                                <div onClick={() => toggleModule(module.id)} className="flex justify-between items-center px-2 py-2 cursor-pointer hover:bg-gray-200/50 rounded-lg group transition-colors">
                                    <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                        {expandedModules[module.id] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                        {module.title}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-gray-400 font-medium">{completedInModule}/{totalInModule}</span>
                                        {isAuthor && (
                                            <div className="relative">
                                                <button onClick={(e) => { e.stopPropagation(); setOpenMenuModuleId(openMenuModuleId === module.id ? null : module.id); }} className="text-brand-main hover:text-brand-dark p-1"><Plus size={16} /></button>
                                                {openMenuModuleId === module.id && (
                                                    <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-1">
                                                        <button onClick={() => startCreatingLesson(module.id, 'video')} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50">Добавить видео</button>
                                                        <button onClick={() => startCreatingLesson(module.id, 'test')} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50">Добавить тест</button>
                                                        <button onClick={() => startCreatingLesson(module.id, 'homework')} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50">Добавить ДЗ</button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {expandedModules[module.id] && (
                                    <div className="mt-1 ml-4 space-y-1 relative">
                                        <div className="absolute left-3 top-2 bottom-2 w-px bg-gray-200 -z-10"></div>

                                        {module.lessons?.length === 0 ? (
                                            <p className="text-xs text-gray-400 py-2 pl-8">Нет уроков</p>
                                        ) : (
                                            module.lessons?.map((lesson) => {
                                                const isCompleted = completedLessons.includes(lesson.id);
                                                const isActive = activeLesson?.id === lesson.id && !editingLessonId && viewMode === 'lessons';
                                                
                                                return (
                                                    <button 
                                                        key={lesson.id} 
                                                        onClick={() => { setActiveLesson(lesson); setEditingLessonId(null); }} 
                                                        className={`w-full text-left flex items-start gap-3 p-2 rounded-lg transition-colors ${isActive ? 'bg-white shadow-sm border border-gray-200' : 'hover:bg-gray-100 border border-transparent'}`}
                                                    >
                                                        <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${isCompleted ? 'bg-brand-main border-brand-main' : (isActive ? 'border-brand-main' : 'border-gray-300 bg-white')}`}>
                                                            {isCompleted ? <CheckCircle2 size={12} className="text-white" /> : (isActive ? <div className="w-2.5 h-2.5 rounded-full bg-brand-main"></div> : null)}
                                                        </div>

                                                        <div className="flex-1 overflow-hidden">
                                                            <div className={`text-sm truncate ${isActive ? 'font-bold text-brand-dark' : 'text-gray-700'}`}>
                                                                {lesson.title}
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                                                                {getLessonIcon(lesson.type)}
                                                                <span className="uppercase text-[10px] tracking-wider font-medium">
                                                                    {lesson.type === 'video' ? 'Видео' : lesson.type === 'test' ? 'Тест' : 'Задание'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </aside>

            {/* ПРАВАЯ ЧАСТЬ (УРОКИ) */}
            <main className="flex-1 h-full overflow-y-auto relative bg-[#FBFBFB]">
                
                {isAuthor && !editingLessonId && (
                    <div className="bg-white border-b border-gray-200 px-8 py-3 flex justify-between items-center sticky top-0 z-40">
                        <div className="flex gap-6">
                            <button onClick={() => setViewMode('lessons')} className={`font-bold pb-1 border-b-2 ${viewMode === 'lessons' ? 'border-brand-main text-brand-dark' : 'border-transparent text-gray-400 hover:text-gray-700'}`}>Уроки курса</button>
                            <button onClick={() => setViewMode('landing_view')} className={`font-bold pb-1 border-b-2 ${viewMode === 'landing_view' ? 'border-brand-main text-brand-dark' : 'border-transparent text-gray-400 hover:text-gray-700'}`}>Страница курса</button>
                        </div>
                        <button onClick={handleDeleteCourse} disabled={deleting} className="text-brand-dark hover:text-red-500 text-sm font-bold flex items-center gap-1 transition-colors">
                            <Trash2 size={16}/> Удалить курс
                        </button>
                    </div>
                )}

                {editingLessonId ? (
                    // --- РЕДАКТОР УРОКА ---
                    <div className="w-full max-w-7xl mx-auto p-8 lg:p-12">
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-3xl font-bold text-brand-dark flex items-center gap-3">
                                {editingLessonId === 'edit' ? <Settings className="text-gray-400" /> : <Plus className="text-gray-400" />}
                                {editingLessonId === 'edit' ? 'Редактирование' : 'Создание'} {lessonForm.type === 'test' ? ' теста' : lessonForm.type === 'homework' ? ' ДЗ' : ' видео'}
                            </h1>
                            <button onClick={() => setEditingLessonId(null)} className="text-gray-500 hover:text-brand-dark font-medium">Отмена</button>
                        </div>
                        
                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                            <div className="xl:col-span-6 space-y-6">
                                <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
                                    <input type="text" value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})} className="text-3xl font-bold w-full focus:outline-none mb-6 placeholder-gray-300" placeholder="Название..." required />
                                    
                                    {lessonForm.type === 'test' ? (
                                        <div className="space-y-6">
                                            {lessonForm.testData.map((q, qIndex) => (
                                                <div key={qIndex} className="p-5 border border-gray-200 rounded-xl bg-gray-50 relative">
                                                    <button onClick={() => removeQuestion(qIndex)} className="absolute top-4 right-4 text-gray-400 hover:text-brand-dark"><Trash2 size={18} /></button>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">Вопрос {qIndex + 1}</label>
                                                    <input type="text" value={q.question} onChange={(e) => updateQuestionText(qIndex, e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg mb-4" placeholder="Текст вопроса..." />
                                                    <div className="space-y-3">
                                                        <label className="block text-xs font-bold text-gray-500 uppercase">Варианты (отметьте правильные)</label>
                                                        {q.options.map((opt, oIndex) => (
                                                            <div key={oIndex} className="flex items-center gap-3">
                                                                <input type="checkbox" checked={opt.isCorrect} onChange={(e) => updateOption(qIndex, oIndex, 'isCorrect', e.target.checked)} className="w-5 h-5 rounded cursor-pointer accent-brand-dark" />
                                                                <input type="text" value={opt.text} onChange={(e) => updateOption(qIndex, oIndex, 'text', e.target.value)} className={`flex-1 p-2 border rounded-lg ${opt.isCorrect ? 'border-brand-main bg-brand-pale/10' : 'border-gray-300'}`} placeholder="Вариант..." />
                                                                <button onClick={() => removeOption(qIndex, oIndex)} className="text-gray-400 hover:text-brand-dark"><X size={18} /></button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <button onClick={() => addOption(qIndex)} className="mt-4 text-sm text-brand-dark font-bold hover:text-brand-main">+ Добавить вариант</button>
                                                </div>
                                            ))}
                                            <button type="button" onClick={addQuestion} className="w-full py-4 bg-gray-50 font-bold rounded-xl border-2 border-dashed border-gray-300 hover:bg-gray-100 text-brand-dark"><Plus size={20} className="inline mr-2"/> Добавить вопрос</button>
                                        </div>
                                    ) : lessonForm.type === 'homework' ? (
                                        <textarea value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})} className="w-full h-80 bg-gray-50 p-6 rounded-xl border border-gray-200" placeholder="Текст задания..."></textarea>
                                    ) : (
                                        <>
                                            <div className="aspect-video bg-black rounded-xl flex items-center justify-center mb-8 overflow-hidden">
                                                {lessonForm.videoUrl ? (
                                                    lessonForm.videoUrl.startsWith('http://localhost') ? <video src={lessonForm.videoUrl} controls className="w-full h-full" /> : <iframe src={lessonForm.videoUrl.replace('watch?v=', 'embed/')} className="w-full h-full pointer-events-none" />
                                                ) : <Video size={48} className="text-gray-500" />}
                                            </div>
                                            <textarea value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})} className="w-full h-32 text-gray-600 focus:outline-none resize-none" placeholder="Описание видео..."></textarea>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="xl:col-span-6">
                                <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm sticky top-6">
                                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-brand-dark"><Settings size={20} /> Настройки</h2>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-bold mb-2 text-brand-dark">Тип урока</label>
                                        <select value={lessonForm.type} onChange={e => setLessonForm({...lessonForm, type: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-main">
                                            <option value="video">Видео-урок</option>
                                            <option value="test">Тест</option>
                                            <option value="homework">ДЗ</option>
                                        </select>
                                    </div>
                                    
                                    {lessonForm.type === 'test' && (
                                        <div className="mb-6 bg-brand-light p-4 rounded-xl border border-brand-pale">
                                            <label className="block text-sm font-bold mb-2 text-brand-dark">Проходной балл</label>
                                            <div className="flex items-center gap-4">
                                                <input type="range" min="1" max="100" value={lessonForm.passingScore} onChange={e => setLessonForm({...lessonForm, passingScore: parseInt(e.target.value)})} className="flex-1 accent-brand-main" />
                                                <div className="relative"><input type="number" value={lessonForm.passingScore} onChange={e => setLessonForm({...lessonForm, passingScore: parseInt(e.target.value)})} className="w-20 py-1 px-2 border border-gray-300 rounded-lg text-center font-bold bg-white" /><span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500">%</span></div>
                                            </div>
                                        </div>
                                    )}
                                    
                                    <hr className="my-6 border-gray-100" />
                                    
                                    {lessonForm.type === 'video' && (
                                        <>
                                            <div className="mb-6">
                                                <label className="block text-sm font-bold mb-2 text-brand-dark">Обложка</label>
                                                <input type="file" onChange={(e) => handleFileUpload(e, 'image')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-light file:text-brand-dark hover:file:bg-brand-pale" />
                                                {lessonForm.thumbnailUrl && <img src={lessonForm.thumbnailUrl} className="h-20 mt-2 rounded object-cover" />}
                                            </div>
                                            <div className="mb-6">
                                                <label className="block text-sm font-bold mb-2 text-brand-dark">Видео</label>
                                                <input type="text" value={lessonForm.videoUrl.startsWith('http://localhost') ? '' : lessonForm.videoUrl} onChange={e => setLessonForm({...lessonForm, videoUrl: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-2" placeholder="Ссылка на YouTube" />
                                                <input type="file" onChange={(e) => handleFileUpload(e, 'video')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-light file:text-brand-dark hover:file:bg-brand-pale" />
                                            </div>
                                        </>
                                    )}
                                    
                                    {(lessonForm.type === 'homework' || lessonForm.type === 'test') && (
                                        <div className="mb-6">
                                            <label className="block text-sm font-bold mb-2 text-brand-dark">Файл к заданию</label>
                                            <input type="file" onChange={(e) => handleFileUpload(e, 'attachment')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-light file:text-brand-dark hover:file:bg-brand-pale" />
                                            {lessonForm.attachmentUrl && <p className="text-xs text-brand-dark mt-2 truncate">Прикреплен: {lessonForm.attachmentUrl.split('/').pop()}</p>}
                                        </div>
                                    )}
                                    
                                    <Button onClick={handleSaveLesson} disabled={savingLesson || !lessonForm.title.trim()} className="w-full !py-3 mt-4">
                                        {savingLesson ? 'Сохранение...' : 'Сохранить'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeLesson ? (
                    // --- ПРОСМОТР УРОКА ---
                    <div className="w-full max-w-5xl mx-auto p-8 lg:p-12"> 
                        
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-4xl font-bold text-brand-dark">{activeLesson.title}</h1>
                            <div className="flex gap-2">
                                {isAuthor && <button onClick={() => startEditingLesson(activeLesson)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm flex items-center gap-2 hover:bg-gray-50 text-brand-dark"><Settings size={16} /> Редактировать</button>}
                            </div>
                        </div>

                        <div>
                            {activeLesson.type === 'video' && (
                                <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden mb-10 flex items-center justify-center relative shadow-lg">
                                    {activeLesson.video_url ? (
                                        activeLesson.video_url.startsWith('http://localhost') ? <video src={activeLesson.video_url} controls className="w-full h-full" poster={activeLesson.thumbnail_url} /> : <iframe src={activeLesson.video_url.replace('watch?v=', 'embed/')} className="w-full h-full" allowFullScreen />
                                    ) : <span className="text-brand-pale">Видео недоступно</span>}
                                </div>
                            )}
                            
                            <div className={`prose prose-lg text-gray-700 max-w-none ${activeLesson.type !== 'video' ? 'bg-white p-8 md:p-12 rounded-2xl border border-gray-200 shadow-sm' : ''}`}>
                                {activeLesson.type === 'test' ? (
                                    <div>
                                        <h2 className="text-2xl font-bold border-b border-gray-200 pb-4 mb-8 text-brand-dark">Тест (Проходной: {activeLesson.passing_score || 70}%)</h2>
                                        {activeTestData.map((q, qIndex) => (
                                            <div key={qIndex} className="mb-8">
                                                <p className="font-bold text-xl mb-3 text-brand-dark">{qIndex + 1}. {q.question}</p>
                                                <div className="space-y-2">
                                                    {q.options.map((opt, oIndex) => (
                                                        <label key={oIndex} className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer ${testAnswers[qIndex] === oIndex ? 'border-brand-main bg-brand-light' : 'border-gray-200 hover:bg-gray-50'}`}>
                                                            <input type="radio" name={`q-${qIndex}`} checked={testAnswers[qIndex] === oIndex} onChange={() => setTestAnswers({ ...testAnswers, [qIndex]: oIndex })} disabled={testResult !== null} className="accent-brand-dark" />
                                                            <span>{opt.text}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                        {!testResult ? (
                                            <Button onClick={handleCheckTest} className="mt-4">Проверить ответы</Button>
                                        ) : (
                                            <div className={`p-6 rounded-xl border-2 ${testResult.passed ? 'bg-brand-light border-brand-main' : 'bg-brand-pale/30 border-brand-dark/20'}`}>
                                                <h3 className={`text-xl font-bold ${testResult.passed ? 'text-brand-dark' : 'text-brand-dark'}`}>{testResult.passed ? 'Тест пройден!' : 'Не пройден'}</h3>
                                                <p className="text-brand-dark">Результат: {testResult.percentage}% ({testResult.correctCount} из {testResult.totalQuestions})</p>
                                                <button onClick={() => { setTestAnswers({}); setTestResult(null); }} className="mt-4 underline text-sm text-brand-dark hover:text-brand-main">Пройти заново</button>
                                            </div>
                                        )}
                                    </div>
                                ) : activeLesson.type === 'homework' ? (
                                    <div>
                                        <h2 className="text-2xl font-bold border-b border-gray-200 pb-4 mb-6 text-brand-dark">Домашнее задание</h2>
                                        <div className="whitespace-pre-wrap mb-8">{activeLesson.content}</div>
                                        {activeLesson.attachment_url && (
                                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex justify-between items-center">
                                                <span className="font-medium truncate text-brand-dark">{activeLesson.attachment_url.split('/').pop()}</span>
                                                <a href={activeLesson.attachment_url} target="_blank" rel="noreferrer" className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-gray-50 text-brand-dark"><Download size={16} /> Скачать</a>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="whitespace-pre-wrap">{activeLesson.content}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 pt-6 flex justify-center border-t border-gray-200">
                            <button 
                                onClick={handleCompleteLesson}
                                className="bg-brand-dark text-white px-10 py-3.5 rounded-xl font-bold text-lg hover:bg-black transition-colors flex items-center gap-2 shadow-sm"
                            >
                                Завершить урок <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <Menu size={48} className="mb-4 opacity-20" />
                        <span>Выберите урок слева, чтобы начать обучение.</span>
                    </div>
                )}
            </main>
        </div>
    );
}