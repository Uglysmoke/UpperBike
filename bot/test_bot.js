async function testBot() {
    const url = 'http://localhost:3000/webhook';
    const sender = '08011223344';
    
    async function sendMessage(msg) {
        console.log(`\nUser: ${msg}`);
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sender, message: msg })
        });
        const data = await res.json();
        console.log(`Bot : ${data.reply}`);
    }

    try {
        await sendMessage('Hi');
        await sendMessage('15 Marina Road');
        await sendMessage('Ikeja City Mall');
        await sendMessage('Yes');
        
        // Simulate a delay before payment
        console.log('\n--- Waiting 2 seconds for user to pay via Paystack... ---');
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate Paystack Webhook
        console.log('\n[Simulating Paystack Webhook] User completed payment!');
        await fetch('http://localhost:3000/paystack-webhook', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                event: 'charge.success',
                data: { reference: 'TRIP_2' } // It will be 2 since this is the second trip
            })
        });
        
    } catch (e) {
        console.error('Test failed:', e.message);
    }
}

testBot();
