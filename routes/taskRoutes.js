const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const Task = require("../models/Task");

// Check logged-in user
function getUserId(req) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return null;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded.userId;
    } catch (error) {
        return null;
    }
}

// Create a task
router.post("/", async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const task = new Task({
            ...req.body,
            userId: userId
        });

        const savedTask = await task.save();

        res.status(201).json(savedTask);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// Get only the logged-in user's tasks
router.get("/", async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "Please login first"
            });
        }

        const tasks = await Task.find({ userId: userId });

        res.json(tasks);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// Get one task
router.get("/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        res.json(task);

    } catch (error) {
        res.status(404).json({
            message: "Task not found"
        });
    }
});


// Update a task
router.put("/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedTask);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// Delete a task
router.delete("/:id", async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;