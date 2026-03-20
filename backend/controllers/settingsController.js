const db = require('../config/db');

exports.getSettings = async (req, res) => {
    try {
        const [settings] = await db.query('SELECT * FROM settings LIMIT 1');
        res.json(settings[0]);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch settings', error: err.message });
    }
};

exports.updateSettings = async (req, res) => {
    const { attendance_time, late_time } = req.body;
    try {
        await db.query(
            'UPDATE settings SET attendance_time = ?, late_time = ? WHERE id = 1',
            [attendance_time, late_time]
        );
        res.json({ message: 'Settings updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to update settings', error: err.message });
    }
};
