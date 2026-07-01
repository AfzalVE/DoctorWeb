const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const role = req.user?.role || 'general';
    cb(null, path.join(__dirname, '..', 'uploads', role + 's'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });
module.exports = upload;