const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');
const cors = require('cors');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to Database
connectDB();

const app = express();

// CORS middleware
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

// Start server
app.listen(PORT, async () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);

    if (!isEmailConfigured()) {
        console.warn('[NeoFlow] Brevo email credentials are not configured.');
    } else {
        const emailStatus = await verifyTransporter();

        if (emailStatus.verified) {
            console.log('[NeoFlow] Brevo API verified successfully.');
        } else {
            console.warn(`[NeoFlow] Brevo verification failed: ${emailStatus.error}`);
        }
    }
});