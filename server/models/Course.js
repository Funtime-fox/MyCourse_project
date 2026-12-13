const { poolPromise, sql } = require('../config/db');

class Course {
    static async findAll() {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT c.id, c.title, c.description, c.price, c.image_url,
                   c.created_at, u.full_name AS author_name
            FROM Courses c
            JOIN Users u ON c.author_id = u.id
            WHERE c.is_archived = 0
            ORDER BY c.created_at DESC
        `);
        return result.recordset;
    }

    static async findById(id) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Courses WHERE id = @id');
        return result.recordset[0];
    }

    static async findByIdWithModules(id) {
        const pool = await poolPromise;
        
        const courseRes = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT c.*, u.full_name AS author_name FROM Courses c JOIN Users u ON c.author_id = u.id WHERE c.id = @id');
        const course = courseRes.recordset[0];
        if (!course) return null;

        const modulesRes = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Modules WHERE course_id = @id ORDER BY order_index');
        const modules = modulesRes.recordset;

        const lessonsRes = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Lessons WHERE course_id = @id ORDER BY order_index');

        course.modules = modules.map(mod => {
            return {
                ...mod,
                lessons: lessonsRes.recordset.filter(l => l.module_id === mod.id)
            };
        });

        course.lessons = lessonsRes.recordset;
        return course;
    }

    static async findByUser(userId, role, includeArchived = false) {
        const pool = await poolPromise;
        let query = '';
        
        const archivedFilter = includeArchived ? '' : 'AND c.is_archived = 0';

        if (role === 'teacher' || role === 'admin') {
            query = `
                SELECT c.id, c.title, c.description, c.price, c.image_url, c.created_at, c.is_archived,
                       u.full_name AS author_name
                FROM Courses c
                JOIN Users u ON c.author_id = u.id
                WHERE c.author_id = @userId ${archivedFilter}
                ORDER BY c.created_at DESC
            `;
        } else {
            query = `
                SELECT c.id, c.title, c.description, c.price, c.image_url, c.created_at, c.is_archived,
                       u.full_name AS author_name, e.progress_percent
                FROM Courses c
                JOIN Users u ON c.author_id = u.id
                JOIN Enrollments e ON c.id = e.course_id
                WHERE e.user_id = @userId ${archivedFilter}
                ORDER BY e.enrolled_at DESC
            `;
        }

        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .query(query);
        return result.recordset;
    }

    static async findAllAuthors() {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT id, full_name, email FROM Users WHERE role IN ('teacher', 'admin')
        `);
        return result.recordset;
    }

    static async create({ title, description, price, imageUrl, authorId }) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('title', sql.NVarChar, title)
            .input('description', sql.NVarChar, description)
            .input('price', sql.Decimal(10, 2), price)
            .input('imageUrl', sql.NVarChar, imageUrl)
            .input('authorId', sql.Int, authorId)
            .query(`
                INSERT INTO Courses (title, description, price, image_url, author_id, is_archived)
                OUTPUT INSERTED.*
                VALUES (@title, @description, @price, @imageUrl, @authorId, 0)
            `);
        return result.recordset[0];
    }

    static async update(id, { title, description, price, imageUrl, isArchived }) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('title', sql.NVarChar, title)
            .input('description', sql.NVarChar, description)
            .input('price', sql.Decimal(10, 2), price)
            .input('imageUrl', sql.NVarChar, imageUrl)
            .input('isArchived', sql.Bit, isArchived ? 1 : 0)
            .query(`
                UPDATE Courses 
                SET title = @title, description = @description, price = @price, 
                    image_url = @imageUrl, is_archived = @isArchived
                OUTPUT INSERTED.*
                WHERE id = @id
            `);
        return result.recordset[0];
    }

    static async updateLanding(id, landingConfig) {
        const pool = await poolPromise;
        const configStr = JSON.stringify(landingConfig);
        await pool.request()
            .input('id', sql.Int, id)
            .input('landingConfig', sql.NVarChar, configStr)
            .query('UPDATE Courses SET landing_config = @landingConfig WHERE id = @id');
    }

    static async delete(id) {
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Courses WHERE id = @id');
    }

    static async enrollUser(userId, courseId) {
        const pool = await poolPromise;
        
        const check = await pool.request()
            .input('userId', sql.Int, userId)
            .input('courseId', sql.Int, courseId)
            .query('SELECT id FROM Enrollments WHERE user_id = @userId AND course_id = @courseId');
            
        if (check.recordset.length > 0) {
            throw new Error('Вы уже записаны на этот курс');
        }

        await pool.request()
            .input('userId', sql.Int, userId)
            .input('courseId', sql.Int, courseId)
            .query('INSERT INTO Enrollments (user_id, course_id) VALUES (@userId, @courseId)');
            
        return { message: 'Успешно записан' };
    }

    static async createModule(courseId, title) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('courseId', sql.Int, courseId)
            .input('title', sql.NVarChar, title)
            .query(`
                INSERT INTO Modules (course_id, title) 
                OUTPUT INSERTED.* 
                VALUES (@courseId, @title)
            `);
        return result.recordset[0];
    }

    static async createLesson(courseId, moduleId, title, content, videoUrl, thumbnailUrl, type, testData, passingScore, attachmentUrl) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('courseId', sql.Int, courseId)
            .input('moduleId', sql.Int, moduleId)
            .input('title', sql.NVarChar, title)
            .input('content', sql.NVarChar, content)
            .input('videoUrl', sql.NVarChar, videoUrl || null)
            .input('thumbnailUrl', sql.NVarChar, thumbnailUrl || null)
            .input('type', sql.NVarChar, type || 'video')
            .input('testData', sql.NVarChar, testData ? JSON.stringify(testData) : null)
            .input('passingScore', sql.Int, passingScore || 70)
            .input('attachmentUrl', sql.NVarChar, attachmentUrl || null)
            .query(`
                INSERT INTO Lessons (course_id, module_id, title, content, video_url, thumbnail_url, type, test_data, passing_score, attachment_url) 
                OUTPUT INSERTED.* 
                VALUES (@courseId, @moduleId, @title, @content, @videoUrl, @thumbnailUrl, @type, @testData, @passingScore, @attachmentUrl)
            `);
        return result.recordset[0];
    }

    static async getLessonById(lessonId) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('lessonId', sql.Int, lessonId)
            .query('SELECT * FROM Lessons WHERE id = @lessonId');
        return result.recordset[0];
    }

    static async updateLesson(lessonId, { title, content, videoUrl, thumbnailUrl, type, testData, passingScore, attachmentUrl }) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('lessonId', sql.Int, lessonId)
            .input('title', sql.NVarChar, title)
            .input('content', sql.NVarChar, content)
            .input('videoUrl', sql.NVarChar, videoUrl)
            .input('thumbnailUrl', sql.NVarChar, thumbnailUrl || null)
            .input('type', sql.NVarChar, type)
            .input('testData', sql.NVarChar, testData ? JSON.stringify(testData) : null)
            .input('passingScore', sql.Int, passingScore || 70)
            .input('attachmentUrl', sql.NVarChar, attachmentUrl || null)
            .query(`
                UPDATE Lessons 
                SET title = @title, content = @content, video_url = @videoUrl, thumbnail_url = @thumbnailUrl, 
                    type = @type, test_data = @testData, passing_score = @passingScore, attachment_url = @attachmentUrl
                OUTPUT INSERTED.*
                WHERE id = @lessonId
            `);
        return result.recordset[0];
    }
}

module.exports = Course;