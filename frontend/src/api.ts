import axios from 'axios';
import { UploadResponse, AnalysisResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = {
  /**
   * Upload a video file
   */
  uploadVideo: async (file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('video', file);

    const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress?.(percentCompleted);
        }
      },
    });

    return response.data;
  },

  /**
   * Analyze an uploaded video
   */
  analyzeVideo: async (videoId: string): Promise<AnalysisResponse> => {
    const response = await axios.post(`${API_BASE_URL}/api/analyze/${videoId}`);
    return response.data;
  },

  /**
   * Delete a video
   */
  deleteVideo: async (videoId: string): Promise<void> => {
    await axios.delete(`${API_BASE_URL}/api/video/${videoId}`);
  },

  /**
   * Get video URL
   */
  getVideoUrl: (videoId: string): string => {
    return `${API_BASE_URL}/uploads/${videoId}`;
  },
};
