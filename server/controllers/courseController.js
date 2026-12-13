const Course = require('../models/Course');

// --- КУРСЫ ---

const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.findAll();
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const getCourseById = async (req, res) => {
    try {
        const course = await Course.findByIdWithModules(req.params.id);
        if (!course) return res.status(404).json({ message: 'Курс не найден' });
        res.json(course);
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const getMyCourses = async (req, res) => {
    try {
        const includeArchived = req.query.archived === 'true';
        
        // Если это администратор - показываем ВСЕ курсы на платформе
        if (req.user.role === 'admin') {
            const allCourses = await Course.findAllAdmin();
            return res.json(allCourses);
        }

        // Для преподавателей и студентов - только их курсы
        const courses = await Course.findByUser(req.user.id, req.user.role, includeArchived);
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const getAuthors = async (req, res) => {
    try {
        const authors = await Course.findAllAuthors();
        res.json(authors);
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const createCourse = async (req, res) => {
    try {
        const { title, description, price, imageUrl } = req.body;
        if (!title || title.trim().length < 3) {
            return res.status(400).json({ message: 'Название курса должно содержать минимум 3 символа' });
        }
        const newCourse = await Course.create({
            title: title.trim(),
            description: description || '',
            price: price || 0,
            imageUrl: imageUrl || null,
            authorId: req.user.id
        });
        res.status(201).json(newCourse);
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const updateCourse = async (req, res) => {
    try {
        const { title, description, price, imageUrl, isArchived } = req.body;
        
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Курс не найден' });
        
        // Админ может редактировать любой курс, автор - только свой
        if (course.author_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'У вас нет прав на редактирование этого курса' });
        }

        if (!title || title.trim().length < 3) {
            return res.status(400).json({ message: 'Название курса должно содержать минимум 3 символа' });
        }

        const updatedCourse = await Course.update(req.params.id, {
            title: title.trim(),
            description: description || '',
            price: price || 0,
            imageUrl: imageUrl || null,
            isArchived: isArchived === true
        });
        
        res.json(updatedCourse);
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const enrollInCourse = async (req, res) => {
    try {
        const result = await Course.enrollUser(req.user.id, req.params.id);
        res.json(result);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Курс не найден' });

        // Админ может удалить любой курс, автор - только свой
        if (course.author_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'У вас нет прав на удаление этого курса' });
        }

        await Course.delete(req.params.id);
        res.json({ message: 'Курс удален' });
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

const updateLandingConfig = async (req, res) => {
    try {
        const { landingConfig } = req.body;
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json({ message: 'Курс не найден' });
        
        if (course.author_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Нет прав' });
        }

        await Course.updateLanding(req.params.id, landingConfig);
        res.json({ message: 'Дизайн обновлен' });
    } catch (err) {
        res.status(500).json({ message: 'Ошибка сервера', error: err.message });
    }
};

// --- МОДУЛИ И УРОКИ ---

const createModule = async (req, res) => {
    try {
        const mod = await Course.createModule(req.params.id, req.body.title);
        res.status(201).json(mod);
    } catch (err) {
        console.error('Ошибка создания модуля:', err);
        res.status(500).json({ message: err.message });
    }
};

const createLesson = async (req, res) => {
    try {
        const lesson = await Course.createLesson(
            req.params.id, 
            req.body.moduleId, 
            req.body.title, 
            req.body.content, 
            req.body.videoUrl,
            req.body.thumbnailUrl,
            req.body.type,
            req.body.testData,
            req.body.passingScore,
            req.body.attachmentUrl
        );
        res.status(201).json(lesson);
    } catch (err) {
        console.error('Ошибка создания урока:', err);
        res.status(500).json({ message: err.message });
    }
};

const getLessonById = async (req, res) => {
    try {
        const lesson = await Course.getLessonById(req.params.lessonId);
        if (!lesson) return res.status(404).json({ message: 'Урок не найден' });
        res.json(lesson);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const updateLesson = async (req, res) => {
    try {
        const { title, content, videoUrl, thumbnailUrl, type, testData, passingScore, attachmentUrl } = req.body;
        const updated = await Course.updateLesson(req.params.lessonId, { 
            title, content, videoUrl, thumbnailUrl, type, testData, passingScore, attachmentUrl 
        });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { 
    getAllCourses, 
    getCourseById, 
    getMyCourses,
    getAuthors,
    createCourse, 
    updateCourse,
    enrollInCourse,
    deleteCourse,
    updateLandingConfig,
    createModule,
    createLesson,
    getLessonById,
    updateLesson
};