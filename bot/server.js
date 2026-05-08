require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { handleIncomingMessage } = require('./botLogic');
const { updateTripStatus } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// This is the webhook endpoint that WhatsApp/Termii will call
app.post('/webhook', async (req, res) => {
    console.log('\n--- Incoming Webhook ---');
    console.log(JSON.stringify(req.body, null, 2));

    // For local testing, we'll assume a simplified payload structure
    // Normally you'd parse Meta's or Termii's specific JSON structure here.
    const sender = req.body.sender || req.body.from;
    const message = req.body.message || req.body.text;

    if (sender && message) {
        // Pass to our state machine
        const reply = await handleIncomingMessage(sender, message);
        console.log(`Bot reply to ${sender}: ${reply}`);
        
        // In production, you would call the WhatsApp API to send 'reply' back to 'sender'
        // e.g., axios.post('https://api.whatsapp.com/v1/messages', { ... })
        
        res.status(200).send({ status: 'success', reply: reply });
    } else {
        res.status(400).send({ status: 'error', message: 'Invalid payload' });
    }
});

// This is the webhook endpoint that Paystack will call
app.post('/paystack-webhook', (req, res) => {
    console.log('\n--- Paystack Webhook Received ---');
    const event = req.body;

    // In production, you MUST verify the Paystack signature here using crypto
    // using your PAYSTACK_SECRET_KEY to ensure the request is actually from Paystack.

    if (event.event === 'charge.success') {
        const reference = event.data.reference; // e.g., "TRIP_1"
        const tripId = reference.split('_')[1];

        updateTripStatus(tripId, 'PAID', (err) => {
            if (!err) {
                console.log(`💰 Payment confirmed for Trip #${tripId}. Dispatched rider!`);
                // In production, you would send a WhatsApp message to the user here
                // to let them know the rider is on the way!
            }
        });
    }

    res.sendStatus(200);
});

// A simple GET endpoint to verify the server is running
app.get('/', (req, res) => {
    res.send('UpperBike Webhook Server is running!');
});

app.listen(PORT, () => {
    console.log(`🚀 UpperBike Bot Server running on http://localhost:${PORT}`);
    console.log(`To test locally, send a POST request to http://localhost:${PORT}/webhook`);
    console.log(`Example Body: { "sender": "12345", "message": "Hi" }`);
});
