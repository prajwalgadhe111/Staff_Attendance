// Load env vars FIRST — before any other imports that use process.env
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const db = require('./config/db');

const app = express();

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Test DB Route
app.get('/api/test-db', async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, status FROM users');
        console.log('✅ Test DB - Found', users.length, 'users');
        res.json({ success: true, count: users.length, users });
    } catch (err) {
        console.error('❌ Test DB Error:', err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/settings', require('./routes/settings'));

// Cron Job - Run every day at 23:59 to mark absent for those who didn't mark attendance
cron.schedule('59 23 * * *', async () => {
    console.log('Running daily attendance cron job...');
    const today = new Date().toISOString().split('T')[0];
    
    try {
        const [teachers] = await db.query('SELECT id FROM users WHERE role = ? AND status = ?', ['teacher', 'approved']);
        
        for (let teacher of teachers) {
            const [record] = await db.query('SELECT id FROM attendance WHERE teacher_id = ? AND date = ?', [teacher.id, today]);
            
            if (record.length === 0) {
                await db.query(
                    'INSERT INTO attendance (teacher_id, date, time, status) VALUES (?, ?, ?, ?)',
                    [teacher.id, today, '23:59:00', 'absent']
                );
            }
        }
        console.log('✅ Cron job completed successfully.');
    } catch (err) {
        console.error('❌ Cron job failed:', err.message);
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
