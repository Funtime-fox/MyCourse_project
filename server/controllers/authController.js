const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Регистрация нового пользователя.
 * POST /api/auth/register
 */
const register = async (req, res) => {
    try {
        const { email, password, fullName, role } = req.body;

        if (!email || !password || !fullName) {
            return res.status(400).json({ message: 'Заполните все поля: email, password, fullName' });
        }

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            email,
            passwordHash: hashedPassword,
            fullName,
            role: role || 'student'
        });

        res.status(201).json({ message: 'Пользователь зарегистрирован', user: newUser });
    } catch (err) {
        // Выводим полную ошибку в терминал, чтобы видеть, что именно не так с БД
        console.error('❌ Ошибка при регистрации:', err);
        
        // Отправляем ошибку на фронтенд так, чтобы он ее показал в красной плашке
        res.status(500).json({ message: `Ошибка базы данных: ${err.message}` });
    }
};

/**
 * Вход пользователя. Возвращает JWT-токен.
 * POST /api/auth/login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Введите email и пароль' });
        }

        const user = await User.findByEmail(email);
        if (!user) return res.status(400).json({ message: 'Неверный email или пароль' });

        const validPass = await bcrypt.compare(password, user.password_hash);
        if (!validPass) return res.status(400).json({ message: 'Неверный email или пароль' });

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: { id: user.id, email: user.email, fullName: user.full_name, role: user.role }
        });
    } catch (err) {
        console.error('❌ Ошибка при входе:', err);
        res.status(500).json({ message: `Ошибка сервера: ${err.message}` });
    }
};

module.exports = { register, login };