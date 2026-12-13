# MyCourse - Платформа для онлайн-школ

Онлайн-платформа для создания и прохождения курсов. Проект позволяет авторам создавать курсы, разбивать их на модули и добавлять различные типы уроков (видео, тесты, домашние задания), а студентам — записываться на курсы и отслеживать свой прогресс.

## Начало работы

Эти инструкции предоставят вам копию проекта и помогут запустить его на вашем локальном компьютере для разработки и тестирования.

### Необходимые условия

Для запуска проекта вам понадобятся:
*   [Node.js](https://nodejs.org/) (рекомендуется LTS версия, например v18 или v20)
*   [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (Express версии достаточно)
*   [SQL Server Management Studio (SSMS)](https://docs.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms)
*   Менеджер пакетов npm (устанавливается вместе с Node.js)
*   Git

### Установка

Пошаговая серия примеров, которые говорят, что вы должны запустить:

1.  **Клонируйте репозиторий:**
    ```bash
    git clone https://github.com/Funtime-fox/YourCourse_project.git
    cd YourCourse_project
Настройте базу данных (SQL Server):

Откройте SSMS и подключитесь к вашему серверу.

Создайте базу данных (например, GetCourseDB).

Выполните SQL-скрипты для создания таблиц: Users, Courses, Modules, Lessons, Enrollments.

Примечание: убедитесь, что в таблице Lessons добавлены колонки thumbnail_url и type (video, test, homework).

2.  **Настройте Бэкенд:**

bash
cd server
npm install
Создайте файл .env в папке server и добавьте следующие переменные:

env
PORT=5000
DB_USER=sa
DB_PASSWORD=ваш_пароль_от_sql
DB_SERVER=localhost
DB_DATABASE=GetCourseDB
JWT_SECRET=ваш_секретный_ключ
3. **Настройте Фронтенд:**
Откройте новый терминал:

bash
cd client
npm install

### Запуск приложения
Для работы приложения необходимо запустить одновременно и сервер, и клиент
**Терминал 1 (Бэкенд):**

bash
cd server
npx nodemon index.js

**Терминал 2 (Фронтенд):**

bash
cd client
npm run dev
Клиент запустится на http://localhost:5173

Откройте http://localhost:5173 в вашем браузере.

**Авторы**
Заруба Елизавета - Initial work - Funtime-fox