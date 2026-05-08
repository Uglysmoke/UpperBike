const { saveTrip } = require('./database');
const { getDistance } = require('./mapsAPI');
const { generatePaymentLink } = require('./paystackAPI');

// Simple in-memory database to keep track of user states
// In production, use Redis, PostgreSQL, or MongoDB
const userStates = {};

const STATE_NEW = 0;
const STATE_ASK_PICKUP = 1;
const STATE_ASK_DROPOFF = 2;
const STATE_CONFIRM_FARE = 3;

async function handleIncomingMessage(sender, message) {
    const text = message.trim().toLowerCase();
    
    // Initialize state if new user
    if (!userStates[sender]) {
        userStates[sender] = { state: STATE_NEW };
    }
    
    const user = userStates[sender];

    // If user wants to cancel at any time
    if (text === 'cancel') {
        userStates[sender] = { state: STATE_NEW };
        return "Your delivery request has been cancelled. Send 'Hi' when you're ready to book again.";
    }

    // State Machine
    switch (user.state) {
        case STATE_NEW:
            if (text === 'hi' || text === 'hello') {
                user.state = STATE_ASK_PICKUP;
                return "Welcome to UpperBike! 🚴💨\n\nWhere should we pick up your package? (e.g. 15 Marina Road)";
            } else {
                return "Send 'Hi' to start booking a delivery.";
            }
            break;

        case STATE_ASK_PICKUP:
            user.pickupLocation = message;
            user.state = STATE_ASK_DROPOFF;
            return `Got it! Pickup at: ${message}.\n\nWhere are we dropping it off? (e.g. Ikeja City Mall)`;

        case STATE_ASK_DROPOFF:
            user.dropoffLocation = message;
            
            // CALL GOOGLE MAPS API
            const distance = await getDistance(user.pickupLocation, user.dropoffLocation); 
            
            const pricePerKm = 300;
            const fare = distance * pricePerKm;
            
            user.distance = distance;
            user.fare = fare;
            user.state = STATE_CONFIRM_FARE;
            return `Great! \nPickup: ${user.pickupLocation}\nDrop-off: ${user.dropoffLocation}\n\nEstimated Distance: ${distance}km\nFare: ₦${fare}\n\nReply 'Yes' to confirm or 'Cancel' to stop.`;

        case STATE_CONFIRM_FARE:
            if (text === 'yes' || text === 'y') {
                return new Promise((resolve) => {
                    saveTrip(sender, user.pickupLocation, user.dropoffLocation, user.distance, user.fare, async (err, tripId) => {
                        if (err) {
                            user.state = STATE_NEW;
                            resolve("Oops, something went wrong saving your booking. Please try again.");
                            return;
                        }

                        // Generate Payment Link
                        const reference = `TRIP_${tripId}`;
                        const mockEmail = `${sender}@upperbike.com`; // Dummy email for paystack requirement
                        const paymentLink = await generatePaymentLink(mockEmail, user.fare, reference);

                        // Reset state
                        user.state = STATE_NEW;
                        
                        resolve(`🎉 Booking saved! (Trip ID: #${tripId})\n\n💳 *Payment Required*\nPlease pay ₦${user.fare} to secure your rider:\n👉 ${paymentLink}\n\nWe will dispatch your rider automatically as soon as payment is confirmed!`);
                    });
                });
            } else {
                return "Please reply 'Yes' to confirm, or 'Cancel' to start over.";
            }

        default:
            user.state = STATE_NEW;
            return "Sorry, I got confused. Let's start over. Send 'Hi'.";
    }
}

module.exports = {
    handleIncomingMessage
};
