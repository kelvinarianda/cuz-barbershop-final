import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import webhookRoutes from './routes/webhooks.js';

// Import semua routes
import authRoutes from './routes/auth.js';
import serviceRoutes from './routes/services.js';
import barberRoutes from './routes/barbers.js';
import availabilityRoutes from './routes/availability.js';
import bookingRoutes from './routes/bookings.js';
import recommendationRoutes from './routes/recommendations.js';
import hairPreviewRoutes from './routes/hairPreview.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: '*' })); // Izinkan akses dari Frontend
app.use(express.json());

// Daftarkan Routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/barbers', barberRoutes);
app.use('/api/capsters', barberRoutes); // Alias untuk Frontend
app.use('/api/availability', availabilityRoutes);
app.use('/api/slots', availabilityRoutes); // Alias untuk Frontend
app.use('/api/bookings', bookingRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/hair-preview', hairPreviewRoutes);
app.use('/api/webhooks', webhookRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server Backend berjalan di http://localhost:${PORT}`);
});