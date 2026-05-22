// import express from 'express';
// import rateLimitRoutes from './routes/rateLimitRoutes.js';
// import productRoutes from './routes/productRoutes.js';

// const app = express();
// const PORT = 3000;

// // Parse incoming JSON payloads automatically
// app.use(express.json());

// // Attach our assignment modules
// app.use('/', rateLimitRoutes);
// app.use('/products', productRoutes);

// app.listen(PORT, () => {
//     console.log(`Server successfully running on http://localhost:${PORT}`);
// });

import express from 'express';
import rateLimitRoutes from './routes/rateLimitRoutes.js';
import productRoutes from './routes/productRoutes.js';

const app = express();
const PORT = 3000;

// Parse incoming JSON payloads
app.use(express.json());

// Assignment Routes
app.use('/api', rateLimitRoutes);
app.use('/api/products', productRoutes);

// Health Check Route (Optional)
app.get('/', (req, res) => {
    res.json({
        message: 'Source Asia Backend Assignment API Running'
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(
        `Server successfully running on http://localhost:${PORT}`
    );
});