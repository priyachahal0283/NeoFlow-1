const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name for the task'],
        },
        description: {
            type: String,
            default: '',
        },
        priority: {
            type: String,
            default: 'Medium',
            enum: ['High', 'Medium', 'Low'],
        },
        status: {
            type: String,
            default: 'Todo',
            enum: ['Todo', 'In Progress', 'Under Review', 'Done'],
        },
        assignee: {
            type: String,
            default: '',
        },
        project: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Project',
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

module.exports = mongoose.model('Task', taskSchema);
