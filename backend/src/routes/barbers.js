import express from 'express';
import prisma from '../prisma.js';
const router = express.Router();

// Ambil semua capster yang aktif
router.get('/', async (req, res) => {
  try {
    const barbers = await prisma.barber.findMany({
      where: { isActive: true } // Hanya tampilkan yang aktif
    });
    res.json(barbers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
export default router;