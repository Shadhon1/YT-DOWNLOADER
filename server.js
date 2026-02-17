const express = require('express');
const ytdl = require('@distube/ytdl-core');
const cors = require('cors');
const path = require('path');
const https = require('https');
const app = express();

// CORS settings for Render
app.use(cors({ origin: '*' }));
app.use(express.static('.'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/ping', (req, res) => res.send('Awake'));

app.get('/get-url', async (req, res) => {
    const videoURL = req.query.url;
    if (!videoURL) return res.status(400).json({ error: 'URL required' });

    try {
        // Fetching info with User-Agent to bypass simple blocks
        const info = await ytdl.getInfo(videoURL, {
            requestOptions: {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                    'Accept-Language': 'en-US,en;q=0.9'
                }
            }
        });

        const format = ytdl.chooseFormat(info.formats, { 
            quality: 'highest', 
            filter: 'audioandvideo' 
        });

        if (!format) throw new Error("No suitable format found");

        res.json({ bypassUrl: format.url });

    } catch (err) {
        console.error("Error Log:", err.message);
        res.status(500).json({ error: "YouTube blocked this request. Try another link or wait." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server LIVE: http://localhost:${PORT}`);
    
    // Self-Ping to prevent Render Sleep (Change the URL after deployment)
    const MY_RENDER_URL = 'https://yt-downloader-vvgg.onrender.com/ping';
    setInterval(() => {
        https.get(MY_RENDER_URL, (res) => console.log('Self-ping success')).on('error', (e) => console.log('Ping failed'));
    }, 280000); // 4.6 minutes
});
