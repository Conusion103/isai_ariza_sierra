import mysql from "mysql2/promise";
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Create a connection pool to the MySQL database
const pool = mysql.createPool({
  host: process.env.DB_HOST,       // Database host (e.g., localhost)
  database: process.env.DB_NAME,   // Database name
  port: '3306',                    // Default MySQL port
  user: process.env.DB_USER,       // Database username
  password: process.env.DB_PASSWORD, // Database password
  connectionLimit: 10,             // Maximum number of connections in pool
  waitForConnections: true,       // Wait for connections when pool is exhausted
  queueLimit: 0                   // Unlimited queueing
});

// Function to test connection by getting and releasing a connection from the pool
const try_conection = () => {
  return pool.getConnection()
    .then(connection => {
      console.log('✅ Successfully connected to the database');
      connection.release();  // Release the connection back to the pool
    })
    .catch(error => {
      console.error('❌ Database connection error:', error.message);
      throw error;  // Rethrow to handle it further up if needed
    });
};

// Run test connection on module load
try_conection();

export { pool, try_conection };