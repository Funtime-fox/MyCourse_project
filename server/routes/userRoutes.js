const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../config/db');
const { authMiddleware } = require('../middleware/authMiddleware');

// Получить всех пользователей (только для админа)
router.get('/', authMiddleware, async (req, res) => {
    try {
        // Проверка роли: только администратор может видеть список всех
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Доступ запрещен. Требуются права администратора.' });
        }

        const pool = await poolPromise;
        // Не возвращаем пароли, только безопасные данные
        const result = await pool.request().query(`
            SELECT id, email, full_name, role, created_at 
            FROM Users 
            ORDER BY created_at DESC
        `);
        
        res.json(result.recordset);
    } catch (err) {
        console.error('Ошибка получения пользователей:', err);
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
});

module.exports = router;