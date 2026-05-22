# Source Asia Backend Assignment

A backend HTTP service built with Node.js and Express.js implementing:

- Rate Limited API System
- Product Catalog API
- Optimized list/detail architecture
- In-memory storage
- Pagination & validation
- RESTful API design

---

# Tech Stack

- Node.js
- Express.js
- ES Modules
- In-memory storage (Map, Array)

---

# Features

## Part 1 — Rate Limited API

### Implemented APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/request` | Accepts rate-limited requests |
| GET | `/api/stats` | Returns per-user request statistics |

### Functionality

- Maximum 5 requests per minute per user
- Rolling 1-minute window implementation
- Returns `429 Too Many Requests` when limit exceeded
- Concurrent-safe in-memory logic
- Request statistics tracking
- Proper validation & error handling

---

## Part 2 — Product Catalog API

### Implemented APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/products` | Create product |
| GET | `/api/products` | Paginated optimized product list |
| GET | `/api/products/:id` | Product detail view |
| POST | `/api/products/:id/media` | Append media URLs |

### Functionality

- Product creation
- SKU uniqueness validation
- Image & video URL support
- URL validation
- Pagination support
- Optimized list endpoint
- Separate metadata/media storage strategy

---

# Project Structure

```txt
source-asia-assignment/
│
├── routes/
│   ├── rateLimitRoutes.js
│   └── productRoutes.js
│
├── index.js
├── package.json
├── README.md
└── .gitignore
```

---

# Installation & Setup

## 1. Clone Repository

```bash
git clone <your-repository-url>
```

## 2. Navigate to Project

```bash
cd source-asia-assignment
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Start Server

### Production Mode

```bash
npm start
```

### Development Mode

```bash
npm run dev
```

---

# Server

Server runs on:

```txt
http://localhost:3000
```

---

# API Documentation

# Part 1 — Rate Limited API

## POST `/api/request`

### Request Body

```json
{
  "user_id": "user1",
  "payload": {
    "message": "hello"
  }
}
```

### Success Response

```json
{
  "status": "Accepted",
  "user_id": "user1"
}
```

### Rate Limit Error

```json
{
  "error": "Too Many Requests. Limit is 5 requests per minute."
}
```

---

## GET `/api/stats`

### Example Response

```json
{
  "user1": {
    "accepted_requests_current_window": 5,
    "cumulative_rejected_requests": 1
  }
}
```

---

# Part 2 — Product Catalog API

## POST `/api/products`

### Request Body

```json
{
  "name": "iPhone 15",
  "sku": "IPHONE-001",
  "image_urls": [
    "https://cdn.example.com/img1.jpg"
  ],
  "video_urls": [
    "https://cdn.example.com/demo.mp4"
  ]
}
```

### Success Response

```json
{
  "id": "1",
  "name": "iPhone 15",
  "sku": "IPHONE-001",
  "image_count": 1,
  "video_count": 1
}
```

---

## GET `/api/products`

### Example

```http
GET /api/products?limit=10&offset=0
```

### Optimization

This endpoint intentionally returns only product metadata.

It does NOT load full media URL arrays for all products.

This keeps the endpoint performant even with large datasets.

---

## GET `/api/products/:id`

Returns full product details including all media URLs.

### Example

```http
GET /api/products/1
```

---

## POST `/api/products/:id/media`

### Request Body

```json
{
  "image_urls": [
    "https://cdn.example.com/new-image.jpg"
  ]
}
```

Adds additional media URLs to existing product.

---

# Validation Rules

- `user_id` must be non-empty
- `name` must be non-empty
- `sku` must be non-empty and unique
- URLs must start with:
  - `http://`
  - `https://`
- Maximum 20 media URLs per request
- Invalid requests return `400 Bad Request`

---

# Storage Design

This project uses:

- Map
- Array

for in-memory storage.

No database is used as per assignment requirements.

---

# Performance Design

To satisfy the assignment performance requirement:

- Product metadata is stored separately
- Media URLs are stored in a separate Map
- `GET /products` only reads metadata
- Full media arrays are loaded only in:
  - `GET /products/:id`

This avoids unnecessary loading of thousands of media URLs.

---

# Production Limitations

Current implementation is intentionally simplified for assignment scope.

Limitations include:

- In-memory storage only
- Data resets on server restart
- Single-instance deployment
- No distributed rate limiting
- No authentication
- No persistent database

---

# Production Improvements

If scaled for production:

- Redis for distributed rate limiting
- PostgreSQL for persistent storage
- CDN for media delivery
- Docker containerization
- Horizontal scaling
- Centralized logging
- Automated tests

---

# Assumptions

- IDs are generated sequentially
- Media URLs are externally hosted
- File uploads are intentionally excluded
- In-memory storage is acceptable for assignment scope

---

# Author

Neha Kumari