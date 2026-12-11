const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendVerificationEmail, sendPasswordResetEmail, isEmailConfigured } = require('../utils/emailService');

// Hash OTP using SHA-256 for secure storage
const hashOTP = (otp) => {
    return crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
};

// Generate a cryptographically secure 6-digit numeric OTP
const generateSixDigitOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// Email validation regex supporting standard modern email formats
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @desc    Register a new user & send verification OTP
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide name, email, and password.' });
        }

        const trimmedName = name.trim();
        const trimmedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 2) {
            return res.status(400).json({ message: 'Name must be at least 2 characters long.' });
        }

        if (!EMAIL_REGEX.test(trimmedEmail)) {
            return res.status(400).json({ message: 'Please provide a valid email address.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
        }

        if (confirmPassword && password !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match.' });
        }

        const existingUser = await User.findOne({ email: trimmedEmail });

        if (existingUser) {
            if (existingUser.emailVerified) {
                return res.status(400).json({ message: 'An account with this email already exists. Please log in.' });
            }

            // Existing unverified user retrying registration: update info & refresh OTP
            const otp = generateSixDigitOTP();
            existingUser.name = trimmedName;
            existingUser.password = password; // pre-save hook will hash password
            existingUser.emailVerificationOTPHash = hashOTP(otp);
            existingUser.emailVerificationOTPExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
            existingUser.emailVerificationAttempts = 0;
            existingUser.emailVerificationLastSentAt = new Date();
            await existingUser.save();

            try {
                await sendVerificationEmail(existingUser.email, existingUser.name, otp);
            } catch (emailErr) {
                console.error('[Registration] Failed to send email:', emailErr.message);
                return res.status(500).json({
                    message: emailErr.isConfigError
                        ? 'Account registered, but email service is not configured. Please configure SMTP in backend/.env.'
                        : `Account registered, but email delivery failed: ${emailErr.message}`,
                    email: existingUser.email,
                    emailVerified: false,
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Verification code sent to your email. Please verify your account.',
                email: existingUser.email,
                emailVerified: false,
            });
        }

        // New user registration
        const otp = generateSixDigitOTP();
        const user = await User.create({
            name: trimmedName,
            email: trimmedEmail,
            password,
            emailVerified: false,
            emailVerificationOTPHash: hashOTP(otp),
            emailVerificationOTPExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
            emailVerificationAttempts: 0,
            emailVerificationLastSentAt: new Date(),
        });

        try {
            await sendVerificationEmail(user.email, user.name, otp);
        } catch (emailErr) {
            console.error('[Registration] Failed to send email:', emailErr.message);
            return res.status(500).json({
                message: emailErr.isConfigError
                    ? 'Account registered, but email service is not configured. Please configure SMTP in backend/.env.'
                    : `Account registered, but email delivery failed: ${emailErr.message}`,
                email: user.email,
                emailVerified: false,
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Registration successful! A 6-digit verification code has been sent to your email.',
            email: user.email,
            emailVerified: false,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Verify email address using 6-digit OTP
// @route   POST /api/auth/verify-email
// @access  Public
const verifyEmail = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and verification code are required.' });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const trimmedOTP = String(otp).trim();

        if (!/^\d{6}$/.test(trimmedOTP)) {
            return res.status(400).json({ message: 'Verification code must be exactly 6 digits.' });
        }

        const user = await User.findOne({ email: trimmedEmail })
            .select('+emailVerificationOTPHash +emailVerificationOTPExpires +emailVerificationAttempts');

        if (!user) {
            return res.status(404).json({ message: 'No account found with this email address.' });
        }

        if (user.emailVerified) {
            const token = generateToken(user._id);
            return res.status(200).json({
                message: 'Email is already verified.',
                _id: user._id,
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber,
                dob: user.dob,
                profilePicture: user.profilePicture,
                emailVerified: true,
                token,
            });
        }

        // Check verification attempts limit
        if (user.emailVerificationAttempts >= 5) {
            return res.status(400).json({
                message: 'Maximum verification attempts exceeded. Please request a new verification code.',
            });
        }

        // Check expiration
        if (!user.emailVerificationOTPExpires || user.emailVerificationOTPExpires < new Date()) {
            return res.status(400).json({
                message: 'Verification code has expired. Please request a new code.',
            });
        }

        // Compare OTP hash
        const hashedInput = hashOTP(trimmedOTP);
        if (hashedInput !== user.emailVerificationOTPHash) {
            user.emailVerificationAttempts += 1;
            await user.save();

            const remainingAttempts = Math.max(0, 5 - user.emailVerificationAttempts);
            return res.status(400).json({
                message: remainingAttempts > 0
                    ? `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`
                    : 'Invalid verification code. Maximum attempts exceeded. Please request a new code.',
                attemptsRemaining: remainingAttempts,
            });
        }

        // OTP is valid - verify user and clear OTP fields
        user.emailVerified = true;
        user.emailVerificationOTPHash = null;
        user.emailVerificationOTPExpires = null;
        user.emailVerificationAttempts = 0;
        await user.save();

        const token = generateToken(user._id);

        return res.status(200).json({
            message: 'Email successfully verified! Welcome to NeoFlow.',
            _id: user._id,
            name: user.name,
            email: user.email,
            phoneNumber: user.phoneNumber,
            dob: user.dob,
            profilePicture: user.profilePicture,
            emailVerified: true,
            token,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Resend verification OTP
// @route   POST /api/auth/resend-otp
// @access  Public
const resendVerificationOTP = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email address is required.' });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: trimmedEmail })
            .select('+emailVerificationLastSentAt');

        if (!user) {
            return res.status(404).json({ message: 'No account found with this email address.' });
        }

        if (user.emailVerified) {
            return res.status(400).json({ message: 'Account email is already verified. Please log in.' });
        }

        // Enforce 60-second cooldown between resends
        if (user.emailVerificationLastSentAt) {
            const timeSinceLast = Date.now() - new Date(user.emailVerificationLastSentAt).getTime();
            if (timeSinceLast < 60000) {
                const secondsLeft = Math.ceil((60000 - timeSinceLast) / 1000);
                return res.status(429).json({
                    message: `Please wait ${secondsLeft} second${secondsLeft === 1 ? '' : 's'} before requesting a new code.`,
                    secondsLeft,
                });
            }
        }

        const otp = generateSixDigitOTP();
        user.emailVerificationOTPHash = hashOTP(otp);
        user.emailVerificationOTPExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        user.emailVerificationAttempts = 0;
        user.emailVerificationLastSentAt = new Date();
        await user.save();

        try {
            await sendVerificationEmail(user.email, user.name, otp);
        } catch (emailErr) {
            console.error('[Resend OTP] Failed to send email:', emailErr.message);
            return res.status(500).json({
                message: emailErr.isConfigError
                    ? 'Email service is not configured. Please set SMTP credentials in backend/.env.'
                    : `Email delivery failed: ${emailErr.message}`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'A new 6-digit verification code has been sent to your email.',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Authenticate user & return token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password.' });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: trimmedEmail }).select('+password');

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        // Backward compatibility for existing users registered prior to verification system
        if (user.emailVerified === undefined || user.emailVerified === null) {
            user.emailVerified = true;
            await user.save();
        }

        // Enforce verified status
        if (!user.emailVerified) {
            return res.status(403).json({
                message: 'Your email has not been verified yet. Please verify your email to log in.',
                unverified: true,
                email: user.email,
            });
        }

        return res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phoneNumber: user.phoneNumber,
            dob: user.dob,
            profilePicture: user.profilePicture,
            emailVerified: true,
            token: generateToken(user._id),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Request password reset OTP code
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Please provide an email address.' });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: trimmedEmail }).select('+resetPasswordLastSentAt');

        // Prevent account enumeration by returning generic success even if user not found
        if (!user) {
            return res.status(200).json({
                message: 'If an account exists with this email, a password reset code has been sent.',
            });
        }

        // Check 60-second cooldown
        if (user.resetPasswordLastSentAt) {
            const timeSinceLast = Date.now() - new Date(user.resetPasswordLastSentAt).getTime();
            if (timeSinceLast < 60000) {
                const secondsLeft = Math.ceil((60000 - timeSinceLast) / 1000);
                return res.status(429).json({
                    message: `Please wait ${secondsLeft} second${secondsLeft === 1 ? '' : 's'} before requesting another code.`,
                    secondsLeft,
                });
            }
        }

        const otp = generateSixDigitOTP();
        user.resetPasswordOTPHash = hashOTP(otp);
        user.resetPasswordOTPExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        user.resetPasswordAttempts = 0;
        user.resetPasswordLastSentAt = new Date();
        await user.save();

        try {
            await sendPasswordResetEmail(user.email, user.name, otp);
        } catch (emailErr) {
            console.error('[Forgot Password] Email send failure:', emailErr.message);
            return res.status(500).json({
                message: emailErr.isConfigError
                    ? 'Email service is not configured. Please set SMTP credentials in backend/.env.'
                    : `Email delivery failed: ${emailErr.message}`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'If an account exists with this email, a password reset code has been sent.',
            email: user.email,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password using 6-digit OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, newPassword, confirmPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: 'Email, verification code, and new password are required.' });
        }

        const trimmedEmail = email.trim().toLowerCase();
        const trimmedOTP = String(otp).trim();

        if (!/^\d{6}$/.test(trimmedOTP)) {
            return res.status(400).json({ message: 'Verification code must be exactly 6 digits.' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
        }

        if (confirmPassword && newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match.' });
        }

        const user = await User.findOne({ email: trimmedEmail })
            .select('+resetPasswordOTPHash +resetPasswordOTPExpires +resetPasswordAttempts');

        if (!user) {
            return res.status(400).json({ message: 'Invalid password reset request.' });
        }

        if (user.resetPasswordAttempts >= 5) {
            return res.status(400).json({
                message: 'Maximum reset attempts exceeded. Please request a new code.',
            });
        }

        if (!user.resetPasswordOTPExpires || user.resetPasswordOTPExpires < new Date()) {
            return res.status(400).json({
                message: 'Password reset code has expired. Please request a new code.',
            });
        }

        const hashedInput = hashOTP(trimmedOTP);
        if (hashedInput !== user.resetPasswordOTPHash) {
            user.resetPasswordAttempts += 1;
            await user.save();

            const remainingAttempts = Math.max(0, 5 - user.resetPasswordAttempts);
            return res.status(400).json({
                message: remainingAttempts > 0
                    ? `Invalid reset code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`
                    : 'Invalid reset code. Maximum attempts exceeded. Please request a new code.',
                attemptsRemaining: remainingAttempts,
            });
        }

        // Set new password (pre-save hook will hash with bcrypt)
        user.password = newPassword;
        user.resetPasswordOTPHash = null;
        user.resetPasswordOTPExpires = null;
        user.resetPasswordAttempts = 0;
        // Also ensure user's email is verified now that they verified via reset code
        user.emailVerified = true;
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully! You can now log in with your new password.',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                phoneNumber: user.phoneNumber,
                dob: user.dob,
                profilePicture: user.profilePicture,
                emailVerified: user.emailVerified,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.phoneNumber = req.body.phoneNumber || user.phoneNumber;
            user.dob = req.body.dob || user.dob;

            if (req.file) {
                user.profilePicture = `/uploads/${req.file.filename}`;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phoneNumber: updatedUser.phoneNumber,
                dob: updatedUser.dob,
                profilePicture: updatedUser.profilePicture,
                emailVerified: updatedUser.emailVerified,
                token: generateToken(updatedUser._id),
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerUser,
    verifyEmail,
    resendVerificationOTP,
    loginUser,
    forgotPassword,
    resetPassword,
    getUserProfile,
    updateUserProfile,
};
