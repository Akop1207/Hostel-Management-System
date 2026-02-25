const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');

dotenv.config();

const connectDB = require('./Init/Database');
const mainRouter = require('./Routes/Main.Route');
const { initSocket } = require('./Utils/Socket');
const { initCronJobs } = require('./Utils/RentCron');

connectDB();

const app = express();
const server = http.createServer(app);
const io = initSocket(server);

// Initialize cron jobs for rent reminders
initCronJobs(io);

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use(mainRouter);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
