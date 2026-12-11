const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to Database
connectDB();

const app = express();

// CORS middleware
// CORS middleware
const cors = require("cors");

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://neo-flow-1.vercel.app"
    ],
    credentials: true
}));

// Body parser
app.use(express.json());

// Set static folder
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Root route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const { isEmailConfigured, verifyTransporter } = require('./utils/emailService');

app.listen(PORT, async () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    if (!isEmailConfigured()) {
        console.log('[NeoFlow] SMTP email credentials are not configured in .env.');
        console.log('[NeoFlow] To enable real verification emails, configure SMTP_USER and SMTP_PASS (see .env.example).');
    } else {
        const smtpStatus = await verifyTransporter();
        if (smtpStatus.verified) {
            console.log(`[NeoFlow] SMTP verified successfully (${smtpStatus.host}:${smtpStatus.port}). Ready to deliver emails.`);
        } else {
            console.warn(`[NeoFlow Warning] SMTP verification failed: ${smtpStatus.error}`);
        }
    }
});

// Force nodemon restart
