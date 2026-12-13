import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Modal from '../components/Modal';
import { ChevronLeft, Search, Shield, User } from 'lucide-react';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'info', title: '', message: '', onConfirm: null });
    const showModal = (type, title, message, onConfirm = null) => {
        setModalConfig({ isOpen: true, type, title, message, onConfirm });
    };
    const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

    useEffect(() => {
        // Запрос к бэкенду за списком всех пользователей
        api.get('/users')
            .then(res => setUsers(res.data))
            .catch(err => {
                console.error(err);
                showModal('error', 'Ошибка', 'Не удалось загрузить список пользователей. Проверьте, что маршрут /api/users работает.');
            })
            .finally(() => setLoading(false));
    }, []);

    const filteredUsers = users.filter(u => 
        u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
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

            <div className="max-w-5xl mx-auto px-6 py-12">
                <Link to="/my-courses" className="inline-flex items-center text-gray-500 hover:text-brand-dark mb-6 transition-colors text-sm font-medium">
                    <ChevronLeft size={16} className="mr-1" /> Назад к курсам
                </Link>

                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-brand-dark tracking-tight">Пользователи платформы</h1>
                        <p className="text-gray-500 mt-2">Управление ролями и доступом.</p>
                    </div>
                </div>

                {/* Поиск */}
                <div className="relative w-full mb-6">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Поиск по имени или email..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-main bg-white"
                    />
                </div>

                {/* Таблица */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <th className="p-4">Пользователь</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Роль</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredUsers.map(u => (
                                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-brand-light flex items-center justify-center text-brand-dark font-bold">
                                            {u.full_name.charAt(0)}
                                        </div>
                                        <span className="font-medium text-brand-dark">{u.full_name}</span>
                                    </td>
                                    <td className="p-4 text-gray-600">{u.email}</td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                                            u.role === 'admin' ? 'bg-brand-dark text-white' :
                                            u.role === 'teacher' ? 'bg-brand-light text-brand-dark' :
                                            'bg-gray-100 text-gray-600'
                                        }`}>
                                            {u.role === 'admin' ? <Shield size={12} /> : <User size={12} />}
                                            {u.role === 'admin' ? 'Администратор' : u.role === 'teacher' ? 'Преподаватель' : 'Студент'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredUsers.length === 0 && (
                        <div className="p-10 text-center text-gray-500">Пользователи не найдены.</div>
                    )}
                </div>
            </div>
        </div>
    );
}