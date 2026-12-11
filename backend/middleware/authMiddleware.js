const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');

            if (!user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            // Reject access to protected routes if email is unverified
            if (user.emailVerified === false) {
                return res.status(403).json({
                    message: 'Account email is not verified. Please verify your email to access this resource.',
                    unverified: true,
                    email: user.email,
                });
            }

            req.user = user;
            return next();
        } catch (error) {
            console.error('[Protect Middleware Error]', error.message);
            return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token provided' });
    }
};

module.exports = { protect };
