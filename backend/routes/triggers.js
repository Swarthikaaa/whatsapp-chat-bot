const express = require('express');
const router = express.Router();
const db = require('../database');
const { client, MessageMedia } = require('../whatsapp');
const path = require('path');

// Add trigger: keyword -> send media or text (type=text/media)
router.post('/add', (req, res) => {
    const { keyword, type, payload } = req.body; // payload: text or media filename in /media
    db.run("INSERT INTO triggers (keyword, type, payload) VALUES (?, ?, ?)", [keyword, type, payload], function(err) {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json({ id: this.lastID });
    });
});

router.get('/', (req, res) => {
    db.all("SELECT * FROM triggers", [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'DB error' });
        res.json(rows);
    });
});

// Listener applies triggers and sends media/text
client.on('message', async msg => {
    try {
        const body = msg.body || '';
        if (!body) return;
        db.all("SELECT * FROM triggers", [], async (err, rows) => {
            if (err) return;
            for (let t of rows) {
                if (body.toLowerCase().includes(t.keyword.toLowerCase())) {
                    if (t.type === 'text') {
                        await msg.reply(t.payload);
                    } else if (t.type === 'media') {
                        const mediaPath = path.resolve('./media/' + t.payload);
                        const media = MessageMedia.fromFilePath(mediaPath);
                        await client.sendMessage(msg.from, media);
                    }
                    return;
                }
            }
        });
    } catch (e) {
        console.error('Trigger error', e);
    }
});

module.exports = router;
