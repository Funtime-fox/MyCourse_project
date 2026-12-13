const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authMiddleware, requireTeacherOrAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// 1. Специфичные маршруты
router.get('/my', authMiddleware, courseController.getMyCourses);
router.get('/lessons/:lessonId', authMiddleware, courseController.getLessonById);
router.get('/authors', courseController.getAuthors);

// 2. Публичные маршруты
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);

// 3. Защищенные маршруты
router.post('/', authMiddleware, requireTeacherOrAdmin, courseController.createCourse);
router.delete('/:id', authMiddleware, requireTeacherOrAdmin, courseController.deleteCourse);
router.post('/:id/enroll', authMiddleware, courseController.enrollInCourse);
router.put('/:id/landing', authMiddleware, requireTeacherOrAdmin, courseController.updateLandingConfig);

// НОВЫЙ МАРШРУТ ДЛЯ ОБНОВЛЕНИЯ НАСТРОЕК КУРСА
router.put('/:id', authMiddleware, requireTeacherOrAdmin, courseController.updateCourse);

// 4. Модули и уроки
router.post('/:id/modules', authMiddleware, requireTeacherOrAdmin, courseController.createModule);
router.post('/:id/lessons', authMiddleware, requireTeacherOrAdmin, courseController.createLesson);
router.put('/lessons/:lessonId', authMiddleware, requireTeacherOrAdmin, courseController.updateLesson);

// 5. Загрузка файлов
router.post('/upload-file', authMiddleware, requireTeacherOrAdmin, upload.single('file'), (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'Файл не загружен' });
        res.json({ fileUrl: `http://localhost:5000/uploads/${req.file.filename}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;