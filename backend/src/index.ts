import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { rateLimit } from 'express-rate-limit';
import { analyzeVideo } from './videoAnalysis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting - max 5 uploads per hour per IP
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: 'Too many uploads from this IP, please try again after an hour',
  standardHeaders: true,
  legacyHeaders: false,
});

// Multer configuration for video upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for video types
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimeTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/quicktime', 'video/webm'];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only MP4, AVI, MOV, and WebM videos are allowed.'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB max file size
  }
});

// Serve uploaded videos statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'PE Video Analysis API is running' });
});

// Video upload and analysis endpoint
app.post('/api/upload', uploadLimiter, upload.single('video'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }

    // Return upload success with video URL for preview
    const videoUrl = `/uploads/${req.file.filename}`;

    res.json({
      success: true,
      message: 'Video uploaded successfully',
      videoId: req.file.filename,
      videoUrl: videoUrl,
      filename: req.file.originalname,
      size: req.file.size
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'Failed to upload video',
      details: error.message
    });
  }
});

// Video analysis endpoint
app.post('/api/analyze/:videoId', async (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const videoPath = path.join(__dirname, '../uploads', videoId);

    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Get video stats
    const stats = fs.statSync(videoPath);
    const fileSizeInMB = stats.size / (1024 * 1024);

    // Analyze video using Gemini API
    const analysis = await analyzeVideo(videoPath);

    res.json({
      success: true,
      videoId: videoId,
      fileSize: fileSizeInMB.toFixed(2) + ' MB',
      analysis: analysis
    });
  } catch (error: any) {
    console.error('Analysis error:', error);
    res.status(500).json({
      error: 'Failed to analyze video',
      details: error.message
    });
  }
});

// Delete video endpoint (cleanup)
app.delete('/api/video/:videoId', (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const videoPath = path.join(__dirname, '../uploads', videoId);

    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
      res.json({ success: true, message: 'Video deleted successfully' });
    } else {
      res.status(404).json({ error: 'Video not found' });
    }
  } catch (error: any) {
    console.error('Delete error:', error);
    res.status(500).json({
      error: 'Failed to delete video',
      details: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 PE Video Analysis API server running on port ${PORT}`);
  console.log(`📹 Video uploads directory: ${path.join(__dirname, '../uploads')}`);
});

export default app;
