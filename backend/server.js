const express = require("express");
const cors = require("cors");
const pool = require("./db");
const path = require("path");

const app = express();


// Serve frontend folder
app.use(express.static(path.join(__dirname, "../frontend")));

app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

/* INITIALIZE DATABASE */
app.get("/init", async (req, res) => {
    try {
        // Create table if it doesn't exist
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) NOT NULL,
                password VARCHAR(100) NOT NULL,
                first_name VARCHAR(100),
                last_name VARCHAR(100),
                number VARCHAR(50)
            )
        `);
        // Ensure columns exist for older installs
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100)");
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100)");
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS number VARCHAR(50)");
        
        // Insert a test user if none exist
        const result = await pool.query("SELECT COUNT(*) FROM users");
        if (result.rows[0].count == 0) {
            await pool.query(
                "INSERT INTO users (username, email, password, first_name, last_name, number) VALUES ($1, $2, $3, $4, $5, $6)",
                ["testuser", "test@example.com", "password123", 'Test', 'User', '1234567890']
            );
        }
        
        res.json({ success: true, message: "Database initialized" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* SIGN UP */
app.post("/signup", async (req, res) => {
    const { username, email, password, first_name, last_name, number } = req.body;
    try {
        await pool.query(
            "INSERT INTO users (username, email, password, first_name, last_name, number) VALUES ($1,$2,$3,$4,$5,$6)",
            [username, email, password, first_name || null, last_name || null, number || null]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* SIGN IN */
app.post("/signin", async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE username = $1 AND password = $2",
            [username, password]
        );
        if (result.rows.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* GET ALL USERS */
app.get("/users", async (req, res) => {
    try {
        const result = await pool.query("SELECT id, username, email, first_name, last_name, number FROM users ORDER BY id DESC");
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* DELETE USER */
app.delete("/users/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query("DELETE FROM users WHERE id = $1", [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* UPDATE USER */
app.put("/users/:id", async (req, res) => {
    const { id } = req.params;
    const { email, password, first_name, last_name, number } = req.body;
    
    try {
        // Build update dynamically depending on provided fields
        const updates = [];
        const values = [];
        let idx = 1;
        if (email !== undefined) { updates.push(`email = $${idx++}`); values.push(email); }
        if (password !== undefined) { updates.push(`password = $${idx++}`); values.push(password); }
        if (first_name !== undefined) { updates.push(`first_name = $${idx++}`); values.push(first_name); }
        if (last_name !== undefined) { updates.push(`last_name = $${idx++}`); values.push(last_name); }
        if (number !== undefined) { updates.push(`number = $${idx++}`); values.push(number); }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx}`;
        values.push(id);
        await pool.query(query, values);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3000;
// Ensure database has required columns at startup (for existing installs)
(async function ensureColumns() {
    try {
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100)");
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100)");
        await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS number VARCHAR(50)");
        console.log('Database columns ensured');
    } catch (err) {
        console.error('Error ensuring DB columns:', err.message || err);
    }
})();

app.listen(PORT, () => console.log(`Server running on http://localhost:3000`));
