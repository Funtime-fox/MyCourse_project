const { poolPromise, sql } = require('../config/db');

class User {
    // Найти пользователя по email
    static async findByEmail(email) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .query('SELECT * FROM Users WHERE email = @email');
        return result.recordset[0];
    }

    // Создать нового пользователя
    static async create({ email, passwordHash, fullName, role = 'student' }) {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('email', sql.NVarChar, email)
            .input('passwordHash', sql.NVarChar, passwordHash)
            .input('fullName', sql.NVarChar, fullName)
            .input('role', sql.NVarChar, role)
            .query(`
                INSERT INTO Users (email, password_hash, full_name, role)
                OUTPUT INSERTED.id, INSERTED.email, INSERTED.full_name, INSERTED.role
                VALUES (@email, @passwordHash, @fullName, @role)
            `);
        return result.recordset[0];
    }
}

module.exports = User;