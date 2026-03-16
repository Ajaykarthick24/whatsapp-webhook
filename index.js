const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

const VERIFY_TOKEN = "maketoken";
const MAKE_WEBHOOK_URL = "https://hook.us2.make.com/3shxxdysvag5fjxlwrned4blzq732pxj";

// Meta verification - This is the key fix
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log('Verification request received');
  console.log('Mode:', mode);
  console.log('Token:', token);

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WEBHOOK VERIFIED SUCCESSFULLY');
    res.status(200).send(challenge);
  } else {
    console.log('Verification failed');
    res.sendStatus(403);
  }
});

// Forward real WhatsApp messages to Make.com
app.post('/webhook', async (req, res) => {
  try {
    console.log('Message received:', JSON.stringify(req.body));
    await axios.post(MAKE_WEBHOOK_URL, req.body);
    console.log('Forwarded to Make.com successfully');
    res.sendStatus(200);
  } catch (err) {
    console.error('Error forwarding to Make.com:', err);
    res.sendStatus(500);
  }
});

// Health check - keeps server awake
app.get('/health', (req, res) => {
  res.send('WhatsApp Bot is running! 🤖');
});

app.get('/', (req, res) => {
  res.send('AjayBot is live!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
