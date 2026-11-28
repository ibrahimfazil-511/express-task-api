const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
let nextTaskId = 1;
const tasks = [];

// Middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/tasks', (req, res) => {
    res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
    const { title, description = '' } = req.body || {};

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ error: 'A task title is required.' });
    }

    if (typeof description !== 'string') {
        return res.status(400).json({ error: 'Description must be text.' });
    }

    const task = {
        id: nextTaskId++,
        title: title.trim(),
        description: description.trim(),
        completed: false,
    };

    tasks.push(task);
    res.status(201).json(task);
});

app.put('/api/tasks/:id', (req, res) => {
    const task = tasks.find((item) => item.id === Number(req.params.id));

    if (!task) {
        return res.status(404).json({ error: 'Task not found.' });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Task updates must be a JSON object.' });
    }

    const { title, description, completed } = req.body;

    if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
        return res.status(400).json({ error: 'Task title must be a non-empty string.' });
    }

    if (description !== undefined && typeof description !== 'string') {
        return res.status(400).json({ error: 'Description must be text.' });
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'Completed must be true or false.' });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (completed !== undefined) task.completed = completed;

    res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
    const taskIndex = tasks.findIndex((item) => item.id === Number(req.params.id));

    if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found.' });
    }

    tasks.splice(taskIndex, 1);
    res.status(204).end();
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});