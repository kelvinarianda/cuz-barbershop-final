import express from 'express';
import prisma from '../prisma.js';
import midtransClient from 'midtrans-client';

const router = express.Router();

// 1. API Membuat Pesanan Baru (POST)
router.post('/', async (req, res) => {
  try {
    const { 
      customer_name: customerName, 
      customer_phone: customerPhone, 
      date: bookingDate, 
      time: startTime, 
      paymentMethod = "CASH", 
      paymentProof, 
      service_id: serviceId, 
      capster_id: barberId 
    } = req.body;

    // Cek bentrok jadwal
    const existingBooking = await prisma.booking.findFirst({
      where: {
        barberId: parseInt(barberId),
        bookingDate: new Date(bookingDate),
        startTime: startTime,
        status: { not: "CANCELLED" } 
      }
    });

    if (existingBooking) {
      return res.status(400).json({ 
        message: "Maaf, jadwal ini baru saja dipesan oleh orang lain. Silakan pilih jam lain." 
      });
    }

    const bookingCode = `CUZ-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Simpan ke database
    const newBooking = await prisma.booking.create({
      data: {
        customerName,
        customerPhone,
        bookingDate: new Date(bookingDate),
        startTime,
        endTime: "Selesai", 
        paymentMethod,
        paymentProof: paymentProof || null,
        bookingCode,
        status: "PENDING",
        serviceId: parseInt(serviceId),
        barberId: parseInt(barberId)
      }
    });

    // --- MULAI INTEGRASI MIDTRANS ---
    let snap = new midtransClient.Snap({
      isProduction: false, // Mode Sandbox
      serverKey: process.env.MIDTRANS_SERVER_KEY,
      clientKey: process.env.MIDTRANS_CLIENT_KEY
    });

    // Ambil harga dari database untuk Midtrans
    const serviceData = await prisma.service.findUnique({
        where: { id: parseInt(serviceId) }
    });

    const parameter = {
      transaction_details: {
        order_id: newBooking.bookingCode,
        gross_amount: serviceData.price
      },
      callback: {
        finish: "ttp://localhost:3000/booking"
      }
    };

    // Minta token ke Midtrans
    const transaction = await snap.createTransaction(parameter);
    // --- AKHIR INTEGRASI MIDTRANS ---

    // Kirim response ke Frontend (Hanya satu kali)
    res.status(201).json({
      message: "Booking berhasil!",
      booking_code: newBooking.bookingCode,
      snap_token: transaction.token, // Token asli dari Midtrans
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      ...newBooking 
    });

  } catch (error) {
    console.error(error); // Tampilkan error di terminal backend agar mudah di-debug
    res.status(500).json({ message: error.message });
  }
});

// 2. API Cek Booking Berdasarkan Kode (GET)
router.get('/:bookingCode', async (req, res) => {
  try {
    const { bookingCode } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { bookingCode: bookingCode },
      include: {
        service: true,
        barber: true
      }
    });

    if (!booking) {
      return res.status(404).json({ message: "Kode booking tidak ditemukan" });
    }

    // Format response agar cocok dengan Frontend
    const responseData = {
      booking_code: booking.bookingCode,
      status: booking.status.toLowerCase(),
      customer_name: booking.customerName,
      service: booking.service.name,
      capster: booking.barber.name,
      date: booking.bookingDate,
      time: booking.startTime,
      total: booking.service.price
    };

    res.json(responseData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;