import express from 'express';
import { Readable } from 'node:stream';
import { analyzeFace, InvalidFaceError } from '../ai/faceAnalyzer.js';

const router = express.Router();
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB (sesuai batas lib/foto.js Frontend)

// POST /api/recommendations
// Menerima multipart/form-data ({ photo } atau { sample_id }, opsional { face_metrics })
// maupun application/json ({ sample_id }) untuk pengujian API.
router.post('/', async (req, res) => {
  try {
    const contentLength = Number(req.headers['content-length'] || 0);
    if (contentLength > MAX_UPLOAD_BYTES) {
      return res.status(413).json({
        message: 'Ukuran foto terlalu besar. Maksimal 15 MB.',
        error: 'Ukuran foto terlalu besar. Maksimal 15 MB.',
      });
    }

    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    let sampleId;
    let faceMetrics;
    let imageBuffer;
    let mimeType;

    if (contentType.includes('multipart/form-data')) {
      const formData = await new Response(Readable.toWeb(req), {
        headers: req.headers,
      }).formData();

      sampleId = formData.get('sample_id');
      faceMetrics = formData.get('face_metrics');
      const photo = formData.get('photo');

      if (photo && typeof photo.arrayBuffer === 'function') {
        imageBuffer = Buffer.from(await photo.arrayBuffer());
        if (imageBuffer.length > MAX_UPLOAD_BYTES) {
          return res.status(413).json({
            message: 'Ukuran foto terlalu besar. Maksimal 15 MB.',
            error: 'Ukuran foto terlalu besar. Maksimal 15 MB.',
          });
        }
        mimeType = photo.type;
      }
    } else {
      sampleId = req.body?.sample_id;
      faceMetrics = req.body?.face_metrics;
    }

    const result = await analyzeFace({
      imageBuffer,
      mimeType,
      sampleId,
      faceMetrics,
    });

    return res.json(result);
  } catch (err) {
    if (err instanceof InvalidFaceError) {
      return res.status(err.status).json({
        message: err.message,
        error: err.message,
      });
    }
    console.error('[POST /api/recommendations Error]', err);
    return res.status(500).json({
      message: err.message || 'Gagal menganalisis foto wajah.',
      error: err.message || 'Gagal menganalisis foto wajah.',
    });
  }
});

export default router;
