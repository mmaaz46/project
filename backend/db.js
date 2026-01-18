const { Pool } = require("pg");

const pool = new Pool({
    user: "postgres",                 // your PostgreSQL username
    host: "localhost",
    database: "user_management",      // database name we created
    password: "postgres",        // replace with your password
    port: 5432
});

module.exports = pool;
