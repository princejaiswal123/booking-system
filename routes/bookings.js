const express = require('express');
   const router = express.Router() 
  const Booking = require('../models/Booking')
    const { authenticate, authorize } = require('../middleware/auth')

    router.post('/', authenticate, authorize(['user']), async (req, res) => {
      const { service, dateTime } = req.body;
  const booking = await Booking.create({ user: req.user.id, service, dateTime });
    res.json(booking)
})
router.get('/', authenticate, async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { user: req.user.id }
  const bookings = await Booking.find(query).populate('user', 'email username')
  res.json(bookings);
})
    router.put('/:id', authenticate, authorize(['user']), async (req, res) => {
     const booking = await Booking.findById(req.params.id);
     if (!booking || booking.user.toString() !== req.user.id || booking.status !== 'pending') {
    return res.status(403).json({ message: 'Cannot update this booking' });
  }

  booking.service = req.body.service || booking.service;
     booking.dateTime = req.body.dateTime || booking.dateTime;
    await booking.save()
  res.json(booking)
})
     router.delete('/:id', authenticate, authorize(['user']), async (req, res) => {
       const booking = await Booking.findById(req.params.id);
    if (!booking || booking.user.toString() !== req.user.id || booking.status !== 'pending') {
      return res.status(403).json({ message: 'Cannot cancel this booking' });
  }

  booking.status = 'cancelled';
  await booking.save();
  res.json({ message: 'Booking cancelled' })
})
    router.patch('/:id/approve', authenticate, authorize(['admin']), async (req, res) => {
     const booking = await Booking.findById(req.params.id);
  booking.status = 'approved'
     await booking.save()
  res.json({ message: 'Approved' })
})
   router.patch('/:id/reject', authenticate, authorize(['admin']), async (req, res) => {
  const booking = await Booking.findById(req.params.id);
     booking.status = 'rejected';
    await booking.save();
  res.json({ message: 'Rejected' });
})
  router.delete('/:id', authenticate, authorize(['admin']), async (req, res) => {
  await Booking.findByIdAndDelete(req.params.id);
  res.json({ message: 'Booking deleted by admin' });
})
module.exports = router