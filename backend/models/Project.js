const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name for the project'],
        },
        description: {
            type: String,
            default: '',
        },
        dueDate: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            default: 'Active',
        },
        progress: {
            type: Number,
            default: 0,
        },
        teamId: {
            type: Number,
            default: null,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Project', projectSchema);
