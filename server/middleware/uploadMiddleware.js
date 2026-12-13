const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Убедимся, что папка uploads существует
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Настройка хранилища
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Генерируем уникальное имя файла, чтобы они не перезаписывали друг друга
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    }
});

// Фильтр файлов (разрешаем видео, картинки и документы)
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp', // Картинки
        'video/mp4', 'video/webm', 'video/ogg',               // Видео
        'application/pdf',                                    // PDF
        'application/msword',                                 // Word (.doc)
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // Word (.docx)
        'application/vnd.ms-excel',                           // Excel (.xls)
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Excel (.xlsx)
        'application/zip', 'application/x-rar-compressed',    // Архивы
        'text/plain'                                          // Текстовые файлы
    ];

    if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(pdf|doc|docx|xls|xlsx|zip|rar|txt)$/)) {
        cb(null, true);
    } else {
        cb(new Error('Недопустимый тип файла. Разрешены: картинки, видео, PDF, Word, Excel, архивы.'));
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 * 1024 // Увеличиваем общий лимит до 5 ГБ (для видео)
    }
});

module.exports = upload;