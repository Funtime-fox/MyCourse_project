const jwt = require('jsonwebtoken');

/**
 * Проверяет JWT-токен в заголовке Authorization.
 */
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Токен не предоставлен' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Недействительный токен' });
    }
};

/**
 * Проверяет, что пользователь — teacher или admin.
 */
const requireTeacherOrAdmin = (req, res, next) => {
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
        return res.status(403).json({ message: 'Недостаточно прав' });
    }
    next();
};

module.exports = { authMiddleware, requireTeacherOrAdmin };