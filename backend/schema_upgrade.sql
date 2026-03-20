-- Existing schema (referenced for context)
-- CREATE DATABASE IF NOT EXISTS attendance_system;
-- USE attendance_system;

-- =============================================
-- PASSWORD RESET UPGRADE
-- =============================================
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS reset_token_expiry DATETIME;
