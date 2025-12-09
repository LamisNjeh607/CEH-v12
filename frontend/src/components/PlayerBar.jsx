// src/components/PlayerBar.jsx
import React, { useState, useEffect, useRef } from 'react';

const PlayerBar = () => {
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const audioRef = useRef(new Audio());

  // Global play function (to be called from any page)
  window.playSong = (song, songQueue = [], index = 0) => {
    const fullAudioUrl = song.audioUrl || song.src;
    const coverUrl = song.coverUrl || song.cover;

    const songData = {
      _id: song._id || song.id,
      title: song.title || 'Unknown',
      artist: song.artist || 'Unknown Artist',
      coverUrl: coverUrl || 'https://via.placeholder.com/56',
      audioUrl: fullAudioUrl,
    };

    setCurrentSong(songData);
    setQueue(songQueue.length > 0 ? songQueue : [songData]);
    setCurrentIndex(index);
    setCurrentTime(0);
    setDuration(0);

    audioRef.current.src = fullAudioUrl;
    audioRef.current.currentTime = 0;
    audioRef.current.volume = volume;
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
      window.playSong(queue[currentIndex + 1], queue, currentIndex + 1);
    }
  };

  const playPrevious = () => {
    if (currentIndex > 0) {
      window.playSong(queue[currentIndex - 1], queue, currentIndex - 1);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolume = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(percent);
    audioRef.current.volume = percent;
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '--:--';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const onEnded = () => playNext();

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);
  useEffect(() => {
  window.currentPlayerSong = currentSong; // ← This exposes it globally
}, [currentSong]);

  if (!currentSong) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      height: 90,
      backgroundColor: '#181818',
      borderTop: '1px solid #282828',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 9999,
      color: 'white',
      fontFamily: 'inherit',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.5)'
    }}>
      {/* Left: Song Info */}
      <div style={{ display: 'flex', alignItems: 'center', width: '30%', gap: 16 }}>
        <img
          src={currentSong.coverUrl}
          alt={currentSong.title}
          style={{ width: 56, height: 56, borderRadius: 4, objectFit: 'cover' }}
        />
        <div>
          <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}>
            {currentSong.title}
          </div>
          <div style={{ fontSize: 12, color: '#b3b3b3' }}>{currentSong.artist}</div>
        </div>
        <button className="btn btn-sm btn-outline-light">
          <i className="bi bi-heart"></i>
        </button>
      </div>

      {/* Center: Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, marginBottom: 8 }}>
          <button onClick={playPrevious} style={{ background: 'none', border: 'none', color: '#b3b3b3', cursor: 'pointer' }}>
            <i className="bi bi-skip-backward-fill" style={{ fontSize: 28 }}></i>
          </button>
          <button
            onClick={togglePlayPause}
            style={{
              background: 'white',
              color: 'black',
              width: 48,
              height: 48,
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {isPlaying ? <i className="bi bi-pause-fill" style={{ fontSize: 28 }}></i> : <i className="bi bi-play-fill" style={{ fontSize: 28, marginLeft: 4 }}></i>}
          </button>
          <button onClick={playNext} style={{ background: 'none', border: 'none', color: '#b3b3b3', cursor: 'pointer' }}>
            <i className="bi bi-skip-forward-fill" style={{ fontSize: 28 }}></i>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <span style={{ fontSize: 12, minWidth: 45, color: '#b3b3b3' }}>{formatTime(currentTime)}</span>
          <div onClick={handleSeek} style={{ flex: 1, height: 4, backgroundColor: '#404040', borderRadius: 2, margin: '0 12px', position: 'relative', cursor: 'pointer' }}>
            <div style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%`, height: '100%', backgroundColor: '#1DB954', borderRadius: 2, position: 'relative' }}>
              <div style={{ position: 'absolute', right: -6, top: '50%', transform: 'translateY(-50%)', width: 12, height: 12, background: 'white', borderRadius: '50%', opacity: currentTime > 0 ? 1 : 0 }}></div>
            </div>
          </div>
          <span style={{ fontSize: 12, minWidth: 45, color: '#b3b3b3' }}>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Volume */}
      <div style={{ display: 'flex', alignItems: 'center', width: '30%', justifyContent: 'flex-end', gap: 12 }}>
        <i className={`bi ${volume === 0 ? 'bi-volume-mute-fill' : volume < 0.5 ? 'bi-volume-down-fill' : 'bi-volume-up-fill'}`} style={{ fontSize: 20 }}></i>
        <div onClick={handleVolume} style={{ width: 100, height: 4, backgroundColor: '#404040', borderRadius: 2, position: 'relative', cursor: 'pointer' }}>
          <div style={{ width: `${volume * 100}%`, height: '100%', backgroundColor: '#1DB954', borderRadius: 2 }}></div>
        </div>
      </div>
    </div>
  );
};

export default PlayerBar;