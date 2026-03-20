const mysql = require('mysql2/promise');

// dotenv is already loaded in server.js before this file is imported
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Root',
    database: process.env.DB_NAME || 'attendance_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection on startup
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ DB Connected Successfully');
        connection.release();
    } catch (err) {
        console.error('❌ DB Connection Failed:', err.message);
    }
})();

module.exports = pool;
