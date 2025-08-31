// server/server.js

const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');

// Load environment variables from .env file
require('dotenv').config();

const app = express();

// Connect to the MongoDB database
connectDB();

// --- Middleware ---
// And replace it with this:
const corsOptions = {
  origin: process.env.CLIENT_URL, // This will be your Vercel URL
};
app.use(cors(corsOptions));
app.use(express.json()); // Allow the server to accept JSON in request bodies

// --- API Routes ---

// A simple root route to confirm the API is running
app.get('/', (req, res) => {
  res.send('Cricket League Pro API is running...');
});

// Use the routers for each feature
app.use('/api/teams', require('./routes/api/teams'));
app.use('/api/players', require('./routes/api/players'));
app.use('/api/matches', require('./routes/api/matches'));
app.use('/api/stats', require('./routes/api/stats'));


// Define the port for the server
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
