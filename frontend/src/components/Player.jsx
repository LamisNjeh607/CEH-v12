// src/components/Player.jsx
import React, { useRef, useEffect, useState, createContext, useContext } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';

const DEFAULT_COVER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjIyIj48L3JlY3Q+PHBhdGggZD0iTTEyNSAxNTVsMzAgLTgwSDk1bDMwIDgweiIgZmlsbD0iI2Y1YzAyZCIvPjx0ZXh0IHg9IjUwJSIgeT0iNzAlIiBmb250LXNpemU9IjI4IiBmaWxsPSIjYWFhIj5Ob3QgQ292ZXI8L3RleHQ+PC9zdmc+';

export const PlayerContext = createContext(null);

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    console.warn('usePlayer() used outside of PlayerProvider');
    return {
      playSong: () => {},
      currentSong: null,
      isPlaying: false,
      togglePlay: () => {},
      playNext: () => {},
      playPrevious: () => {},
      volume: 70,
      currentTime: 0,
      duration: 0,
      format: () => '0:00',
    };
  }
  return context;
};

export function PlayerProvider({ children }) {
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);

  // Queue system
  const [queue, setQueue] = useState([]);           // All songs in current playlist
  const [queueIndex, setQueueIndex] = useState(-1); // Current song index in queue

  const audioRef = useRef(null);
  const progressRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  const getImageUrl = (path) => {
    if (!path) return DEFAULT_COVER;
    if (path.startsWith('http')) return path;
    return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  };

  // Audio listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);

    const handleEnded = () => {
      if (queueIndex < queue.length - 1) {
        playNext();
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [queueIndex, queue]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  // Play a song — supports single song OR full queue
  const playSong = (songData, newQueue = null, startIndex = 0) => {
    if (newQueue && Array.isArray(newQueue)) {
      setQueue(newQueue);
      setQueueIndex(startIndex);
      setCurrentSong(newQueue[startIndex]);
    } else {
      setQueue([songData]);
      setQueueIndex(0);
      setCurrentSong(songData);
    }
    setIsPlaying(true);
  };

  const playNext = () => {
    if (queueIndex < queue.length - 1) {
      const nextIdx = queueIndex + 1;
      setQueueIndex(nextIdx);
      setCurrentSong(queue[nextIdx]);
      setIsPlaying(true);
    }
  };

  const playPrevious = () => {
    if (queueIndex > 0) {
      const prevIdx = queueIndex - 1;
      setQueueIndex(prevIdx);
      setCurrentSong(queue[prevIdx]);
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentSong) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const seek = (e) => {
    if (!audioRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = Math.max(0, Math.min(pos * duration, duration));
  };

  const format = (s) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  // Sync audio src + autoplay when currentSong changes
  useEffect(() => {
    if (currentSong && audioRef.current) {
      audioRef.current.src = currentSong.src;
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentSong]);

  const value = {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    queueIndex,
    playSong,
    playNext,
    playPrevious,
    togglePlay,
    seek,
    setVolume,
    format,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}

      {/* Player UI */}
      {currentSong && (
        <div className="fixed-bottom bg-dark border-top border-secondary p-3 shadow-lg" style={{ zIndex: 9999 }}>
          <div className="container-fluid">
            <div className="d-flex align-items-center justify-content-between">

              {/* Song Info */}
              <div className="d-flex align-items-center">
                <img
                  src={getImageUrl(currentSong.cover)}
                  alt={currentSong.title}
                  width={64}
                  height={64}
                  className="rounded shadow me-3"
                  onError={e => e.target.src = DEFAULT_COVER}
                />
                <div>
                  <div className="fw-bold text-white">{currentSong.title}</div>
                  <small className="text-white-50">{currentSong.artist}</small>
                </div>
              </div>

              {/* Controls */}
              <div className="d-flex align-items-center gap-3">

                {/* Previous */}
                <button
                  onClick={playPrevious}
                  disabled={queueIndex <= 0}
                  className="btn btn-outline-light rounded-circle"
                  style={{ width: 40, height: 40 }}
                >
                  <i className="bi bi-skip-start-fill"></i>
                </button>

                {/* Play/Pause */}
                <button
                  onClick={togglePlay}
                  className="btn btn-success rounded-circle shadow"
                  style={{ width: 56, height: 56 }}
                >
                  <i className={isPlaying ? 'bi bi-pause-fill fs-3' : 'bi bi-play-fill fs-3'}></i>
                </button>

                {/* Next */}
                <button
                  onClick={playNext}
                  disabled={queueIndex >= queue.length - 1}
                  className="btn btn-outline-light rounded-circle"
                  style={{ width: 40, height: 40 }}
                >
                  <i className="bi bi-skip-end-fill"></i>
                </button>
              </div>

              {/* Progress + Time */}
              <div className="d-flex align-items-center gap-2 flex-grow-1 mx-4">
                <span className="text-white-50 small">{format(currentTime)}</span>
                <div
                  ref={progressRef}
                  onClick={seek}
                  className="bg-secondary rounded-pill position-relative flex-grow-1"
                  style={{ height: '6px', cursor: 'pointer' }}
                >
                  <div
                    className="bg-success h-100 rounded-pill position-absolute start-0 top-0"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-white-50 small">{format(duration)}</span>
              </div>

              {/* Volume */}
              <div className="d-flex align-items-center gap-2">
                <i className={`bi ${volume === 0 ? 'bi-volume-mute-fill' : 'bi-volume-up-fill'} text-white fs-4`}></i>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={e => setVolume(+e.target.value)}
                  className="form-range"
                  style={{ width: '100px' }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <audio ref={audioRef} preload="metadata" />
    </PlayerContext.Provider>
  );
}