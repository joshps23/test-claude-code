import React, { useRef, useEffect, useState } from 'react';
import videojs from 'video.js';
import Player from 'video.js/dist/types/player';
import { FeedbackItem } from '../types';
import 'video.js/dist/video-js.css';

interface VideoPlayerProps {
  videoUrl: string;
  feedbackItems: FeedbackItem[];
  currentTimestamp: number | null;
  onTimeUpdate: (time: number) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  feedbackItems,
  currentTimestamp,
  onTimeUpdate,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Initialize Video.js player
    if (videoRef.current && !playerRef.current) {
      const player = videojs(videoRef.current, {
        controls: true,
        responsive: true,
        fluid: true,
        playbackRates: [0.25, 0.5, 1, 1.5, 2],
        controlBar: {
          children: [
            'playToggle',
            'progressControl',
            'currentTimeDisplay',
            'timeDivider',
            'durationDisplay',
            'volumePanel',
            'playbackRateMenuButton',
            'fullscreenToggle',
          ],
        },
      });

      playerRef.current = player;

      // Handle time updates
      player.on('timeupdate', () => {
        const currentTime = player.currentTime() || 0;
        onTimeUpdate(currentTime);
      });

      player.on('ready', () => {
        setIsReady(true);
      });

      // Cleanup on unmount
      return () => {
        if (playerRef.current) {
          playerRef.current.dispose();
          playerRef.current = null;
        }
      };
    }
  }, [onTimeUpdate]);

  // Seek to timestamp when currentTimestamp changes
  useEffect(() => {
    if (playerRef.current && currentTimestamp !== null && isReady) {
      playerRef.current.currentTime(currentTimestamp);
      playerRef.current.play();
    }
  }, [currentTimestamp, isReady]);

  // Update video source when videoUrl changes
  useEffect(() => {
    if (playerRef.current && videoUrl) {
      playerRef.current.src({ src: videoUrl, type: 'video/mp4' });
    }
  }, [videoUrl]);

  return (
    <div className="relative w-full">
      <div data-vjs-player>
        <video
          ref={videoRef}
          className="video-js vjs-big-play-centered"
          playsInline
        />
      </div>

      {/* Timeline Markers */}
      {isReady && feedbackItems.length > 0 && (
        <div className="absolute bottom-14 left-0 right-0 px-4 pointer-events-none">
          <div className="relative w-full h-2">
            {feedbackItems.map((item) => {
              const duration = playerRef.current?.duration() || 0;
              const position = duration > 0 ? (item.timestamp / duration) * 100 : 0;

              // Color based on severity
              let markerColor = 'bg-blue-500';
              if (item.severity === 'Critical') markerColor = 'bg-red-500';
              else if (item.severity === 'Moderate') markerColor = 'bg-yellow-500';
              else if (item.severity === 'Good' || item.severity === 'Excellent') markerColor = 'bg-green-500';

              return (
                <div
                  key={item.id}
                  className={`absolute w-1 h-4 ${markerColor} rounded-full transform -translate-x-1/2 shadow-lg pointer-events-auto cursor-pointer hover:h-6 transition-all`}
                  style={{ left: `${position}%`, bottom: '0' }}
                  title={`${item.timestamp_formatted} - ${item.title}`}
                  onClick={() => {
                    if (playerRef.current) {
                      playerRef.current.currentTime(item.timestamp);
                      playerRef.current.play();
                    }
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
