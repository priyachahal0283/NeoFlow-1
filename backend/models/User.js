const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                'Please add a valid email',
            ],
        },
        password: {
            type: String,
            required: [true, 'Please add a password'],
            minlength: 6,
            select: false,
        },
        phoneNumber: {
            type: String,
            default: '',
        },
        dob: {
            type: String,
            default: '',
        },
        profilePicture: {
            type: String,
            default: '',
        },
        emailVerified: {
            type: Boolean,
            default: false,
        },
        emailVerificationOTPHash: {
            type: String,
            select: false,
            default: null,
        },
        emailVerificationOTPExpires: {
            type: Date,
            select: false,
            default: null,
        },
        emailVerificationAttempts: {
            type: Number,
            default: 0,
        },
        emailVerificationLastSentAt: {
            type: Date,
            default: null,
        },
        resetPasswordOTPHash: {
            type: String,
            select: false,
            default: null,
        },
        resetPasswordOTPExpires: {
            type: Date,
            select: false,
            default: null,
        },
        resetPasswordAttempts: {
            type: Number,
            default: 0,
        },
        resetPasswordLastSentAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Encrypt password using bcrypt before save
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
