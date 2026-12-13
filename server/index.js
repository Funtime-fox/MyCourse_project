require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { poolPromise } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const userRoutes = require('./routes/userRoutes'); // <-- Импорт маршрутов пользователей

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Раздача статических файлов (загруженных видео и картинок)
// Файл server/uploads/video.mp4 будет доступен по http://localhost:5000/uploads/video.mp4
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Маршруты
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes); // <-- Подключение маршрута для админа

// Обработка неизвестных маршрутов
app.use((req, res) => {
    res.status(404).json({ message: 'Маршрут не найден' });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

const PORT = process.env.PORT || 5000;

// Запуск сервера после подключения к БД
poolPromise
    .then(() => {
        app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
    })
    .catch(err => {
        console.error('❌ Не удалось запустить сервер:', err.message);
        process.exit(1);
    });