const express = require('express');
const bodyParser = require('body-parser');
const { OAuth2Client } = require('google-auth-library');
const path = require('path');

const CLIENT_ID = '709671274369-1hif63tq9ma79vjnlsbr0gr5lns0ju9u.apps.googleusercontent.com';
const client = new OAuth2Client(CLIENT_ID);

const app = express();
app.use(bodyParser.json());

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Verify Google token
app.post('/verify-token', async (req, res) => {
  const { credential } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: CLIENT_ID
    });
    const payload = ticket.getPayload();
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(401).json({ error: 'Token verification failed' });
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
