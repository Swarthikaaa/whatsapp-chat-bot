const express = require('express');
const router = express.Router();
const db = require('../database');
const { client } = require('../whatsapp');

// Add rule with optional context (work/family/any)
router.post('/add', (req, res) => {
    const { keyword, reply, context } = req.body;
    db.run("INSERT INTO rules (keyword, reply, context) VALUES (?, ?, ?)", [keyword, reply, context || 'any'], function(err) {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json({ id: this.lastID });
    });
});

router.get('/', (req, res) => {
    db.all("SELECT * FROM rules", [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json(rows);
    });
});

// Listener applies rules on incoming messages
client.on('message', async msg => {
    try {
        const body = msg.body || '';
        if (!body) return;
        db.all("SELECT * FROM rules", [], async (err, rows) => {
            if (err) return;
            for (let r of rows) {
                if (body.toLowerCase().includes(r.keyword.toLowerCase())) {
                    await msg.reply(r.reply);
                    return;
                }
            }
            // no rule matched - optional: AI fallback could be placed here
        });
    } catch (e) {
        console.error('Auto-reply error', e);
    }
});

module.exports = router;
