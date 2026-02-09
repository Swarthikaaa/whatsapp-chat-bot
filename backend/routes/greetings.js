const express = require('express');
const router = express.Router();
const db = require('../database');
const cron = require('node-cron');
const { client } = require('../whatsapp');

// Add birthday
router.post('/birthday/add', (req, res) => {
    const { name, number, date } = req.body; // date YYYY-MM-DD
    db.run("INSERT INTO birthdays (name, number, date) VALUES (?, ?, ?)", [name, number, date], function(err) {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json({ id: this.lastID });
    });
});

router.get('/birthday/list', (req, res) => {
    db.all("SELECT * FROM birthdays", [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json(rows);
    });
});

// Daily cron to check birthdays at 8:00 AM server time
cron.schedule('0 8 * * *', () => {
    db.all("SELECT * FROM birthdays", [], async (err, rows) => {
        if (err) return;
        const today = new Date().toISOString().slice(0,10);
        for (let b of rows) {
            if (b.date === today) {
                const chatId = b.number.includes('@') ? b.number : b.number + '@c.us';
                await client.sendMessage(chatId, `🎉 Happy Birthday ${b.name}! Wishing you a wonderful day!`);
            }
        }
    });
});

module.exports = router;
