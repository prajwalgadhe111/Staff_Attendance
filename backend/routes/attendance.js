const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.post('/mark', verifyToken, attendanceController.markAttendance);
router.get('/teacher/:teacherId', verifyToken, attendanceController.getTeacherAttendance);
router.get('/report', verifyToken, isAdmin, attendanceController.getReport);
router.get('/stats', verifyToken, attendanceController.getStats);
router.get('/monthly', verifyToken, attendanceController.getMonthlyStats);
router.get('/search', verifyToken, isAdmin, attendanceController.searchTeacherAttendance);
router.get('/filter', verifyToken, attendanceController.filterTeacherAttendance);

module.exports = router;
