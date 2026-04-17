// config/multerCV.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
// ensure uploads folder exists
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, 'cv-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  }
});

function fileFilter (req, file, cb) {
  // Allow document files for CV
  const allowed = /pdf|doc|docx|txt/i;
  const ext = path.extname(file.originalname).toLowerCase();
  const extOk = allowed.test(ext);
  
  if (extOk) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, DOCX, and TXT files are allowed for CV.'), false);
  }
}

const uploadCV = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB for documents
  fileFilter,
});

module.exports = uploadCV;
