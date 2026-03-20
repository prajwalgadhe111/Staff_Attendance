const cron = require('node-cron');
const db = require('../config/db');

const initAttendanceCron = () => {
    // Schedule: Every day at 9:00 AM ('0 9 * * *')
    cron.schedule('0 9 * * *', async () => {
        console.log('Running Daily Attendance Cron Job...');
        const today = new Date().toISOString().split('T')[0];

        try {
            // 1. Fetch all teachers
            const [teachers] = await db.query('SELECT id FROM users WHERE role = "teacher"');
            
            for (const teacher of teachers) {
                // 2. Check if attendance already exists for today
                const [existing] = await db.query(
                    'SELECT id FROM attendance WHERE teacher_id = ? AND date = ?',
                    [teacher.id, today]
                );

                if (existing.length === 0) {
                    // 3. Randomly assign 'present' or 'absent'
                    const status = Math.random() > 0.2 ? 'present' : 'absent'; // 80% present chance
                    
                    // 4. Set random time between 09:00:00 and 10:30:00
                    const hour = 9;
                    const minute = Math.floor(Math.random() * 90); // 0 to 89 minutes
                    const second = Math.floor(Math.random() * 60);
                    
                    const actualHour = minute >= 60 ? hour + 1 : hour;
                    const actualMinute = minute % 60;
                    
                    const time = `${String(actualHour).padStart(2, '0')}:${String(actualMinute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;

                    await db.query(
                        'INSERT INTO attendance (teacher_id, date, time, status) VALUES (?, ?, ?, ?)',
                        [teacher.id, today, time, status]
                    );
                    console.log(`Auto attendance marked for Teacher ID ${teacher.id}: ${status}`);
                }
            }
            console.log('Daily Attendance Cron Job Completed successfully.');
        } catch (err) {
            console.error('Error in Attendance Cron Job:', err.message);
        }
    });
};

module.exports = initAttendanceCron;
