// backend/config/multer.js
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'audio') {
      cb(null, path.join(__dirname, '../uploads/audio/'));
    } else if (file.fieldname === 'cover') {
      cb(null, path.join(__dirname, '../uploads/images/'));
    } else if (file.fieldname === 'playlistCover') {
      cb(null, path.join(__dirname, '../uploads/playlists/'));
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedAudio = file.mimetype.startsWith('audio/');
  const allowedImage = file.mimetype.startsWith('image/');
  
  if ((file.fieldname === 'audio' && allowedAudio) ||
      (file.fieldname === 'cover' && allowedImage) ||
      (file.fieldname === 'playlistCover' && allowedImage)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

// Multer instance
const upload = multer({
  storage,
  limits: { 
    fileSize: 100 * 1024 * 1024 // 100MB
  },
  fileFilter
});

export default upload;