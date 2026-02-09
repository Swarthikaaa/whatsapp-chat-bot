const express = require('express');
const cors = require('cors');
const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());
app.use('/media', express.static(__dirname + '/media'));

// Routes
app.use('/messages', require('./routes/messages'));
app.use('/broadcast', require('./routes/broadcast'));
app.use('/reminders', require('./routes/reminders'));
app.use('/notes', require('./routes/notes'));
app.use('/autoreply', require('./routes/autoReply'));
app.use('/triggers', require('./routes/triggers'));
app.use('/greetings', require('./routes/greetings'));
app.use('/media-api', require('./routes/media'));

app.listen(port, () => {
    console.log(`Backend running at http://localhost:${port}`);
});
