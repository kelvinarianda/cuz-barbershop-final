import express from 'express';
import prisma from '../prisma.js';

const router = express.Router();

// GET /api/availability?date=2024-05-20&barberId=1
router.get('/', async (req, res) => {
  try {
    const { date, capster_id: barberId } = req.query;

    if (!date || !barberId) {
      return res.status(400).json({ message: "Tanggal dan Barber ID wajib diisi" });
    }

    // 1. Ambil semua booking untuk barber tersebut di tanggal tersebut
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const existingBookings = await prisma.booking.findMany({
      where: {
        barberId: parseInt(barberId),
        bookingDate: {
          gte: startOfDay,
          lte: endOfDay
        },
        status: { not: "CANCELLED" } // Abaikan booking yang dibatalkan
      }
    });

    // Ambil semua jam yang sudah dipesan
    const bookedTimes = existingBookings.map(b => b.startTime);

    // 2. Generate slot waktu (Misal dari jam 10:00 sampai 21:00, per 1 jam)
    const slots = [];
    for (let i = 10; i <= 21; i++) {
      const timeString = `${i.toString().padStart(2, '0')}:00`;
      slots.push({
        time: timeString,
        available: !bookedTimes.includes(timeString) // <-- Ubah isAvailable menjadi available
      });
    }

    res.json(slots);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;