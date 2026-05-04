const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const { OAuth2Client } = require('google-auth-library');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const client = new OAuth2Client('408241181373-pi1t5jhsc8osii2rosp5pld0taf1itia.apps.googleusercontent.com');


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Neon DB Connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

// Create Users Table if not exists
const initDb = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                fullname VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Database initialized successfully.');
    } catch (err) {
        console.error('Database initialization error:', err);
    }
};

initDb();

// Registration Route
app.post('/api/register', async (req, res) => {
    const { fullname, email, password } = req.body;

    if (!fullname || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        // Check if user exists
        const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const newUser = await pool.query(
            'INSERT INTO users (fullname, email, password) VALUES ($1, $2, $3) RETURNING id, fullname, email',
            [fullname, email, hashedPassword]
        );

        res.status(201).json({
            message: 'User registered successfully',
            user: newUser.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Google Login Route
app.post('/api/google-login', async (req, res) => {
    const { token } = req.body;
    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: '408241181373-pi1t5jhsc8osii2rosp5pld0taf1itia.apps.googleusercontent.com',
        });
        const payload = ticket.getPayload();
        const { sub, email, name } = payload;

        // Check if user exists
        let userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        let user = userResult.rows[0];

        if (!user) {
            // Create user for first-time Google sign-up
            const newUser = await pool.query(
                'INSERT INTO users (fullname, email, password) VALUES ($1, $2, $3) RETURNING id, fullname, email',
                [name, email, 'google-oauth-' + sub] // Placeholder password
            );
            user = newUser.rows[0];
        }

        res.status(200).json({
            message: 'Google login successful',
            user: { id: user.id, fullname: user.fullname, email: user.email }
        });
    } catch (err) {
        console.error('Google verification error:', err);
        res.status(401).json({ message: 'Invalid Google token' });
    }
});

// Login Route
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = result.rows[0];

        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        // For Google users, manual login might be blocked or require a password reset
        if (user.password.startsWith('google-oauth-')) {
            return res.status(400).json({ message: 'Please sign in with Google' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        res.status(200).json({
            message: 'Login successful',
            user: { id: user.id, fullname: user.fullname, email: user.email }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});



// Serve frontend for any non-API GET requests
app.get(/^(?!\/api).+$/, (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
