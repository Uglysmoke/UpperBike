const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database (this will create upperbike.db file if it doesn't exist)
const dbPath = path.resolve(__dirname, 'upperbike.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('✅ Connected to the SQLite database.');
        
        // Create the trips table
        db.run(`CREATE TABLE IF NOT EXISTS trips (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_phone TEXT,
            pickup_location TEXT,
            dropoff_location TEXT,
            distance_km REAL,
            fare INTEGER,
            status TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error creating table', err.message);
            }
        });
    }
});

// Function to save a new trip
function saveTrip(userPhone, pickup, dropoff, distance, fare, callback) {
    const sql = `INSERT INTO trips (user_phone, pickup_location, dropoff_location, distance_km, fare, status) 
                 VALUES (?, ?, ?, ?, ?, 'BOOKED')`;
    
    db.run(sql, [userPhone, pickup, dropoff, distance, fare], function(err) {
        if (err) {
            console.error('Error saving trip:', err.message);
            callback(err, null);
        } else {
            console.log(`✅ Trip saved successfully with ID: ${this.lastID}`);
            callback(null, this.lastID);
        }
    });
}

// Function to update trip status (e.g. from PENDING_PAYMENT to PAID)
function updateTripStatus(tripId, status, callback) {
    db.run(`UPDATE trips SET status = ? WHERE id = ?`, [status, tripId], function(err) {
        if (err) {
            console.error('Error updating trip:', err.message);
            if (callback) callback(err);
        } else {
            console.log(`✅ Trip #${tripId} status updated to: ${status}`);
            if (callback) callback(null);
        }
    });
}

// Function to view all trips (for our verification later)
function getAllTrips(callback) {
    db.all(`SELECT * FROM trips ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}

module.exports = {
    saveTrip,
    getAllTrips,
    updateTripStatus,
    db
};
