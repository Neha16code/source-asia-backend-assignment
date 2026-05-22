// import express from 'express';
// const router = express.Router();

// // Separated state memory strategy
// const productsMetadata = []; 
// const productMediaStore = new Map(); 

// // Validation Helper
// const isValidUrl = (url) => {
//     if (url.length > 2048) return false; // [cite: 93]
//     return url.startsWith('http://') || url.startsWith('https://'); // [cite: 93]
// };

// // 1. POST /products
// router.post('/', (req, res) => {
//     const { name, sku, image_urls = [], video_urls = [] } = req.body;

//     if (!name || !sku || name.trim() === '' || sku.trim() === '') {
//         return res.status(400).json({ error: "Name and SKU are required and cannot be empty." }); // [cite: 92]
//     }

//     if (productsMetadata.some(p => p.sku === sku)) {
//         return res.status(409).json({ error: "Conflict: SKU already exists." }); // [cite: 72, 95]
//     }

//     if (image_urls.length > 20 || video_urls.length > 20) {
//         return res.status(400).json({ error: "Cannot submit more than 20 media URLs at once." }); // [cite: 94]
//     }

//     if (!image_urls.every(isValidUrl) || !video_urls.every(isValidUrl)) {
//         return res.status(400).json({ error: "Invalid URLs. Must begin with http:// or https://" }); // [cite: 93]
//     }

//     const id = (productsMetadata.length + 1).toString();

//     const metaRecord = {
//         id,
//         name,
//         sku,
//         image_count: image_urls.length, // [cite: 77]
//         video_count: video_urls.length  // [cite: 77]
//     };

//     productsMetadata.push(metaRecord);
//     productMediaStore.set(id, { image_urls, video_urls });

//     res.status(201).json({ ...metaRecord, image_urls, video_urls }); // [cite: 71]
// });

// // 2. GET /products (Paginated List)
// router.get('/', (req, res) => {
//     const limit = parseInt(req.query.limit) || 20; // [cite: 79]
//     const offset = parseInt(req.query.offset) || 0; // [cite: 79]

//     // Slice metadata list only - avoids loading full URL arrays! [cite: 76, 97, 98]
//     const listSlice = productsMetadata.slice(offset, offset + limit);

//     res.status(200).json({
//         limit,
//         offset,
//         total: productsMetadata.length,
//         data: listSlice
//     });
// });

// // 3. GET /products/:id (Detail View)
// router.get('/:id', (req, res) => {
//     const meta = productsMetadata.find(p => p.id === req.params.id);
//     if (!meta) return res.status(404).json({ error: "Product not found." }); // [cite: 82]

//     const media = productMediaStore.get(req.params.id) || { image_urls: [], video_urls: [] };

//     res.status(200).json({
//         ...meta,
//         image_urls: media.image_urls, // [cite: 82]
//         video_urls: media.video_urls   // [cite: 82]
//     });
// });

// // 4. POST /products/:id/media
// router.post('/:id/media', (req, res) => {
//     const meta = productsMetadata.find(p => p.id === req.params.id);
//     if (!meta) return res.status(404).json({ error: "Product not found." }); // [cite: 89]

//     const { image_urls = [], video_urls = [] } = req.body;
//     if (image_urls.length === 0 && video_urls.length === 0) {
//         return res.status(400).json({ error: "Body cannot be empty. Send image_urls or video_urls." }); // [cite: 90]
//     }

//     if (image_urls.length > 20 || video_urls.length > 20) {
//         return res.status(400).json({ error: "Cannot append more than 20 items per request." }); // [cite: 94]
//     }

//     if (!image_urls.every(isValidUrl) || !video_urls.every(isValidUrl)) {
//         return res.status(400).json({ error: "Malformed URLs provided." }); // [cite: 93]
//     }

//     const media = productMediaStore.get(req.params.id);
//     media.image_urls.push(...image_urls); // [cite: 88]
//     media.video_urls.push(...video_urls);   // [cite: 88]

//     // Sync counts
//     meta.image_count = media.image_urls.length;
//     meta.video_count = media.video_urls.length;

//     res.status(200).json({ message: "Media assets successfully attached.", media });
// });

// export default router;
import express from 'express';

const router = express.Router();

// ===============================
// In-Memory Storage
// ===============================

const productsMetadata = [];
const productMediaStore = new Map();

// ===============================
// URL Validation Helper
// ===============================

const isValidUrl = (url) => {
    try {
        const parsed = new URL(url);

        return (
            ['http:', 'https:'].includes(parsed.protocol) &&
            url.length <= 2048
        );
    } catch {
        return false;
    }
};

// ===============================
// 1. POST /products
// Create Product
// ===============================

router.post('/', (req, res) => {
    const {
        name,
        sku,
        image_urls = [],
        video_urls = []
    } = req.body;

    // Validation
    if (
        !name ||
        !sku ||
        name.trim() === '' ||
        sku.trim() === ''
    ) {
        return res.status(400).json({
            error: 'Name and SKU are required.'
        });
    }

    // Duplicate SKU Check
    if (productsMetadata.some((p) => p.sku === sku)) {
        return res.status(409).json({
            error: 'SKU already exists.'
        });
    }

    // Media Limit Validation
    if (
        image_urls.length > 20 ||
        video_urls.length > 20
    ) {
        return res.status(400).json({
            error: 'Maximum 20 URLs allowed per request.'
        });
    }

    // URL Validation
    if (
        !image_urls.every(isValidUrl) ||
        !video_urls.every(isValidUrl)
    ) {
        return res.status(400).json({
            error: 'Invalid URL format.'
        });
    }

    // Generate Product ID
    const id = (productsMetadata.length + 1).toString();

    // Metadata Record
    const metaRecord = {
        id,
        name,
        sku,
        image_count: image_urls.length,
        video_count: video_urls.length,
        created_at: new Date()
    };

    // Store Metadata
    productsMetadata.push(metaRecord);

    // Store Media Separately
    productMediaStore.set(id, {
        image_urls,
        video_urls
    });

    // Response
    return res.status(201).json({
        ...metaRecord,
        image_urls,
        video_urls
    });
});

// ===============================
// 2. GET /products
// Paginated Product List
// Optimized Response
// ===============================

router.get('/', (req, res) => {

    const limit = Math.min(
        parseInt(req.query.limit) || 20,
        50
    );

    const offset = parseInt(req.query.offset) || 0;

    // Only metadata slice
    const listSlice = productsMetadata.slice(
        offset,
        offset + limit
    );

    return res.status(200).json({
        limit,
        offset,
        total: productsMetadata.length,
        data: listSlice
    });
});

// ===============================
// 3. GET /products/:id
// Full Product Detail
// ===============================

router.get('/:id', (req, res) => {

    const meta = productsMetadata.find(
        (p) => p.id === req.params.id
    );

    if (!meta) {
        return res.status(404).json({
            error: 'Product not found.'
        });
    }

    const media =
        productMediaStore.get(req.params.id) || {
            image_urls: [],
            video_urls: []
        };

    return res.status(200).json({
        ...meta,
        image_urls: media.image_urls,
        video_urls: media.video_urls
    });
});

// ===============================
// 4. POST /products/:id/media
// Append Media
// ===============================

router.post('/:id/media', (req, res) => {

    const meta = productsMetadata.find(
        (p) => p.id === req.params.id
    );

    if (!meta) {
        return res.status(404).json({
            error: 'Product not found.'
        });
    }

    const {
        image_urls = [],
        video_urls = []
    } = req.body;

    // Empty Body Validation
    if (
        image_urls.length === 0 &&
        video_urls.length === 0
    ) {
        return res.status(400).json({
            error: 'At least one media URL is required.'
        });
    }

    // Media Limit Validation
    if (
        image_urls.length > 20 ||
        video_urls.length > 20
    ) {
        return res.status(400).json({
            error: 'Maximum 20 URLs allowed per request.'
        });
    }

    // URL Validation
    if (
        !image_urls.every(isValidUrl) ||
        !video_urls.every(isValidUrl)
    ) {
        return res.status(400).json({
            error: 'Invalid URL format.'
        });
    }

    // Existing Media
    const media = productMediaStore.get(req.params.id);

    // Append Media
    media.image_urls.push(...image_urls);
    media.video_urls.push(...video_urls);

    // Sync Counts
    meta.image_count = media.image_urls.length;
    meta.video_count = media.video_urls.length;

    return res.status(200).json({
        message: 'Media added successfully.',
        media
    });
});

export default router;