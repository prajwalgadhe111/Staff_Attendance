const db = require('../config/db');

exports.markAttendance = async (req, res) => {
    const teacherId = req.user.id;
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date().toTimeString().split(' ')[0];

    try {
        const [existing] = await db.query('SELECT * FROM attendance WHERE teacher_id = ? AND date = ?', [teacherId, today]);
        if (existing.length > 0) return res.status(400).json({ message: 'Attendance already marked for today' });

        const [settings] = await db.query('SELECT * FROM settings LIMIT 1');
        const { attendance_time, late_time } = settings[0];

        let status = 'present';
        if (currentTime > late_time) {
            status = 'absent';
        }

        await db.query(
            'INSERT INTO attendance (teacher_id, date, time, status) VALUES (?, ?, ?, ?)',
            [teacherId, today, currentTime, status]
        );

        res.json({ message: `Attendance marked as ${status}`, status });
    } catch (err) {
        res.status(500).json({ message: 'Failed to mark attendance', error: err.message });
    }
};

exports.getTeacherAttendance = async (req, res) => {
    const { teacherId } = req.params;
    const userId = req.user.role === 'hod' ? teacherId : req.user.id;

    try {
        const [records] = await db.query(
            'SELECT * FROM attendance WHERE teacher_id = ? ORDER BY date DESC',
            [userId]
        );

        const totalDays = records.length;
        const presentDays = records.filter(r => r.status === 'present').length;
        const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(2) : 0;

        res.json({ records, stats: { totalDays, presentDays, percentage } });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch attendance', error: err.message });
    }
};

// Updated getReport with month filter
exports.getReport = async (req, res) => {
    const { month } = req.query; // YYYY-MM
    try {
        let query = `
            SELECT a.*, u.name as teacher_name 
            FROM attendance a 
            JOIN users u ON a.teacher_id = u.id 
        `;
        let params = [];

        if (month) {
            query += " WHERE DATE_FORMAT(a.date, '%Y-%m') = ?";
            params.push(month);
        }

        query += " ORDER BY a.date DESC";

        const [report] = await db.query(query, params);
        
        const total_present = report.filter(r => r.status === 'present').length;
        const total_absent = report.filter(r => r.status === 'absent').length;

        res.json({
            total_present,
            total_absent,
            records: report
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch report', error: err.message });
    }
};

// Updated Stats API for Charts
exports.getStats = async (req, res) => {
    const teacherId = req.user.role === 'teacher' ? req.user.id : null;
    try {
        let presentTotal, absentTotal;
        if (teacherId) {
            [[presentTotal]] = await db.query('SELECT COUNT(*) as count FROM attendance WHERE teacher_id = ? AND status = ?', [teacherId, 'present']);
            [[absentTotal]] = await db.query('SELECT COUNT(*) as count FROM attendance WHERE teacher_id = ? AND status = ?', [teacherId, 'absent']);
        } else {
            [[presentTotal]] = await db.query('SELECT COUNT(*) as count FROM attendance WHERE status = ?', ['present']);
            [[absentTotal]] = await db.query('SELECT COUNT(*) as count FROM attendance WHERE status = ?', ['absent']);
        }

        res.json({
            present: presentTotal.count,
            absent: absentTotal.count
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
    }
};

// New Monthly/Daily Stats for Trend Chart
exports.getMonthlyStats = async (req, res) => {
    const teacherId = req.user.role === 'teacher' ? req.user.id : null;
    const { view } = req.query; // 'daily' (default) or 'monthly'
    
    try {
        console.log(`Fetching consolidated stats (${view || 'daily'}) for role:`, req.user.role, 'ID:', teacherId);

        // 1. Get overall present/absent stats (Always for the pie chart)
        let statsQuery = "SELECT status, COUNT(*) as count FROM attendance";
        let statsParams = [];
        if (teacherId) {
            statsQuery += " WHERE teacher_id = ?";
            statsParams.push(teacherId);
        }
        statsQuery += " GROUP BY status";
        
        const [statsResult] = await db.query(statsQuery, statsParams);
        const stats = { present: 0, absent: 0 };
        statsResult.forEach(row => {
            if (row.status === 'present') stats.present = row.count;
            if (row.status === 'absent') stats.absent = row.count;
        });

        // 2. Get trend counts based on view
        let trendResult;
        if (view === 'monthly') {
            // Group by Month (YYYY-MM)
            let monthlyQuery = `
                SELECT DATE_FORMAT(date, '%Y-%m') as label, COUNT(*) as present 
                FROM attendance 
                WHERE status = 'present'
            `;
            let params = [];
            if (teacherId) {
                monthlyQuery += " AND teacher_id = ?";
                params.push(teacherId);
            }
            monthlyQuery += " GROUP BY label ORDER BY label ASC LIMIT 12";
            [trendResult] = await db.query(monthlyQuery, params);
        } else {
            // Group by Day (Default)
            let dailyQuery = "SELECT date as label, COUNT(*) as present FROM attendance WHERE status = 'present'";
            let params = [];
            if (teacherId) {
                dailyQuery += " AND teacher_id = ?";
                params.push(teacherId);
            }
            dailyQuery += " GROUP BY label ORDER BY label ASC LIMIT 30";
            [trendResult] = await db.query(dailyQuery, params);
            
            // Format labels to ISO date string for consistent frontend handling
            trendResult = trendResult.map(r => ({
                ...r,
                label: new Date(r.label).toISOString().split('T')[0]
            }));
        }

        const responseData = {
            present: stats.present,
            absent: stats.absent,
            monthlyData: trendResult || [] // Reverted to user-preferred name
        };

        console.log("Final Chart Response Data:", JSON.stringify(responseData, null, 2));
        res.json(responseData);
    } catch (err) {
        console.error('getMonthlyStats Error:', err.message);
        res.status(500).json({ message: 'Failed to fetch dashboard stats', error: err.message });
    }
};

// New Search API for HOD
exports.searchTeacherAttendance = async (req, res) => {
    const { search } = req.query;
    if (!search) return res.status(400).json({ message: 'Search query is required' });

    try {
        const [records] = await db.query(
            `SELECT a.*, u.name as teacher_name, u.email 
             FROM attendance a 
             JOIN users u ON a.teacher_id = u.id 
             WHERE u.name LIKE ? OR u.email LIKE ? 
             ORDER BY a.date DESC LIMIT 50`,
            [`%${search}%`, `%${search}%`]
        );
        res.json(records);
    } catch (err) {
        res.status(500).json({ message: 'Search failed', error: err.message });
    }
};

// New Filter API for Teacher History
exports.filterTeacherAttendance = async (req, res) => {
    const teacherId = req.user.id;
    const { date, status } = req.query;
    
    try {
        let query = 'SELECT * FROM attendance WHERE teacher_id = ?';
        let params = [teacherId];

        if (date) {
            query += ' AND date = ?';
            params.push(date);
        }
        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY date DESC';
        const [records] = await db.query(query, params);
        res.json(records);
    } catch (err) {
        res.status(500).json({ message: 'Filter failed', error: err.message });
    }
};
