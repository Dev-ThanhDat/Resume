const path = require('path');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    const safeBaseName = baseName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_]/g, '_');
    const uniqueSuffix = Date.now();
    cb(null, `${safeBaseName}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const mimeCheck = allowedTypes.test(file.mimetype);
  const extCheck = allowedTypes.test(path.extname(file.originalname).toLowerCase().replace('.', ''));
  if (mimeCheck && extCheck) {
    return cb(null, true);
  }
  cb(new Error('Chỉ cho phép tải lên hình ảnh (.jpg, .jpeg, .png, .webp).'));
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: fileFilter,
});

module.exports = upload;
