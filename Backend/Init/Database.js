const mongoose = require('mongoose');

const DB_URL = process.env.DB_URL;
console.log('Database URL:', DB_URL);

const DBConnection = async () => {
    try {
        mongoose
        .connect(DB_URL)
        .then(() => {
            console.log('Database connected successfully');
        }).catch((err) => {
            console.error('Database connection error:', err);
        });
    } catch (error) {
        console.error('Error connecting to the database:', error);
    }
}

module.exports = DBConnection;