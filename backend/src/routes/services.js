import express from 'express';
import prisma from '../prisma.js';

const router = express.Router();

// API untuk menambah layanan baru
router.post('/add', async (req, res) => {
  try {
    const { name, price, duration } = req.body;
    const newService = await prisma.service.create({
      data: { name, price, duration }
    });
    res.status(201).json({ message: "Layanan ditambahkan", data: newService });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// API untuk mengambil semua layanan (nanti dipakai Frontend)
router.get('/', async (req, res) => {
  try {
    const services = await prisma.service.findMany();
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;