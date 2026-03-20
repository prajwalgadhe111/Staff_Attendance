-- =============================================
-- Staff Attendance System - Database Schema
-- Compatible with MySQL Workbench
-- =============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS attendance_system;
USE attendance_system;

-- Drop existing tables (in correct order for foreign keys)
DROP TABLE IF EXISTS leave_requests;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS users;

-- =============================================
-- Users Table
-- =============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('hod', 'teacher') NOT NULL DEFAULT 'teacher',
    status ENUM('pending', 'approved') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Settings Table
-- =============================================
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    attendance_time TIME NOT NULL DEFAULT '09:00:00',
    late_time TIME NOT NULL DEFAULT '09:10:00'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Attendance Table
-- =============================================
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    status ENUM('present', 'absent') NOT NULL,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_daily_attendance (teacher_id, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Leave Requests Table
-- =============================================
CREATE TABLE leave_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Insert Default Settings
-- =============================================
INSERT INTO settings (attendance_time, late_time) VALUES ('09:00:00', '09:10:00');

-- =============================================
-- NOTE: Run seed.js to insert default HOD user
-- with properly bcrypt-hashed password.
--
--   cd backend
--   node seed.js
--
-- HOD Login:
--   Email: hod@gmail.com
--   Password: 12345
-- =============================================
