// In a real production app, you would use axios to call the Google Maps API
// const axios = require('axios');
// const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

/**
 * Calculates the distance between two locations.
 * Currently uses a mock function. Replace with real API call later.
 */
async function getDistance(origin, destination) {
    console.log(`[Google Maps API] Calculating distance from '${origin}' to '${destination}'...`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    /* 
    // REAL IMPLEMENTATION (Uncomment when you have an API key)
    try {
        const response = await axios.get(`https://maps.googleapis.com/maps/api/distancematrix/json`, {
            params: {
                origins: origin,
                destinations: destination,
                key: GOOGLE_MAPS_API_KEY
            }
        });
        
        const data = response.data;
        if (data.status === 'OK' && data.rows[0].elements[0].status === 'OK') {
            const distanceText = data.rows[0].elements[0].distance.text; // e.g., "15.4 km"
            const distanceValue = data.rows[0].elements[0].distance.value; // e.g., 15400 (in meters)
            return distanceValue / 1000; // Return in KM
        }
        throw new Error("Could not calculate distance");
    } catch(err) {
        console.error(err);
        return 5; // fallback
    }
    */

    // MOCK IMPLEMENTATION
    // Generate a random but realistic city distance (2km to 15km)
    const distanceKm = Math.floor(Math.random() * 14) + 2;
    console.log(`[Google Maps API] Result: ${distanceKm} km`);
    
    return distanceKm;
}

module.exports = {
    getDistance
};
