const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/jira-sync', async (req, res) => {
    const { domain, email, token, jql } = req.body;
    if (!domain || !email || !token || !jql) return res.status(400).json({ error: 'Faltan credenciales.' });

    const auth = Buffer.from(`${email}:${token}`).toString('base64');
    const url = `https://${domain}/rest/api/3/search`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Authorization': `Basic ${auth}`, 'Accept': 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({ jql: jql, maxResults: 50, fields: ["summary", "status", "priority", "created", "description"] })
        });

        if (!response.ok) {
            const errData = await response.text();
            return res.status(response.status).json({ error: 'Error de Jira', details: errData });
        }
        res.json(await response.json());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Render inyecta el puerto en process.env.PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy corriendo en puerto ${PORT}`));
