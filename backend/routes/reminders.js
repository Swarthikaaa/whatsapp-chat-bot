const express = require('express');
const router = express.Router();
const cron = require('node-cron');
const { client } = require('../whatsapp');

let tasks = [];

router.post('/add', (req, res) => {
    const { number, message, cronTime } = req.body; // cronTime like '0 9 * * *' daily at 9:00
    try {
        const job = cron.schedule(cronTime, async () => {
            const chatId = number.includes('@') ? number : number + '@c.us';
            await client.sendMessage(chatId, message);
        });
        tasks.push({ number, message, cronTime });
        res.json({ status: 'Reminder scheduled' });
    } catch (e) {
        console.error(e);
        res.status(400).json({ error: 'Invalid cron' });
    }
});

router.get('/', (req, res) => {
    res.json(tasks);
});

module.exports = router;
