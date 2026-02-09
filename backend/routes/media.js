const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: './media/' });

router.post('/upload', upload.single('file'), (req, res) => {
    res.json({ filename: req.file.filename, original: req.file.originalname });
});

router.get('/list', (req, res) => {
    const fs = require('fs');
    const files = fs.readdirSync('./media');
    res.json(files);
});

module.exports = router;
