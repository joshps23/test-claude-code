import React, { useState } from 'react';
import VideoUpload from './components/VideoUpload';
import VideoPlayer from './components/VideoPlayer';
import FeedbackPanel from './components/FeedbackPanel';
import { api } from './api';
import { VideoAnalysis } from './types';
import { motion } from 'framer-motion';

function App() {
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [seekToTimestamp, setSeekToTimestamp] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUploadComplete = async (uploadedVideoId: string, uploadedVideoUrl: string) => {
    setVideoId(uploadedVideoId);
    setVideoUrl(api.getVideoUrl(uploadedVideoId));
    setError(null);

    // Start analysis
    setIsAnalyzing(true);
    try {
      const response = await api.analyzeVideo(uploadedVideoId);
      setAnalysis(response.analysis);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTimestampClick = (timestamp: number) => {
    setSeekToTimestamp(timestamp);
    // Reset after a brief moment to allow re-clicking same timestamp
    setTimeout(() => setSeekToTimestamp(null), 100);
  };

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time);
  };

  const handleReset = () => {
    setVideoId(null);
    setVideoUrl(null);
    setAnalysis(null);
    setIsAnalyzing(false);
    setCurrentTime(0);
    setSeekToTimestamp(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                PE Video Analysis Tool
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                AI-powered movement analysis for athletes and coaches
              </p>
            </div>
            {videoId && (
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
              >
                Upload New Video
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!videoId ? (
          /* Upload View */
          <div className="flex items-center justify-center min-h-[60vh]">
            <VideoUpload onUploadComplete={handleUploadComplete} />
          </div>
        ) : (
          /* Analysis View */
          <div className="space-y-6">
            {/* Analysis Status */}
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 border border-blue-200 rounded-lg p-6"
              >
                <div className="flex items-center space-x-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <div>
                    <h3 className="text-lg font-semibold text-blue-900">
                      Analyzing Video...
                    </h3>
                    <p className="text-sm text-blue-700">
                      AI is analyzing your video. This may take up to 90 seconds.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Error Display */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-lg p-6"
              >
                <h3 className="text-lg font-semibold text-red-900 mb-2">
                  Analysis Error
                </h3>
                <p className="text-sm text-red-700">{error}</p>
              </motion.div>
            )}

            {/* Analysis Results */}
            {analysis && (
              <>
                {/* Summary Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Analysis Summary
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-600 mb-2">
                        Activity Detected
                      </h3>
                      <p className="text-lg text-gray-800">{analysis.activity_detected}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-600 mb-2">
                        Overall Assessment
                      </h3>
                      <p className="text-sm text-gray-700">{analysis.overall_assessment}</p>
                    </div>
                  </div>

                  {/* Highlights and Improvements */}
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {analysis.positive_highlights.length > 0 && (
                      <div className="bg-green-50 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-green-800 mb-3">
                          ✅ Positive Highlights
                        </h3>
                        <ul className="space-y-2">
                          {analysis.positive_highlights.map((highlight, idx) => (
                            <li key={idx} className="text-sm text-green-700 flex items-start">
                              <span className="mr-2">•</span>
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {analysis.priority_improvements.length > 0 && (
                      <div className="bg-orange-50 rounded-lg p-4">
                        <h3 className="text-sm font-semibold text-orange-800 mb-3">
                          🎯 Priority Improvements
                        </h3>
                        <ul className="space-y-2">
                          {analysis.priority_improvements.map((improvement, idx) => (
                            <li key={idx} className="text-sm text-orange-700 flex items-start">
                              <span className="mr-2">•</span>
                              <span>{improvement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Video Player and Feedback Panel */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Video Player - 60% width on large screens */}
                  <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-4">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">
                      Video Replay
                    </h2>
                    {videoUrl && (
                      <VideoPlayer
                        videoUrl={videoUrl}
                        feedbackItems={analysis.feedback_items}
                        currentTimestamp={seekToTimestamp}
                        onTimeUpdate={handleTimeUpdate}
                      />
                    )}
                  </div>

                  {/* Feedback Panel - 40% width on large screens */}
                  <div className="lg:col-span-1 bg-white rounded-lg shadow-md overflow-hidden">
                    <FeedbackPanel
                      feedbackItems={analysis.feedback_items}
                      currentTime={currentTime}
                      onTimestampClick={handleTimestampClick}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 pb-8 text-center text-sm text-gray-600">
        <p>Powered by Google Gemini 2.5 Flash • Built for Physical Education Excellence</p>
      </footer>
    </div>
  );
}

export default App;
