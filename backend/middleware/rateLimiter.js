const rateLimit = require('express-rate-limit');

/**
 * Standard rate limiter for registration and login attempts
 * 15 requests per 15 minutes per IP
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many authentication attempts from this IP, please try again in 15 minutes.',
    },
});

/**
 * Rate limiter for OTP verification attempts
 * 10 requests per 15 minutes per IP
 */
const otpVerificationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many verification attempts, please try again in 15 minutes.',
    },
});

/**
 * Strict rate limiter for resending OTP codes
 * 5 requests per 15 minutes per IP
 */
const otpResendLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many resend requests, please try again in 15 minutes.',
    },
});

/**
 * Rate limiter for password reset requests
 * 5 requests per 15 minutes per IP
 */
const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: 'Too many password reset requests, please try again in 15 minutes.',
    },
});

module.exports = {
    authLimiter,
    otpVerificationLimiter,
    otpResendLimiter,
    passwordResetLimiter,
};
