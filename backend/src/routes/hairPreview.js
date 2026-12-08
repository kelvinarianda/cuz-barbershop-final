import express from 'express';
import { Readable } from 'node:stream';
import { generateHairPreview } from '../ai/hairTryOn.js';
import { InvalidFaceError } from '../ai/faceAnalyzer.js';

const router = express.Router();
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

// POST /api/hair-preview
// Menerima multipart/form-data ({ photo, hairstyle_id, style_name })
// Mengembalikan { style_name, preview_url, model_space, latency_ms }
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
    if (!contentType.includes('multipart/form-data')) {
      return res.status(400).json({
        message: 'Gunakan multipart/form-data dengan field photo.',
        error: 'Gunakan multipart/form-data dengan field photo.',
      });
    }

    const formData = await new Response(Readable.toWeb(req), {
      headers: req.headers,
    }).formData();

    const hairstyleId = formData.get('hairstyle_id');
    const styleName = formData.get('style_name');
    const photo = formData.get('photo');

    let imageBuffer;
    let mimeType;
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

    const preview = await generateHairPreview({
      imageBuffer,
      mimeType,
      hairstyleId,
      styleName,
    });

    return res.json(preview);
  } catch (err) {
    if (err instanceof InvalidFaceError) {
      return res.status(err.status).json({
        message: err.message,
        error: err.message,
      });
    }
    console.error('[POST /api/hair-preview Error]', err.message);
    return res.status(500).json({
      message: err.message || 'Gagal membuat simulasi potongan rambut AI.',
      error: err.message || 'Gagal membuat simulasi potongan rambut AI.',
    });
  }
});

export default router;
