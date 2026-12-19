const express = require('express');
const router = express.Router();
const Gallery = require('../models/Gallery');
const { authenticate } = require('../middleware/auth');
const upload = require('../utils/upload');

// GET all gallery images (public)
router.get('/', async (req, res) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 }).lean();
    const formatted = images.map(g => ({ ...g, id: (g._id || g.id)?.toString(), _id: (g._id || g.id)?.toString() }));
    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add image (admin) — supports file upload or image_url
router.post('/', authenticate, upload.single('image'), async (req, res) => {
  try {
    const caption_en = req.body.caption_en ? String(req.body.caption_en).trim().slice(0, 75) : '';
    const caption_hi = req.body.caption_hi ? String(req.body.caption_hi).trim().slice(0, 75) : '';
    const { category } = req.body;
    const image_url = req.file ? await upload.getFileUrl(req.file) : req.body.image_url;
    if (!image_url) return res.status(400).json({ success: false, message: 'Image file or image_url is required' });

    const image = await Gallery.create({ image_url, caption_en, caption_hi, category });
    res.status(201).json({ success: true, data: image });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update image caption/category (admin)
router.put('/:id', authenticate, upload.single('image'), async (req, res) => {
  try {
    const caption_en = req.body.caption_en !== undefined ? String(req.body.caption_en).trim().slice(0, 75) : undefined;
    const caption_hi = req.body.caption_hi !== undefined ? String(req.body.caption_hi).trim().slice(0, 75) : undefined;
    const { category } = req.body;
    const update = { category };
    if (caption_en !== undefined) update.caption_en = caption_en;
    if (caption_hi !== undefined) update.caption_hi = caption_hi;
    if (req.file) {
      update.image_url = await upload.getFileUrl(req.file);
    }
    const image = await Gallery.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });
    res.json({ success: true, data: image });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE image (admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
