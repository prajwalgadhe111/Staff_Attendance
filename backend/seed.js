const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function seed() {
    // Create a direct connection for seeding (not using the pool from db.js)
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'Root',
        database: process.env.DB_NAME || 'attendance_system'
    });

    try {
        // Hash password '12345'
        const hashedPassword = await bcrypt.hash('12345', 10);
        console.log('Hashed password for 12345:', hashedPassword);

        // Check if HOD already exists
        const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', ['hod@gmail.com']);
        
        if (existing.length > 0) {
            // Update existing HOD password
            await connection.query('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, 'hod@gmail.com']);
            console.log('✅ HOD password updated successfully!');
        } else {
            // Insert new HOD
            await connection.query(
                'INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
                ['HOD Admin', 'hod@gmail.com', hashedPassword, 'hod', 'approved']
            );
            console.log('✅ HOD Admin created successfully!');
        }

        console.log('\n📧 Login with:');
        console.log('   Email: hod@gmail.com');
        console.log('   Password: 12345');

        await connection.end();
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        await connection.end();
        process.exit(1);
    }
}

seed();
