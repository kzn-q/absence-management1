const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Créer dossier uploads si nexiste pas
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `photo_${req.user._id}_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Format non supporté. Utilisez JPG, PNG ou WEBP'));
  }
});

// @POST /api/upload/photo — Upload photo de profil
router.post('/photo', protect, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Aucun fichier envoyé' });

    const photoUrl = `/uploads/${req.file.filename}`;

    // Supprimer ancienne photo
    const user = await User.findById(req.user._id);
    if (user.photo) {
      const oldPath = path.join(__dirname, '..', user.photo);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    await User.findByIdAndUpdate(req.user._id, { photo: photoUrl });

    res.json({ success: true, photo: photoUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @DELETE /api/upload/photo — Supprimer photo
router.delete('/photo', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.photo) {
      const filePath = path.join(__dirname, '..', user.photo);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      await User.findByIdAndUpdate(req.user._id, { photo: null });
    }
    res.json({ success: true, message: 'Photo supprimée' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;