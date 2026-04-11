const Project = require('../models/Project');

// @desc    Get all projects for the logged-in user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
    try {
        const projects = await Project.find({ user: req.user._id });
        res.json(projects);
    } catch (error) {
        res.status(500);
        next(error);
    }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res, next) => {
    try {
        const { name, description, dueDate, status, progress, teamId } = req.body;

        if (!name) {
            res.status(400);
            throw new Error('Project name is required');
        }

        const project = await Project.create({
            name,
            description,
            dueDate,
            status,
            progress,
            teamId,
            user: req.user._id,
        });

        res.status(201).json(project);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            res.status(404);
            throw new Error('Project not found');
        }

        // Check for user
        if (project.user.toString() !== req.user.id) {
            res.status(401);
            throw new Error('User not authorized');
        }

        await project.deleteOne();
        res.json({ id: req.params.id });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProjects,
    createProject,
    deleteProject,
};
