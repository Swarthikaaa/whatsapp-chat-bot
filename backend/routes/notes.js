const express = require('express');
const router = express.Router();
const db = require('../database');

router.post('/add', (req, res) => {
    const { text } = req.body;
    db.run("INSERT INTO notes (text) VALUES (?)", [text], function(err) {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json({ id: this.lastID });
    });
});

router.get('/', (req, res) => {
    db.all("SELECT * FROM notes ORDER BY created_at DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json(rows);
    });
});

module.exports = router;
