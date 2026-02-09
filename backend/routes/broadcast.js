const express = require('express');
const router = express.Router();
const { client } = require('../whatsapp');

// Send to groups by group name (exact match) or by group chatId
router.post('/group', async (req, res) => {
    const { group, message } = req.body; // group name or id
    try {
        const chats = await client.getChats();
        let target = chats.find(c => (c.isGroup && (c.name === group || c.id._serialized === group)));
        if (!target) return res.status(404).json({ error: 'Group not found' });
        await client.sendMessage(target.id._serialized, message);
        res.json({ status: 'Sent to group' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Broadcast failed' });
    }
});

// Broadcast to multiple numbers (array)
router.post('/numbers', async (req, res) => {
    const { numbers, message } = req.body; // numbers: ["9198...","91..."]
    try {
        for (let n of numbers) {
            const chatId = n.includes('@') ? n : n + '@c.us';
            await client.sendMessage(chatId, message);
        }
        res.json({ status: 'Broadcast to numbers completed' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Broadcast failed' });
    }
});

module.exports = router;
