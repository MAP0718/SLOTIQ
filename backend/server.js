require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser')
const app = express();
const db = require('./db');
const authRoutes = require('./auth')
const roomRoutes = require('./room')
const bookingRoutes = require('./bookings');
const adminRoute = require('./admin')
const cors = require('cors')


app.use(cors(
  {
    origin: process.env.FRONTEND_URL,
    credentials: true
  }
));

app.use(express.json());
app.use(cookieParser());
app.use('/api/rooms', roomRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoute);

const PORT = process.env.BACKEND_PORT;

app.get('/api/health', (req, res) => {
  db.query('SELECT 1', (err) => {
    if (err) return res.status(500).json({ status: 'db down' });
    res.status(200).json({ status: 'ok' });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});