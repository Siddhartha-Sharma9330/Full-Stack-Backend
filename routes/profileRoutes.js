const express = require('express');
const { validateTokenMiddleware } = require('../middleware/AuthMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
    getCurrentProfile,
    getProfileById,
    updateProfile,
    createProfile,
    deleteProfile,
    uploadProfilePicture,
    getProfileByUserIdNoCreate,
    getPeopleYouMayKnow
} = require('../controller/profileController');

const router = express.Router();

// ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// configure multer to save under public/uploads so files are served at /uploads/*
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '');
    cb(null, `${base}-${unique}${ext}`);
  }
});
const upload = multer({ storage });

// Get current user's profile
router.get('/user/:userId', validateTokenMiddleware, getCurrentProfile);

// Get profile by userId without creating a new one
router.get('/user/:userId/view', validateTokenMiddleware, getProfileByUserIdNoCreate);

// Suggestions - people you may know
router.get('/suggestions', validateTokenMiddleware, getPeopleYouMayKnow);



// Get profile by ID
router.get('/:id', validateTokenMiddleware, getProfileById);

// Update profile
router.put('/:id', validateTokenMiddleware, updateProfile);

// Create profile
router.post('/', validateTokenMiddleware, createProfile);

// Delete profile
router.delete('/:id', validateTokenMiddleware, deleteProfile);



// Upload profile picture
router.post('/:id/upload-picture', validateTokenMiddleware, upload.single('profilePicture'), uploadProfilePicture);



module.exports = router;
