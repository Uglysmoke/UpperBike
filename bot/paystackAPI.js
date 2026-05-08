/**
 * Simulates generating a Paystack payment link.
 * In production, you would call the Paystack API:
 * POST https://api.paystack.co/transaction/initialize
 */
async function generatePaymentLink(email, amount, reference) {
    console.log(`[Paystack API] Generating payment link for ${email} - Amount: ₦${amount}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    /*
    // REAL IMPLEMENTATION
    const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY;
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: email,
            amount: amount * 100, // Paystack uses kobo
            reference: reference,
            callback_url: "https://upperbike.com/payment-success"
        })
    });
    
    const data = await response.json();
    if (data.status) {
        return data.data.authorization_url;
    }
    throw new Error("Could not generate payment link");
    */

    // MOCK IMPLEMENTATION
    const mockLink = `https://checkout.paystack.com/mock_${reference}`;
    console.log(`[Paystack API] Generated link: ${mockLink}`);
    
    return mockLink;
}

module.exports = {
    generatePaymentLink
};
