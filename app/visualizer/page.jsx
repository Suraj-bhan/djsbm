'use client';

import { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import styles from './visualizer.module.css';

const AudioVisualizer = dynamic(() => import('./AudioVisualizer'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #0a0a1a 0%, #1a0a2e 100%)',
      color: '#00ffff'
    }}>
      Loading 3D Visualizer...
    </div>
  ),
});

export default function VisualizerPage() {
  const [audioFile, setAudioFile] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [visualMode, setVisualMode] = useState('dancegroup');
  const [gridView, setGridView] = useState(false);
  const [colorTheme, setColorTheme] = useState('rainbow');
  const [showGridSelector, setShowGridSelector] = useState(false);
  const [selectedGridModes, setSelectedGridModes] = useState([
    'dancegroup', 'breakdancer', 'galaxy', 'waveparticles',
    'exploding', 'wave3d', 'equalizer', 'bars'
  ]);

  const allModes = [
    'dancegroup', 'breakdancer', 'galaxy', 'waveparticles', 'exploding',
    'wave3d', 'equalizer', 'bars', 'particles', 'rings', 'cube',
    'spiral', 'circular', 'dna', 'tunnel', 'sphere', 'waveform'
  ];

  const toggleGridMode = (mode) => {
    if (selectedGridModes.includes(mode)) {
      setSelectedGridModes(selectedGridModes.filter(m => m !== mode));
    } else {
      setSelectedGridModes([...selectedGridModes, mode]);
    }
  };
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);

  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    analyserRef.current = audioContextRef.current.createAnalyser();
    analyserRef.current.fftSize = 2048;
    analyserRef.current.smoothingTimeConstant = 0.8;

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('File uploaded:', file.name);
      const url = URL.createObjectURL(file);
      setAudioFile(url);
      setIsPlaying(false);
      setCurrentTime(0);

      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.load();
      }
    }
  };

  const handlePlayPause = () => {
    if (!audioRef.current) {
      console.log('No audio ref');
      return;
    }

    if (isPlaying) {
      audioRef.current.pause();
      console.log('Paused');
    } else {
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }

      if (!sourceRef.current && audioRef.current) {
        console.log('Creating audio source');
        sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
        sourceRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
      }

      console.log('Playing audio');
      audioRef.current.play().catch(err => console.error('Play error:', err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.controls}>
        <label className={styles.uploadButton}>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className={styles.fileInput}
          />
          <span>Choose File</span>
        </label>

        {audioFile && (
          <button onClick={handlePlayPause} className={styles.playButton}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        )}

        <div className={styles.modeSelector}>
          {allModes.map(mode => (
            <button
              key={mode}
              className={`${styles.modeButton} ${!gridView && visualMode === mode ? styles.active : ''}`}
              onClick={() => { setVisualMode(mode); setGridView(false); }}
            >
              {mode === 'waveparticles' ? 'Wave Particles' : mode === 'dancegroup' ? 'Dance Group' : mode.charAt(0).toUpperCase() + mode.slice(1).replace('3d', ' 3D')}
            </button>
          ))}
          <button
            className={`${styles.modeButton} ${gridView ? styles.active : ''}`}
            onClick={() => setGridView(!gridView)}
          >
            Grid ({selectedGridModes.length})
          </button>
          <button
            className={`${styles.modeButton} ${showGridSelector ? styles.active : ''}`}
            onClick={() => setShowGridSelector(!showGridSelector)}
          >
            ⚙️ Select Grid
          </button>
        </div>

        <div className={styles.colorSelector}>
          {['rainbow', 'neon', 'fire', 'ocean', 'purple', 'mono'].map(theme => (
            <button
              key={theme}
              className={`${styles.colorButton} ${colorTheme === theme ? styles.active : ''}`}
              onClick={() => setColorTheme(theme)}
            >
              {theme.charAt(0).toUpperCase() + theme.slice(1)}
            </button>
          ))}
        </div>

        {audioFile && (
          <div className={styles.playbackControls}>
            <span className={styles.timeDisplay}>{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className={styles.seekBar}
            />
            <span className={styles.timeDisplay}>{formatTime(duration)}</span>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              className={styles.volumeBar}
              title="Volume"
            />
          </div>
        )}
      </div>

      <div className={styles.visualizerContainer}>
        {showGridSelector ? (
          <div className={styles.gridSelector}>
            <h2>Select Visualizations for Grid View</h2>
            <div className={styles.gridSelectorOptions}>
              {allModes.map(mode => (
                <label key={mode} className={styles.gridSelectorItem}>
                  <input
                    type="checkbox"
                    checked={selectedGridModes.includes(mode)}
                    onChange={() => toggleGridMode(mode)}
                  />
                  <span>{mode === 'waveparticles' ? 'Wave Particles' : mode === 'dancegroup' ? 'Dance Group' : mode.charAt(0).toUpperCase() + mode.slice(1).replace('3d', ' 3D')}</span>
                </label>
              ))}
            </div>
            <div className={styles.gridSelectorActions}>
              <button onClick={() => setSelectedGridModes(allModes)}>Select All</button>
              <button onClick={() => setSelectedGridModes([])}>Clear All</button>
              <button onClick={() => setShowGridSelector(false)}>Done</button>
            </div>
          </div>
        ) : gridView ? (
          <div className={styles.gridContainer} style={{
            gridTemplateColumns: `repeat(${Math.min(4, Math.ceil(Math.sqrt(selectedGridModes.length)))}, 1fr)`,
            gridTemplateRows: `repeat(${Math.ceil(selectedGridModes.length / Math.min(4, Math.ceil(Math.sqrt(selectedGridModes.length))))}, 1fr)`
          }}>
            {selectedGridModes.map((mode) => (
              <div key={mode} className={styles.gridItem}>
                <div className={styles.gridLabel}>{mode === 'waveparticles' ? 'Wave Particles' : mode === 'dancegroup' ? 'Dance Group' : mode.charAt(0).toUpperCase() + mode.slice(1).replace('3d', ' 3D')}</div>
                <AudioVisualizer
                  analyser={analyserRef.current}
                  isPlaying={isPlaying}
                  visualMode={mode}
                  colorTheme={colorTheme}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            <AudioVisualizer
              analyser={analyserRef.current}
              isPlaying={isPlaying}
              visualMode={visualMode}
              colorTheme={colorTheme}
            />
            <div className={styles.controlHints}>
              <span>Left Click + Drag: Rotate</span>
              <span>Right Click + Drag: Pan</span>
              <span>Scroll: Zoom</span>
            </div>
          </>
        )}
      </div>

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}
