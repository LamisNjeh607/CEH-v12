// src/context/PlayerContext.jsx
import React, { createContext, useContext, useRef, useState, useEffect } from 'react';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  const audioRef = useRef(new Audio());
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const handleEnded = () => playNext();

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentSong]);

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  const playSong = (song, newQueue = [], index = 0) => {
    if (!song?.audioUrl) return;

    setCurrentSong(song);
    setQueue(newQueue.length > 0 ? newQueue : [song]);
    setCurrentIndex(newQueue.length > 0 ? index : 0);
    setCurrentTime(0);

    audioRef.current.src = song.audioUrl;
    audioRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    if (currentIndex < queue.length - 1) {
      const next = queue[currentIndex + 1];
      playSong(next, queue, currentIndex + 1);
    }
  };

  const playPrevious = () => {
    if (currentTime > 3) {
      seek(0);
    } else if (currentIndex > 0) {
      const prev = queue[currentIndex - 1];
      playSong(prev, queue, currentIndex - 1);
    }
  };

  const seek = (time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const value = {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    currentIndex,
    playSong,
    togglePlayPause,
    playNext,
    playPrevious,
    seek,
    setVolume,
    formatTime,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <GlobalPlayerBar />
    </PlayerContext.Provider>
  );
};

// BEAUTIFUL GLOBAL PLAYER BAR
const GlobalPlayerBar = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlayPause,
    playNext,
    playPrevious,
    seek,
    setVolume,
    formatTime,
  } = usePlayer();

  if (!currentSong) return null;

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '90px',
        background: 'linear-gradient(135deg, #121212 0%, #181818 100%)',
        borderTop: '1px solid #282828',
        zIndex: 9999,
        color: 'white',
        fontFamily: 'system-ui, sans-serif',
        boxShadow: '0 -10px 30px rgba(0,0,0,0.6)',
      }}
      className="d-flex align-items-center px-4"
    >
      {/* Left: Song Info */}
      <div className="d-flex align-items-center" style={{ width: '30%' }}>
        <img
          src={currentSong.coverUrl || currentSong.cover || 'https://via.placeholder.com/56'}
          alt="cover"
          style={{
            width: 56,
            height: 56,
            borderRadius: 6,
            objectFit: 'cover',
            boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
          }}
        />
        <div className="ms-3">
          <div className="fw-bold text-white" style={{ fontSize: '14px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentSong.title || 'Unknown Song'}
          </div>
          <div className="text-muted" style={{ fontSize: '12px' }}>
            {currentSong.artist || 'Unknown Artist'}
          </div>
        </div>
        <button className="btn btn-link text-white ms-4">
          <i className="bi bi-heart"></i>
        </button>
      </div>

      {/* Center: Controls + Progress */}
      <div className="d-flex flex-column align-items-center" style={{ width: '40%' }}>
        <div className="d-flex align-items-center gap-4 mb-2">
          <button onClick={playPrevious} className="btn p-0 text-white opacity-70 hover-opacity-100">
            <i className="bi bi-skip-start-fill fs-4"></i>
          </button>
          <button
            onClick={togglePlayPause}
            className="btn rounded-circle d-flex align-items-center justify-content-center"
            style={{
              width: 48,
              height: 48,
              background: 'white',
              color: 'black',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            <i className={`bi ${isPlaying ? 'bi-pause-fill' : 'bi-play-fill'} fs-3`} style={{ marginLeft: isPlaying ? 0 : '2px' }}></i>
          </button>
          <button onClick={playNext} className="btn p-0 text-white opacity-70 hover-opacity-100">
            <i className="bi bi-skip-end-fill fs-4"></i>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="d-flex align-items-center w-100">
          <span style={{ fontSize: '11px', minWidth: '40px', textAlign: 'right' }}>
            {formatTime(currentTime)}
          </span>
          <div
            className="mx-3 position-relative"
            style={{
              flex: 1,
              height: 4,
              background: '#404040',
              borderRadius: 2,
              cursor: 'pointer',
            }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = (e.clientX - rect.left) / rect.width;
              seek(percent * duration);
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: '#1DB954',
                borderRadius: 2,
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  right: -6,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 12,
                  height: 12,
                  background: 'white',
                  borderRadius: '50%',
                  opacity: progress > 0 && progress < 100 ? 1 : 0,
                  transition: 'opacity 0.2s',
                }}
              />
            </div>
          </div>
          <span style={{ fontSize: '11px', minWidth: '40px' }}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="d-flex align-items-center justify-content-end" style={{ width: '30%' }}>
        <i className={`bi ${volume === 0 ? 'bi-volume-mute-fill' : volume < 0.5 ? 'bi-volume-down-fill' : 'bi-volume-up-fill'} me-2`}></i>
        <div
          style={{
            width: 100,
            height: 4,
            background: '#404040',
            borderRadius: 2,
            cursor: 'pointer',
            position: 'relative',
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            setVolume(Math.max(0, Math.min(1, percent)));
          }}
        >
          <div
            style={{
              width: `${volume * 100}%`,
              height: '100%',
              background: '#1DB954',
              borderRadius: 2,
            }}
          />
        </div>
      </div>
    </div>
  );
};