require('dotenv').config();

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Store users and exercises
const users = [];
const exercises = [];

// Homepage
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/index.html');
});

// Create a new user
app.post('/api/users', (req, res) => {
    const user = {
        username: req.body.username,
        _id: crypto.randomBytes(12).toString('hex')
    };

    users.push(user);

    res.json(user);
});

// Retrieve all users
app.get('/api/users', (req, res) => {
    res.json(users);
});

// Add an exercise
app.post('/api/users/:_id/exercises', (req, res) => {

    const user = users.find(
        u => u._id === req.params._id
    );

    if (!user) {
        return res.json({ error: 'User not found' });
    }

    const description = req.body.description;
    const duration = Number(req.body.duration);

    const date = req.body.date
        ? new Date(req.body.date)
        : new Date();

    if (isNaN(date.getTime())) {
        return res.json({ error: 'Invalid date' });
    }

    const exercise = {
        userId: user._id,
        description: description,
        duration: duration,
        date: date
    };

    exercises.push(exercise);

    res.json({
        _id: user._id,
        username: user.username,
        description: exercise.description,
        duration: exercise.duration,
        date: exercise.date.toDateString()
    });
});

// Retrieve exercise logs
app.get('/api/users/:_id/logs', (req, res) => {

    const user = users.find(
        u => u._id === req.params._id
    );

    if (!user) {
        return res.json({ error: 'User not found' });
    }

    let logs = exercises.filter(
        e => e.userId === user._id
    );

    const { from, to, limit } = req.query;

    // Filter starting date
    if (from) {
        logs = logs.filter(
            e => e.date >= new Date(from)
        );
    }

    // Filter ending date
    if (to) {
        logs = logs.filter(
            e => e.date <= new Date(to)
        );
    }

    // Limit returned records
    if (limit) {
        logs = logs.slice(0, Number(limit));
    }

    res.json({
        _id: user._id,
        username: user.username,
        count: logs.length,
        log: logs.map(e => ({
            description: e.description,
            duration: e.duration,
            date: e.date.toDateString()
        }))
    });
});

// Start server
const listener = app.listen(
    process.env.PORT || 3000,
    () => {
        console.log(
            'Your app is listening on port ' +
            listener.address().port
        );
    }
);