import express from 'express';
import prisma from '../prisma.js';

const router = express.Router();

// Endpoint untuk menerima notifikasi dari Midtrans
router.post('/midtrans', async (req, res) => {
  try {
    const { order_id, transaction_status } = req.body;

    console.log(`Menerima notifikasi Midtrans untuk Order ID: ${order_id}, Status: ${transaction_status}`);

    // Jika Midtrans bilang sudah lunas (settlement atau capture)
    if (transaction_status === 'settlement' || transaction_status === 'capture') {
      await prisma.booking.update({
        where: { bookingCode: order_id }, // Midtrans mengirim order_id sebagai kode booking kita (CUZ-XXXX)
        data: { status: 'PAID' } // Ubah status jadi PAID
      });
      console.log(`Booking ${order_id} berhasil diubah menjadi PAID.`);
    } 
    // Jika pelanggan membatalkan atau waktu habis
    else if (transaction_status === 'cancel' || transaction_status === 'expire') {
      await prisma.booking.update({
        where: { bookingCode: order_id },
        data: { status: 'CANCELLED' } // Ubah status jadi CANCELLED
      });
      console.log(`Booking ${order_id} dibatalkan/expired.`);
    }

    // Selalu balas dengan 200 OK agar Midtrans tahu notifikasi diterima
    res.status(200).json({ message: "Webhook received" });
  } catch (error) {
    console.error("Error Webhook:", error);
    res.status(500).json({ message: error.message });
  }
});

export default router;