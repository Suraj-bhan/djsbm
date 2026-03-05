"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

const BAR_COUNT = 32;

function useAnimatedBars() {
  const [bars, setBars] = useState(() => Array.from({ length: BAR_COUNT }, () => 15));
  useEffect(() => {
    const targets = Array.from({ length: BAR_COUNT }, () => Math.random() * 70 + 10);
    const current = Array.from({ length: BAR_COUNT }, () => 15);
    let raf;
    function step() {
      for (let i = 0; i < BAR_COUNT; i++) {
        if (Math.abs(current[i] - targets[i]) < 0.8) targets[i] = Math.random() * 75 + 8;
        current[i] += (targets[i] - current[i]) * (0.03 + Math.random() * 0.04);
      }
      setBars([...current]);
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return bars;
}

/* Subtle ambient waveform */
function Waveform() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf, t = 0;
    function resize() {
      canvas.width  = canvas.offsetWidth  * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resize();
    window.addEventListener("resize", resize);
    function draw() {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      ctx.clearRect(0, 0, W, H);
      // Single refined wave — gold, very subtle
      const waves = [
        { amp: H * 0.12, freq: 0.008, speed: 0.012, alpha: 0.18, lw: 1 },
        { amp: H * 0.06, freq: 0.018, speed: 0.022, alpha: 0.10, lw: 0.6 },
      ];
      waves.forEach(({ amp, freq, speed, alpha, lw }) => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(201,169,110,${alpha})`;
        ctx.lineWidth = lw;
        for (let x = 0; x <= W; x++) {
          const y = H * 0.72 + Math.sin(x * freq + t * speed * 60) * amp;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
      t++;
      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className={styles.waveCanvas} />;
}

/* Spinning vinyl — minimal, premium */
function Vinyl() {
  return (
    <div className={styles.vinylWrap}>
      <div className={styles.vinylDisc}>
        <div className={styles.vinylGrooves} />
        <div className={styles.vinylLabel}>
          <span className={styles.vlDj}>DJ</span>
          <span className={styles.vlName}>SBM</span>
        </div>
        <div className={styles.vinylSheen} />
      </div>
      <div className={styles.tonearm} />
    </div>
  );
}

/* BPM — subtle, monospaced */
function Bpm() {
  const [bpm, setBpm] = useState(124);
  useEffect(() => {
    const id = setInterval(() => setBpm(b => Math.min(160, Math.max(100, b + (Math.random() > 0.5 ? 1 : -1)))), 2200);
    return () => clearInterval(id);
  }, []);
  return <>{bpm}</>;
}

/* Cursor */
function Cursor() {
  const dotRef  = useRef(null);
  const ringRef = useRef(null);
  useEffect(() => {
    let mx = -200, my = -200, rx = -200, ry = -200;
    const move = e => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("mousemove", move);
    let raf;
    const loop = () => {
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      if (dotRef.current)  { dotRef.current.style.left  = mx+"px"; dotRef.current.style.top  = my+"px"; }
      if (ringRef.current) { ringRef.current.style.left = rx+"px"; ringRef.current.style.top = ry+"px"; }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div ref={dotRef}  className={styles.cursorDot}  />
      <div ref={ringRef} className={styles.cursorRing} />
    </>
  );
}

/* Track ticker */
const TRACKS = ["REMIX · ORIGINAL · SET", "MUSIC · PRODUCTION · LIVE", "BASS · BEAT · FREQUENCY"];
function TrackTicker() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIdx(i => (i + 1) % TRACKS.length), 3000);
    return () => clearInterval(id);
  }, []);
  return <span key={idx} className={styles.tickerText}>{TRACKS[idx]}</span>;
}

export default function Home() {
  const bars = useAnimatedBars();
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 80); return () => clearTimeout(t); }, []);

  return (
    <main className={`${styles.main} ${ready ? styles.ready : ""}`}>
      <Cursor />

      {/* Texture grain overlay */}
      <div className={styles.grain} />

      {/* Ambient vignette */}
      <div className={styles.vignette} />

      {/* Waveform — behind everything */}
      <Waveform />

      {/* Gold horizontal rule — top */}
      <div className={styles.rulerTop} />

      {/* ── HEADER ── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.headerLabel}>DJSBM.COM</span>
        </div>
        <div className={styles.headerCenter}>
          <span className={styles.livePip} />
          <span className={styles.liveText}>LIVE</span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.bpmLabel}>BPM</span>
          <span className={styles.bpmVal}><Bpm /></span>
        </div>
      </header>

      {/* ── VINYL (left side) ── */}
      <Vinyl />

      {/* ── HERO ── */}
      <section className={styles.hero}>

        {/* DJ — label treatment */}
        <div className={styles.djRow}>
          <div className={styles.djLine} />
          <span className={styles.djWord}>DJ</span>
          <div className={styles.djLine} />
        </div>

        {/* SBM — identity, commanding */}
        <h1 className={styles.sbm}>
          <span className={styles.sbmS}>S</span>
          <span className={styles.sbmB}>B</span>
          <span className={styles.sbmM}>M</span>
        </h1>

        {/* Thin gold rule */}
        <div className={styles.goldRule} />

        {/* Ticker */}
        <p className={styles.ticker}>
          <TrackTicker />
        </p>
      </section>

      {/* ── EQUALIZER ── */}
      <div className={styles.eqWrap}>
        {bars.map((h, i) => (
          <div
            key={i}
            className={styles.eqBar}
            style={{
              height: `${h}%`,
              opacity: 0.3 + h * 0.007,
            }}
          />
        ))}
      </div>

      {/* Gold horizontal rule — bottom */}
      <div className={styles.rulerBottom} />

      {/* ── FOOTER ── */}
      <footer className={styles.footer}>
        <span className={styles.footLabel}>EST. 2025</span>
        <div className={styles.footDots}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={styles.footDot} />
          ))}
        </div>
        <span className={styles.footLabel}>MUSIC · DJ · REMIX</span>
      </footer>
    </main>
  );
}
