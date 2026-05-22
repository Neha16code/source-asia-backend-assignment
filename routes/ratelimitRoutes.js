// import express from 'express';
// const router = express.Router();

// // Maps to hold user data natively in-memory
// const requestTimestamps = new Map(); 
// const userStats = new Map();          

// // 1. POST /request
// router.post('/request', (req, res) => {
//     const { user_id, payload } = req.body;

//     // Validate inputs
//     if (!user_id || typeof user_id !== 'string' || user_id.trim() === '' || !payload) {
//         return res.status(400).json({ error: "Invalid input: user_id and payload are required." }); // [cite: 33]
//     }

//     const now = Date.now();
//     const oneMinuteAgo = now - 60000;

//     // Ensure structures exist for this specific user
//     if (!requestTimestamps.has(user_id)) requestTimestamps.set(user_id, []);
//     if (!userStats.has(user_id)) userStats.set(user_id, { accepted: 0, rejected: 0 });

//     let timestamps = requestTimestamps.get(user_id);
//     let stats = userStats.get(user_id);

//     // Evict timestamps older than 1 rolling minute
//     timestamps = timestamps.filter(time => time > oneMinuteAgo);

//     // Check if limit of 5 requests is reached
//     if (timestamps.length >= 5) { // [cite: 27]
//         stats.rejected += 1;
//         userStats.set(user_id, stats);
//         requestTimestamps.set(user_id, timestamps);
//         return res.status(429).json({ error: "Too Many Requests. Limit is 5 per minute." }); // [cite: 28, 29]
//     }

//     // Process valid entry
//     timestamps.push(now);
//     stats.accepted += 1;

//     requestTimestamps.set(user_id, timestamps);
//     userStats.set(user_id, stats);

//     return res.status(200).json({ status: "Accepted", user_id }); // [cite: 17, 18]
// });

// // 2. GET /stats
// router.get('/stats', (req, res) => {
//     const output = {};
//     for (let [user, data] of userStats.entries()) {
//         const activeTimestamps = (requestTimestamps.get(user) || [])
//             .filter(time => time > (Date.now() - 60000));

//         output[user] = {
//             accepted_requests_current_window: activeTimestamps.length, // [cite: 23]
//             cumulative_rejected_requests: data.rejected // [cite: 24]
//         };
//     }
//     res.status(200).json(output); // [cite: 25]
// });

// export default router;

import express from 'express';

const router = express.Router();

// ========================================
// In-Memory Storage
// ========================================

const requestTimestamps = new Map();
const userStats = new Map();

// ========================================
// POST /request
// Rate Limited Endpoint
// ========================================

router.post('/request', (req, res) => {

    const { user_id, payload } = req.body;

    // Input Validation
    if (
        !user_id ||
        typeof user_id !== 'string' ||
        user_id.trim() === '' ||
        payload === undefined
    ) {
        return res.status(400).json({
            error: 'Invalid input: user_id and payload are required.'
        });
    }

    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Initialize user storage
    if (!requestTimestamps.has(user_id)) {
        requestTimestamps.set(user_id, []);
    }

    if (!userStats.has(user_id)) {
        userStats.set(user_id, {
            accepted: 0,
            rejected: 0
        });
    }

    let timestamps = requestTimestamps.get(user_id);
    let stats = userStats.get(user_id);

    // Rolling 1-minute window cleanup
    timestamps = timestamps.filter(
        (time) => time > oneMinuteAgo
    );

    // Rate Limit Check
    if (timestamps.length >= 5) {

        stats.rejected += 1;

        userStats.set(user_id, stats);
        requestTimestamps.set(user_id, timestamps);

        return res.status(429).json({
            error: 'Too Many Requests. Limit is 5 requests per minute.'
        });
    }

    // Accept Request
    timestamps.push(now);

    stats.accepted += 1;

    requestTimestamps.set(user_id, timestamps);
    userStats.set(user_id, stats);

    return res.status(200).json({
        status: 'Accepted',
        user_id,
        timestamp: new Date()
    });
});

// ========================================
// GET /stats
// User Statistics
// ========================================

router.get('/stats', (req, res) => {

    const output = {};

    for (const [user, data] of userStats.entries()) {

        const activeTimestamps =
            (requestTimestamps.get(user) || []).filter(
                (time) => time > (Date.now() - 60000)
            );

        output[user] = {
            accepted_requests_current_window:
                activeTimestamps.length,

            cumulative_rejected_requests:
                data.rejected
        };
    }

    return res.status(200).json(output);
});

export default router;