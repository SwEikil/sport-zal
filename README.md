# SportZal API

A lightweight Express API that handles the membership ledger and internal reviews for SportZal.

> **Note:** This project was created for a 3-hour school trial exam.

## Prerequisites

- **Node.js** (v16 or newer)
- **MongoDB** (4.4 or newer) - installed and running locally or accessible remotely
- **npm** (comes with Node.js)

## Installation & Setup

### 1. Install Dependencies

Navigate to the server directory and install the required packages:

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and update it with your MongoDB connection details:

```bash
cp env.example .env
```

Edit the `.env` file with your MongoDB settings:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=27017
DB_USER=          # Leave empty if MongoDB doesn't require authentication
DB_PASSWORD=      # Leave empty if MongoDB doesn't require authentication
DB_NAME=sportzal
CORS_ORIGIN=http://localhost:5173,http://localhost:4000
```

**For local MongoDB without authentication**, you can leave `DB_USER` and `DB_PASSWORD` empty.

**For MongoDB Atlas or remote MongoDB**, update `DB_HOST` with your connection string hostname.

### 3. Seed the Database

Populate the database with test data:

```bash
npm run seed
```

This will create sample members and reviews for testing purposes.

### 4. Start the Server

**Development mode** (with auto-reload):

```bash
npm run dev
```

**Production mode**:

```bash
npm start
```

The server will listen on the port specified in `.env` (default: 4000).

## Testing the API

### Verify the Server is Running

Once started, you should see a message indicating the server is listening on the configured port. You can test the API endpoints:

**Check if the server is responding:**

```bash
curl http://localhost:4000/api/member-ledger
```

Or open in your browser: `http://localhost:4000/api/member-ledger`

### Available Endpoints

- `GET /api/member-ledger` – Get list of members with "paid through" dates
- `POST /api/member-ledger` – Register or update a member and payment
- `GET /api/reviews` – Get history of internal reviews
- `POST /api/reviews` – Save or update a review

### Testing with the Frontend

The frontend expects the API to be available from the same origin or via the `data-api-base` attribute on `<body>` in `staff-review.html`.

To test the full application:

1. Make sure the API server is running (see step 4 above)
2. Open `staff-review.html` in a browser or serve it via a local web server
3. The frontend will connect to the API automatically

## MongoDB Requirements

- **MongoDB version:** 4.4 or newer
- **Database name:** `sportzal` (can be changed in `.env`)
- **Collections:** `members`, `payments`, `reviews`

The seed script will create these collections automatically when you run `npm run seed`.

## Troubleshooting

**MongoDB connection issues:**
- Ensure MongoDB is running: `mongod` (or check your MongoDB service)
- Verify connection details in `.env` match your MongoDB setup
- For MongoDB Atlas, ensure your IP is whitelisted

**Port already in use:**
- Change the `PORT` value in `.env` to an available port
- Update `CORS_ORIGIN` if you change the port

**CORS errors:**
- Add your frontend URL to `CORS_ORIGIN` in `.env`
- In development, CORS is permissive by default
