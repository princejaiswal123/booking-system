require('dotenv').config();
  const express = require('express')
   const mongoose = require('mongoose')
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/bookings');

  const app = express()
app.use(express.json())

  mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('MongoDB connected')
})
app.use('/api/auth', authRoutes);
   app.use('/api/bookings', bookingRoutes)
  app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`)
})