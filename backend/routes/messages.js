const express = require('express');
const router = express.Router();
const { client } = require('../whatsapp');

// Single message
router.post('/send', async (req, res) => {
    const { number, message } = req.body;
    try {
        const chatId = number.includes('@') ? number : number + '@c.us';
        await client.sendMessage(chatId, message);
        res.json({ status: 'Message sent' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Send failed' });
    }
});

module.exports = router;
