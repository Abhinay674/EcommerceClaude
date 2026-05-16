const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');

const { uploadProduct, getWorkflowStatus, listWorkflows } = require('../controllers/adminController');

// ── Multer configuration ──────────────────────────────────────────────────────
// Stores files in backend/uploads/ with a unique timestamp prefix
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB per file
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Multer error handler — catches "File too large" and other upload errors
// and returns a clean JSON response instead of crashing the server
function handleUpload(req, res, next) {
  upload.array('images', 5)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Maximum size is 20MB per image.' });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/products',            handleUpload, uploadProduct);
router.get('/workflow/:workflowId', getWorkflowStatus);
router.get('/workflows',            listWorkflows);

module.exports = router;
