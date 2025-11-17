# PE Video Analysis Application

A web-based Physical Education video analysis tool that allows coaches, athletes, and PE teachers to upload exercise/sports performance videos and receive AI-powered feedback with synchronized video replay capabilities. Powered by Google's Gemini 2.5 Flash for fast, accurate movement analysis.

## Features

- **Video Upload**: Drag-and-drop or file browser interface for easy video uploads
- **AI-Powered Analysis**: Automated movement analysis using Google Gemini 2.5 Flash
- **Interactive Video Replay**: Synchronized video player with clickable timestamp feedback
- **Timeline Markers**: Visual feedback points displayed on the video timeline
- **Feedback Filtering**: Filter feedback by category and severity
- **Real-time Synchronization**: Video highlights relevant feedback as it plays
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Video.js** for advanced video playback
- **Framer Motion** for smooth animations
- **Axios** for API communication

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Multer** for file upload handling
- **Google Generative AI SDK** for Gemini API integration
- **Express Rate Limit** for API rate limiting

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Google Gemini API Key** ([Get one here](https://makersuite.google.com/app/apikey))

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd test-claude-code
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_actual_api_key_here
```

Edit the `.env` file:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
NODE_ENV=development
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit the `.env` file:
```env
VITE_API_URL=http://localhost:5000
```

## Running the Application

### Development Mode

You'll need two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
The backend API will start on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
The frontend will start on `http://localhost:5173` (or similar)

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## Usage

1. **Upload a Video**
   - Open the application in your browser
   - Drag and drop a video file or click to browse
   - Supported formats: MP4, AVI, MOV, WebM
   - Maximum file size: 500MB

2. **Wait for Analysis**
   - The video will be uploaded and analyzed automatically
   - Analysis typically takes 30-90 seconds depending on video length

3. **Review Feedback**
   - View the overall assessment and activity detected
   - See positive highlights and priority improvements
   - Browse timestamped feedback items in the right panel

4. **Interactive Replay**
   - Click any timestamp badge to jump to that moment in the video
   - Watch timeline markers indicate feedback points
   - Filter feedback by category or severity
   - Current feedback highlights automatically as video plays

## API Endpoints

### `GET /api/health`
Health check endpoint

### `POST /api/upload`
Upload a video file
- **Body**: `multipart/form-data` with `video` field
- **Response**: `{ videoId, videoUrl, filename, size }`
- **Rate Limit**: 5 uploads per hour per IP

### `POST /api/analyze/:videoId`
Analyze an uploaded video
- **Response**: `{ analysis: { overall_assessment, feedback_items, ... } }`

### `DELETE /api/video/:videoId`
Delete a video file

## Project Structure

```
test-claude-code/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express server setup
│   │   └── videoAnalysis.ts      # Gemini API integration
│   ├── uploads/                  # Uploaded videos storage
│   ├── .env.example              # Environment template
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VideoUpload.tsx   # Upload component
│   │   │   ├── VideoPlayer.tsx   # Video player with markers
│   │   │   └── FeedbackPanel.tsx # Feedback display
│   │   ├── App.tsx               # Main application
│   │   ├── api.ts                # API service
│   │   ├── types.ts              # TypeScript types
│   │   └── index.css             # Tailwind styles
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
└── README.md
```

## Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key (required) | - |
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment mode | development |

### Frontend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | http://localhost:5000 |

## Rate Limiting

The application implements rate limiting to prevent abuse:
- **Upload Limit**: 5 videos per hour per IP address
- Limits can be adjusted in `backend/src/index.ts`

## Video Requirements

- **Formats**: MP4, AVI, MOV, WebM
- **Maximum Size**: 500MB
- **Recommended Resolution**: 720p or higher
- **Maximum Duration**: 10 minutes (for optimal performance)

## Analysis Categories

The AI analyzes videos across multiple categories:
- **Technique**: Form and execution quality
- **Safety**: Injury risk assessment
- **Form**: Body alignment and posture
- **Strength**: Power and control
- **Flexibility**: Range of motion
- **Positive**: Areas of excellence

## Severity Levels

- **Critical**: Immediate safety concerns or major technique flaws
- **Moderate**: Areas needing improvement
- **Good**: Solid performance with minor refinements
- **Excellent**: Outstanding execution

## Troubleshooting

### Backend Issues

**"Failed to analyze video"**
- Check if your Gemini API key is valid
- Ensure the video format is supported
- Check backend console for detailed error messages

**"Too many uploads from this IP"**
- Wait one hour or adjust rate limits in the code

### Frontend Issues

**Video player not loading**
- Ensure backend is running on the correct port
- Check CORS settings if using different domains
- Verify video file was uploaded successfully

**Timestamps not seeking correctly**
- Ensure Video.js loaded properly (check browser console)
- Try refreshing the page
- Check if video duration is available

## Security Considerations

- API keys should never be committed to version control
- Use `.env` files for sensitive configuration
- File type validation is performed on both client and server
- Rate limiting prevents abuse
- Maximum file size prevents DoS attacks

## Performance Optimization

- Videos are streamed, not fully downloaded
- Lazy loading for feedback items
- Client-side validation before upload
- Optimized Gemini model selection (Flash variant)

## Future Enhancements

- Side-by-side comparison with reference videos
- Slow-motion replay at feedback points
- Drawing tools to annotate video frames
- Multi-angle video analysis
- Progress tracking across sessions
- AI-generated highlight reels
- Export analysis reports as PDF
- User authentication and saved videos

## License

MIT License - See LICENSE file for details

## Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact the development team
- Check the documentation

## Credits

- **AI Model**: Google Gemini 2.5 Flash
- **Video Player**: Video.js
- **UI Framework**: React + Tailwind CSS
- **Animation**: Framer Motion

---

**Built for Physical Education Excellence** 🏃‍♂️⚽🏀
