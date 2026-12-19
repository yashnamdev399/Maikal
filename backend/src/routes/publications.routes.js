const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const os = require('os');
const mongoose = require('mongoose');
const multer = require('multer');
const Publication = require('../models/Publication');
const { authenticate } = require('../middleware/auth');
const upload = require('../utils/upload');

const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_COVER_BYTES = 100 * 1024 * 1024; // 100 MB (allows PDF or image cover)

const tmpDir = path.join(os.tmpdir(), 'maikal-pub-uploads');
if (!fs.existsSync(tmpDir)) {
  fs.mkdirSync(tmpDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tmpDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname || '').toLowerCase() || (file.fieldname === 'pdf' ? '.pdf' : '.jpg');
    cb(null, `${file.fieldname}-${unique}${ext}`);
  },
});

const pubUpload = multer({
  storage: diskStorage,
  limits: { fileSize: MAX_PDF_BYTES },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'pdf') {
      const isPdf = file.mimetype === 'application/pdf' || (file.originalname || '').toLowerCase().endsWith('.pdf');
      if (!isPdf) return cb(new Error('Only PDF files are allowed for publication document.'));
      return cb(null, true);
    }
    if (file.fieldname === 'cover') {
      const allowedImages = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const isPdf = file.mimetype === 'application/pdf' || (file.originalname || '').toLowerCase().endsWith('.pdf');
      if (!allowedImages.includes(file.mimetype) && !isPdf) {
        return cb(new Error('Cover must be an image (JPG, PNG, WEBP, GIF) or a PDF file.'));
      }
      return cb(null, true);
    }
    return cb(new Error('Unexpected upload field.'));
  },
});

function handlePubUpload(req, res, next) {
  pubUpload.fields([
    { name: 'cover', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
  ])(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          success: false,
          message: 'File is too large! Maximum allowed size is 100 MB.',
        });
      }
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    }
    return res.status(400).json({ success: false, message: err.message || 'Invalid file upload.' });
  });
}

function safeUnlink(filePath) {
  if (!filePath) return;
  fs.unlink(filePath, () => {});
}

function getBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'publications',
  });
}

function uploadFileToGridFS(filePath, filename, contentType) {
  return new Promise((resolve, reject) => {
    const bucket = getBucket();
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: contentType || 'application/pdf',
    });
    fs.createReadStream(filePath)
      .on('error', reject)
      .pipe(uploadStream)
      .on('error', reject)
      .on('finish', () => resolve(uploadStream.id));
  });
}

async function deleteGridFSFile(fileId) {
  if (!fileId) return;
  try {
    const bucket = getBucket();
    await bucket.delete(new mongoose.Types.ObjectId(fileId));
  } catch (_) {
    // Ignore if already removed
  }
}

function sanitizeFilename(name, fallback = 'publication.pdf', forceExt = '.pdf') {
  const base = String(name || fallback).replace(/[\r\n"]/g, '').trim() || fallback;
  if (forceExt && !base.toLowerCase().endsWith(forceExt)) return `${base}${forceExt}`;
  return base;
}

function setContentDisposition(res, disposition, filename) {
  const asciiFallback = filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  const encoded = encodeURIComponent(filename);
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`
  );
}

function isPdfFile(file) {
  return file && (file.mimetype === 'application/pdf' || (file.originalname || '').toLowerCase().endsWith('.pdf'));
}

// GET all publications (public) — returns lightweight streaming URLs
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search
      ? {
          $or: [
            { title_en: { $regex: search, $options: 'i' } },
            { title_hi: { $regex: search, $options: 'i' } },
          ],
        }
      : {};
    const publications = await Publication.find(filter)
      .select('-pdf_url')
      .sort({ createdAt: -1 })
      .lean();

    const formatted = publications.map((p) => {
      const id = (p._id || p.id)?.toString();
      const isPdfCover = p.cover_type === 'pdf' || Boolean(p.cover_file_id);
      return {
        ...p,
        id,
        _id: id,
        pdf_url: `/api/publications/${id}/pdf`,
        cover_type: isPdfCover ? 'pdf' : (p.cover_url ? 'image' : null),
        cover_url: isPdfCover ? `/api/publications/${id}/cover` : p.cover_url,
      };
    });
    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET stream/view publication cover (supports PDF cover via GridFS or legacy Data URI)
router.get('/:id/cover', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid publication ID.' });
    }
    const pub = await Publication.findById(req.params.id).lean();
    if (!pub) return res.status(404).json({ success: false, message: 'Publication not found.' });

    const filename = sanitizeFilename(pub.cover_filename || pub.title_en || 'cover.pdf', 'cover.pdf', '');

    if (pub.cover_file_id) {
      const bucket = getBucket();
      const fileId = new mongoose.Types.ObjectId(pub.cover_file_id);
      const files = await bucket.find({ _id: fileId }).toArray();
      if (!files.length) return res.status(404).json({ success: false, message: 'Cover file not found.' });
      const fileMeta = files[0];
      res.setHeader('Content-Type', fileMeta.contentType || 'application/pdf');
      res.setHeader('Content-Length', fileMeta.length);
      setContentDisposition(res, 'inline', filename);
      res.setHeader('Cache-Control', 'public, max-age=300');
      return bucket.openDownloadStream(fileId).pipe(res);
    }

    if (pub.cover_url && pub.cover_url.startsWith('data:')) {
      const [meta, b64] = pub.cover_url.split(',');
      const mimeMatch = meta.match(/data:([^;]+)/);
      const buffer = Buffer.from(b64 || '', 'base64');
      res.setHeader('Content-Type', mimeMatch ? mimeMatch[1] : 'image/jpeg');
      res.setHeader('Content-Length', buffer.length);
      return res.send(buffer);
    }

    return res.status(404).json({ success: false, message: 'No cover file found.' });
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ success: false, message: err.message });
  }
});

// GET stream/view or download publication PDF (preserves exact filename via RFC 5987 UTF-8)
router.get('/:id/pdf', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid publication ID.' });
    }
    const pub = await Publication.findById(req.params.id).lean();
    if (!pub) {
      return res.status(404).json({ success: false, message: 'Publication not found.' });
    }

    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const rawName = pub.pdf_filename || pub.title_en || pub.title_hi || 'publication.pdf';
    const filename = sanitizeFilename(rawName, 'publication.pdf', '.pdf');
    const disposition = isDownload ? 'attachment' : 'inline';

    // New GridFS-stored PDF (supports up to 100 MB+)
    if (pub.pdf_file_id) {
      const bucket = getBucket();
      const fileId = new mongoose.Types.ObjectId(pub.pdf_file_id);
      const files = await bucket.find({ _id: fileId }).toArray();
      if (!files.length) {
        return res.status(404).json({ success: false, message: 'PDF file not found in storage.' });
      }
      const fileMeta = files[0];
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', fileMeta.length);
      setContentDisposition(res, disposition, filename);
      res.setHeader('Accept-Ranges', 'none');
      res.setHeader('Cache-Control', 'public, max-age=300');

      const downloadStream = bucket.openDownloadStream(fileId);
      downloadStream.on('error', () => {
        if (!res.headersSent) {
          res.status(500).json({ success: false, message: 'Error streaming PDF file.' });
        }
      });
      return downloadStream.pipe(res);
    }

    // Legacy Base64 Data URI fallback
    if (pub.pdf_url && pub.pdf_url.startsWith('data:')) {
      const commaIdx = pub.pdf_url.indexOf(',');
      const b64 = commaIdx >= 0 ? pub.pdf_url.slice(commaIdx + 1) : pub.pdf_url;
      const buffer = Buffer.from(b64, 'base64');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', buffer.length);
      setContentDisposition(res, disposition, filename);
      return res.send(buffer);
    }

    // External URL fallback
    if (pub.pdf_url && /^https?:\/\//i.test(pub.pdf_url)) {
      return res.redirect(pub.pdf_url);
    }

    return res.status(404).json({ success: false, message: 'No PDF attached to this publication.' });
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
});

// POST create publication (admin)
router.post('/', authenticate, handlePubUpload, async (req, res) => {
  const coverFile = req.files?.cover?.[0];
  const pdfFile = req.files?.pdf?.[0];

  try {
    if (!pdfFile) {
      return res.status(400).json({ success: false, message: 'PDF file is required.' });
    }
    if (pdfFile.size > MAX_PDF_BYTES) {
      return res.status(413).json({
        success: false,
        message: 'PDF file is too large! Maximum allowed size is 100 MB.',
      });
    }
    if (coverFile && coverFile.size > MAX_COVER_BYTES) {
      return res.status(413).json({
        success: false,
        message: 'Cover file is too large! Maximum allowed cover size is 100 MB.',
      });
    }

    const { title_en, title_hi, description_en, description_hi } = req.body;

    let cover_url = null;
    let cover_file_id = null;
    let cover_type = null;
    let cover_filename = null;

    if (coverFile) {
      if (isPdfFile(coverFile)) {
        cover_filename = sanitizeFilename(coverFile.originalname, 'cover.pdf', '.pdf');
        cover_file_id = await uploadFileToGridFS(coverFile.path, cover_filename, 'application/pdf');
        cover_type = 'pdf';
      } else {
        const coverBuf = fs.readFileSync(coverFile.path);
        cover_url = await upload.getFileUrl({ buffer: coverBuf, mimetype: coverFile.mimetype });
        cover_type = 'image';
        cover_filename = coverFile.originalname || null;
      }
    }

    const safeName = sanitizeFilename(pdfFile.originalname, 'publication.pdf', '.pdf');
    const pdf_file_id = await uploadFileToGridFS(pdfFile.path, safeName, 'application/pdf');

    const pub = await Publication.create({
      title_en,
      title_hi,
      description_en,
      description_hi,
      cover_url,
      cover_file_id,
      cover_type,
      cover_filename,
      pdf_file_id,
      pdf_filename: safeName,
      pdf_size: pdfFile.size,
      pdf_url: null,
    });

    const id = pub._id.toString();
    res.status(201).json({
      success: true,
      data: {
        ...pub.toObject(),
        id,
        _id: id,
        pdf_url: `/api/publications/${id}/pdf`,
        cover_url: cover_type === 'pdf' ? `/api/publications/${id}/cover` : cover_url,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to save publication.' });
  } finally {
    safeUnlink(coverFile?.path);
    safeUnlink(pdfFile?.path);
  }
});

// PUT update publication (admin)
router.put('/:id', authenticate, handlePubUpload, async (req, res) => {
  const coverFile = req.files?.cover?.[0];
  const pdfFile = req.files?.pdf?.[0];

  try {
    const existing = await Publication.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Publication not found.' });

    if (pdfFile && pdfFile.size > MAX_PDF_BYTES) {
      return res.status(413).json({
        success: false,
        message: 'PDF file is too large! Maximum allowed size is 100 MB.',
      });
    }
    if (coverFile && coverFile.size > MAX_COVER_BYTES) {
      return res.status(413).json({
        success: false,
        message: 'Cover file is too large! Maximum allowed cover size is 100 MB.',
      });
    }

    const { title_en, title_hi, description_en, description_hi } = req.body;
    const update = { title_en, title_hi, description_en, description_hi };

    if (coverFile) {
      const oldCoverFileId = existing.cover_file_id;
      if (isPdfFile(coverFile)) {
        const coverName = sanitizeFilename(coverFile.originalname, 'cover.pdf', '.pdf');
        update.cover_file_id = await uploadFileToGridFS(coverFile.path, coverName, 'application/pdf');
        update.cover_url = null;
        update.cover_type = 'pdf';
        update.cover_filename = coverName;
      } else {
        const coverBuf = fs.readFileSync(coverFile.path);
        update.cover_url = await upload.getFileUrl({ buffer: coverBuf, mimetype: coverFile.mimetype });
        update.cover_file_id = null;
        update.cover_type = 'image';
        update.cover_filename = coverFile.originalname || null;
      }
      if (oldCoverFileId) await deleteGridFSFile(oldCoverFileId);
    }

    if (pdfFile) {
      const safeName = sanitizeFilename(pdfFile.originalname, 'publication.pdf', '.pdf');
      const newFileId = await uploadFileToGridFS(pdfFile.path, safeName, 'application/pdf');
      const oldFileId = existing.pdf_file_id;
      update.pdf_file_id = newFileId;
      update.pdf_filename = safeName;
      update.pdf_size = pdfFile.size;
      update.pdf_url = null;
      if (oldFileId) await deleteGridFSFile(oldFileId);
    }

    await Publication.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ success: true, message: 'Publication updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update publication.' });
  } finally {
    safeUnlink(coverFile?.path);
    safeUnlink(pdfFile?.path);
  }
});

// DELETE publication (admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const pub = await Publication.findByIdAndDelete(req.params.id);
    if (pub?.pdf_file_id) await deleteGridFSFile(pub.pdf_file_id);
    if (pub?.cover_file_id) await deleteGridFSFile(pub.cover_file_id);
    res.json({ success: true, message: 'Publication deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
