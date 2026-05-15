import React from "react";import 
{ useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// THIS BRIEF OVERRIDES EVERYTHING.
// Race The World is a cinematic emotional reveal engine.
// The product is the freeze.
// If it does not protect and intensify the freeze — cut it.
// ─────────────────────────────────────────────────────────────────────────────

// ── ATHLETE & PACE DATA ──────────────────────────────────────────────────────

const ATH = {
  name:        "Wayde van Niekerk",
  short:       "VAN NIEKERK",
  time:        43.03,
  color:       "#E8A020",
  flag:        "🇿🇦",
  record:      "World Record",
  competition: "Rio 2016",
};

const PACES = [
  { id: "casual", label: "CASUAL RUN", note: "~10 min / mile", seconds: 97 },
  { id: "strong", label: "STRONG RUN", note: "~7:30 / mile",   seconds: 74 },
  { id: "allout", label: "ALL OUT",    note: "~6:15 / mile",   seconds: 59 },
];

// Single source of truth for legal — pulled everywhere
const LEGAL = "Performance data sourced from public results. Race The World is not affiliated with any athlete, governing body, event organizer, or broadcast partner. No endorsement implied.";

// ── TRACK GEOMETRY ───────────────────────────────────────────────────────────

const TCX = 200, TCY = 125, TRX = 156, TRY = 88;

function tpt(frac) {
  const a = Math.PI / 2 - (frac % 1) * 2 * Math.PI;
  return { x: TCX + TRX * Math.cos(a), y: TCY + TRY * Math.sin(a) };
}

function ttrail(frac, segments = 24, len = 0.06) {
  if (frac < 0.006) return "";
  const s = Math.max(0, frac - len);
  return Array.from({ length: segments }, (_, i) => {
    const { x, y } = tpt(s + (frac - s) * (i / (segments - 1)));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

// ── HELPERS ──────────────────────────────────────────────────────────────────

function fmt(s) {
  if (s == null) return "\u2014";
  const m = Math.floor(s / 60);
  const r = (s % 60).toFixed(2);
  return m ? `${m}:${r.padStart(5, "0")}` : `${r}s`;
}

function fmtPace(seconds) {
  const perMile = seconds * (1609.34 / 400);
  const m = Math.floor(perMile / 60);
  const s = Math.round(perMile % 60);
  return `${m}:${String(s).padStart(2, "0")} / mi`;
}

function ctxLine(m) {
  if (m > 270) return "When the world record crossed, you hadn't reached halfway.";
  if (m > 200) return "That is what world-class speed looks like from inside the race.";
  if (m > 130) return "You felt the gap. Now you know what it means.";
  if (m > 70)  return "You covered serious ground. The gap is still the gap.";
  if (m > 30)  return "The final stretch separating you from the fastest 400m ever run.";
  return "You are running at a level most people never reach.";
}

// Share copy — copyable text sent when user taps SHARE / COPY
function shareHeadline(m) {
  if (m > 250) return `${m}m behind when the world record crossed.\nI raced greatness. Greatness did not wait.`;
  if (m > 150) return `${m}m behind when the world record crossed.\nSame track. Different universe.`;
  if (m > 60)  return `${m}m behind when the world record crossed.\nI now understand fast.`;
  return `${m}m behind the world record. The gap is real. So is the effort.`;
}

// Micro copy on the share card — selected by gap size
function shareMicroCopy(m) {
  if (m > 100) return "I raced greatness. Greatness did not wait.";
  if (m > 30)  return "I now understand fast.";
  return null; // tight gap — number speaks for itself
}

// ── GLOBAL CSS ───────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,300;0,400;0,600;0,700;0,800;0,900;1,300;1,400&family=Share+Tech+Mono&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { height: 100%; }

.app {
  min-height: 100vh;
  background: #090806;
  color: #fff;
  font-family: 'Barlow Condensed', 'Arial Narrow', sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  overflow-x: hidden;
}
.screen {
  width: 100%;
  max-width: 430px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}
.mono { font-family: 'Share Tech Mono', 'Courier New', monospace; }

/* ── BUTTONS ──────────────────────────────────────────────────── */

.btn-volt {
  background: #D4FF00;
  color: #090806;
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 900;
  font-size: 15px;
  letter-spacing: 3.5px;
  text-transform: uppercase;
  border: none;
  padding: 17px 40px;
  cursor: pointer;
  transition: background 0.12s, transform 0.1s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.btn-volt:hover  { background: #e8ff3a; transform: translateY(-1px); }
.btn-volt:active { transform: translateY(0); }

.btn-ghost {
  background: transparent;
  color: rgba(255,255,255,0.38);
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 2.5px;
  text-transform: uppercase;
  border: 1px solid rgba(255,255,255,0.14);
  padding: 13px 28px;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-ghost:hover { color: #fff; border-color: rgba(255,255,255,0.38); }

.btn-back {
  background: none; border: none;
  color: rgba(255,255,255,0.28);
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700; font-size: 12px; letter-spacing: 2.5px;
  text-transform: uppercase; cursor: pointer; padding: 0;
  transition: color 0.15s;
}
.btn-back:hover { color: rgba(255,255,255,0.6); }

/* ── LABELS ───────────────────────────────────────────────────── */

.eyebrow {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 3.5px;
  color: rgba(255,255,255,0.28);
  text-transform: uppercase;
}

/* FIX #17: demo badge — setup only */
.demo-badge {
  display: inline-flex;
  align-items: center;
  background: rgba(212,255,0,0.08);
  border: 1px solid rgba(212,255,0,0.25);
  padding: 4px 10px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2.5px;
  color: rgba(212,255,0,0.65);
  text-transform: uppercase;
}

/* ── HOME ─────────────────────────────────────────────────────── */

.home {
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 0 28px;
  position: relative;
  overflow: hidden;
}
.home-glow {
  position: absolute; width: 600px; height: 600px;
  background: radial-gradient(circle, rgba(232,160,32,0.06) 0%, transparent 60%);
  top: 50%; left: 50%; transform: translate(-50%, -55%); pointer-events: none;
}
.home-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px);
  background-size: 48px 48px; pointer-events: none;
}
.home-wordmark {
  font-size: 13px; font-weight: 800; letter-spacing: 5px;
  color: rgba(255,255,255,0.22); text-transform: uppercase;
  margin-bottom: 32px; position: relative;
}
.home-title {
  font-size: clamp(54px, 15vw, 90px);
  font-weight: 900; line-height: 0.86;
  text-transform: uppercase; letter-spacing: -1px;
  position: relative; margin-bottom: 20px;
}
.home-title .accent { color: #E8A020; display: block; }

.home-tagline {
  font-size: 20px; font-weight: 300; font-style: italic;
  color: rgba(255,255,255,0.42); line-height: 1.5; letter-spacing: 0.3px;
  max-width: 300px; margin: 0 auto 14px; position: relative;
}

/* ── SETUP ────────────────────────────────────────────────────── */

.athlete-card {
  border: 1px solid rgba(232,160,32,0.3);
  background: rgba(232,160,32,0.05);
  padding: 18px 20px;
  display: flex; align-items: center; gap: 16px; margin-bottom: 6px;
}
.pace-card {
  background: rgba(255,255,255,0.035);
  border: 1px solid rgba(255,255,255,0.08);
  padding: 15px 18px; cursor: pointer; transition: all 0.15s;
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;
}
.pace-card:hover  { background: rgba(255,255,255,0.065); }
.pace-card.active { background: rgba(212,255,0,0.07); border-color: rgba(212,255,0,0.45); }

.speed-pill {
  display: inline-flex;
  border: 1px solid rgba(255,255,255,0.12); overflow: hidden;
}
.speed-pill button {
  background: none; border: none;
  color: rgba(255,255,255,0.38);
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700; font-size: 12px; letter-spacing: 2px;
  padding: 8px 16px; cursor: pointer; transition: all 0.15s;
}
.speed-pill button.active { background: rgba(255,255,255,0.1); color: #fff; }

/* ── RACE SCREEN ──────────────────────────────────────────────── */

.race-screen    { padding: 0; overflow: hidden; }
.race-header    { padding: 14px 20px 10px; display: flex; align-items: center; justify-content: space-between; }
.race-timer     { font-family: 'Share Tech Mono', monospace; font-size: clamp(38px, 10vw, 52px); color: #fff; line-height: 1; letter-spacing: -1px; transition: color 0.3s; }
.race-timer.frozen { color: #E8A020; }
.track-wrapper  { position: relative; width: 100%; }

/* Freeze flash */
.freeze-flash {
  position: fixed; inset: 0;
  background: #fff; pointer-events: none; z-index: 200;
  animation: flashFade 0.18s ease-out forwards;
}
@keyframes flashFade { 0% { opacity: 0.92; } 100% { opacity: 0; } }

/* ── FREEZE OVERLAY — the product ─────────────────────────────── */
/* FIX #8: tighter, more broadcast-like layout */

.freeze-reveal {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  pointer-events: none; z-index: 10;
}

/* "GREATNESS FINISHED." — FIX #8: slightly smaller */
.freeze-gtns-word {
  font-size: clamp(22px, 6.5vw, 32px);
  font-weight: 900; letter-spacing: 5px;
  color: rgba(255,255,255,0.88);
  text-transform: uppercase; line-height: 1.08;
  animation: fadeIn 0.6s ease forwards; opacity: 0;
}

/* Volt divider */
.freeze-divider {
  width: 36px; height: 1.5px;
  background: #D4FF00;
  margin: 8px auto 8px;
  animation: expandLine 0.35s ease forwards;
  transform: scaleX(0); transform-origin: center;
}
@keyframes expandLine { to { transform: scaleX(1); } }

/* FIX #8: number larger — broadcast kill shot */
.freeze-number {
  font-family: 'Share Tech Mono', monospace;
  font-size: clamp(62px, 18vw, 88px);
  color: #D4FF00; line-height: 1; letter-spacing: -2px;
  animation: revealNum 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0;
}
.freeze-m-unit {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: clamp(24px, 6.5vw, 34px); font-weight: 900;
  color: #D4FF00; letter-spacing: 2px; margin-bottom: 4px;
  animation: revealNum 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0;
}
/* FIX #8: BEHIND closer to number */
.freeze-behind {
  font-size: clamp(18px, 5vw, 26px); font-weight: 900;
  letter-spacing: 5px; color: rgba(255,255,255,0.65);
  text-transform: uppercase; margin-top: 2px;
  animation: fadeSlide 0.7s 0.1s ease forwards; opacity: 0;
}
.freeze-subline {
  font-size: 12px; font-weight: 300; font-style: italic;
  color: rgba(255,255,255,0.42); letter-spacing: 0.5px; margin-top: 5px;
  animation: fadeSlide 0.7s 0.24s ease forwards; opacity: 0;
}
@keyframes revealNum  { 0% { opacity: 0; transform: scale(0.88); } 100% { opacity: 1; transform: scale(1); } }
@keyframes fadeSlide  { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0); } }

/* FIX #7: Live gap stats — more contrast */
.race-info-bar { padding: 8px 20px; display: flex; gap: 1px; }
.info-chip     { flex: 1; background: rgba(255,255,255,0.04); padding: 10px 10px; text-align: center; }
.info-chip.gap-chip { background: rgba(212,255,0,0.07); }

.ath-finished-badge {
  margin: 0 20px; padding: 11px 16px;
  border: 1px solid rgba(232,160,32,0.4);
  background: rgba(232,160,32,0.07);
  display: flex; align-items: center; justify-content: space-between;
  animation: fadeSlide 0.5s ease forwards; opacity: 0;
}

/* ── FINISHING SCREEN — FIX #15 ───────────────────────────────── */
@keyframes finishReveal {
  0%   { opacity: 0; transform: scale(0.92); }
  100% { opacity: 1; transform: scale(1); }
}

/* ── REPLAY FREEZE OVERLAY — FIX #16 ─────────────────────────── */
.replay-overlay {
  position: fixed; inset: 0;
  background: rgba(9,8,6,0.96);
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  z-index: 300; cursor: pointer;
  text-align: center; padding: 0 40px;
  animation: fadeIn 0.25s ease forwards;
}

/* ── RESULTS ──────────────────────────────────────────────────── */

.results-screen  { justify-content: center; padding: 36px 22px 28px; }
.results-counter { font-family: 'Share Tech Mono', monospace; font-size: clamp(80px, 24vw, 128px); color: #D4FF00; line-height: 0.9; letter-spacing: -4px; }
.results-unit    { font-size: 18px; font-weight: 300; font-style: italic; color: rgba(255,255,255,0.4); letter-spacing: 1px; margin-top: 8px; margin-bottom: 6px; }
.results-context { font-size: 17px; font-weight: 300; font-style: italic; color: rgba(255,255,255,0.5); line-height: 1.55; letter-spacing: 0.3px; }
.stats-grid      { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; margin-top: 22px; }
.stat-cell       { background: rgba(255,255,255,0.04); padding: 13px 14px; }

/* ── SHARE CARD V3 — cinematic poster ────────────── */

@keyframes cardReveal {
  0%   { opacity: 0; transform: translateY(20px) scale(0.94); }
  100% { opacity: 1; transform: translateY(0)    scale(1);    }
}
@keyframes numberArrive {
  0%   { opacity: 0; transform: scale(0.70); }
  65%  { transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
}

/* The card itself */
.share-card-v3 {
  background: #090806;
  border: 1px solid rgba(255,255,255,0.1);
  width: 100%; max-width: 290px;
  aspect-ratio: 9/16;
  display: flex; flex-direction: column;
  padding: 22px 22px 20px;
  position: relative; overflow: hidden;
  animation: cardReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  opacity: 0;
}
/* Gold left border */
.sc-accent {
  position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
  background: linear-gradient(180deg, #E8A020 0%, rgba(232,160,32,0.04) 100%);
}
/* Subtle grid texture — athletic, not decorative */
.sc-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.013) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.013) 1px, transparent 1px);
  background-size: 20px 20px; pointer-events: none;
}
/* The number — the entire emotional payload */
.sc-number {
  font-family: 'Share Tech Mono', monospace;
  font-size: clamp(86px, 28vw, 120px);
  color: #D4FF00; line-height: 0.88; letter-spacing: -3px;
  animation: numberArrive 0.8s 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  opacity: 0;
}
.sc-m {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: clamp(28px, 9vw, 44px);
  font-weight: 900; color: #D4FF00; letter-spacing: 1px; padding-bottom: 5px;
  animation: numberArrive 0.8s 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  opacity: 0;
}
.sc-behind {
  font-size: clamp(20px, 6vw, 28px); font-weight: 900;
  letter-spacing: 6px; color: rgba(255,255,255,0.88);
  text-transform: uppercase; margin-top: 3px;
  animation: fadeSlide 0.5s 0.5s ease forwards; opacity: 0;
}
.sc-killline {
  font-size: 12px; font-weight: 300; font-style: italic;
  color: rgba(255,255,255,0.55); letter-spacing: 0.3px; margin-top: 10px;
  animation: fadeSlide 0.5s 0.62s ease forwards; opacity: 0;
}
.sc-social {
  font-size: 9px; font-weight: 700; letter-spacing: 2.5px;
  color: rgba(255,255,255,0.22); text-transform: uppercase; margin-top: 7px;
  animation: fadeIn 0.5s 0.74s ease forwards; opacity: 0;
}
.sc-micro {
  font-size: 11px; font-weight: 300; font-style: italic;
  color: rgba(255,255,255,0.2); margin-top: 10px; line-height: 1.55;
  animation: fadeIn 0.5s 0.9s ease forwards; opacity: 0;
}

/* ── ANIMATIONS ───────────────────────────────────────────────── */

@keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.fu { animation: fadeUp 0.45s ease forwards; opacity: 0; }
.fi { animation: fadeIn 0.45s ease forwards; opacity: 0; }
.d1 { animation-delay: 0.06s; }
.d2 { animation-delay: 0.16s; }
.d3 { animation-delay: 0.28s; }
.d4 { animation-delay: 0.42s; }
.d5 { animation-delay: 0.58s; }
.d6 { animation-delay: 0.76s; }

/* ── LEGAL ────────────────────────────────────────────────────── */
.legal-copy {
  font-size: 10px; color: rgba(255,255,255,0.14);
  line-height: 1.5; letter-spacing: 0.3px;
  font-style: italic; text-align: center;
}
`;

// ── TRACK SVG ────────────────────────────────────────────────────────────────
// FIX #7: viewBox cropped ~11% to increase track size visually
// FIX #7: brighter finish line glow, stronger dot glows, better gap contrast

function TrackSVG({ athFrac, usrFrac, freezePhase }) {
  const aPos   = tpt(athFrac);
  const uPos   = tpt(usrFrac);
  const aTrail = ttrail(athFrac);
  const uTrail = ttrail(usrFrac);
  const frozen = freezePhase === "hold" || freezePhase === "reveal" || freezePhase === "post";

  const finishInner = { x: TCX, y: TCY + TRY - 14 };
  const finishOuter = { x: TCX, y: TCY + TRY + 14 };

  return (
    <svg
      viewBox="22 8 356 234"  // FIX #7: cropped viewBox → ~11% larger track
      style={{
        width: "100%", display: "block",
        filter: frozen ? "saturate(0.35) brightness(0.88)" : "none",
        transition: "filter 0.4s ease",
      }}
    >
      <defs>
        <filter id="ga" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="6" result="b"/>  {/* FIX #7: stronger athlete glow */}
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="gu" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" result="b"/>  {/* FIX #7: stronger user glow */}
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="gfl" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="gf" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="9" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <radialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,180,80,0.04)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>
      </defs>

      {/* Track layers */}
      <ellipse cx={TCX} cy={TCY} rx={TRX+18} ry={TRY+18} fill="#0C0A07"/>
      <ellipse cx={TCX} cy={TCY} rx={TRX+14} ry={TRY+14} fill="#6A2C0E" opacity="0.55"/>
      <ellipse cx={TCX} cy={TCY} rx={TRX+10} ry={TRY+10} fill="#7C3418"/>
      {[6, 1, -5].map((o, i) => (
        <ellipse key={i} cx={TCX} cy={TCY} rx={TRX+o} ry={TRY+o}
          fill="none" stroke="rgba(255,200,150,0.07)" strokeWidth="0.7"/>
      ))}
      {/* Infield */}
      <ellipse cx={TCX} cy={TCY} rx={TRX-16} ry={TRY-16} fill="#0B1808"/>
      <ellipse cx={TCX} cy={TCY} rx={TRX-40} ry={TRY-38} fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="0.8"/>
      <ellipse cx={TCX} cy={TCY} rx={52}      ry={26}     fill="none" stroke="rgba(255,255,255,0.018)" strokeWidth="0.6"/>
      <ellipse cx={TCX} cy={TCY} rx={TRX-16} ry={TRY-16} fill="url(#innerGlow)"/>

      {/* FIX #7: finish line — glow halo + bright line */}
      <line x1={finishInner.x} y1={finishInner.y} x2={finishOuter.x} y2={finishOuter.y}
        stroke="rgba(255,255,255,0.3)" strokeWidth="9" filter="url(#gfl)"/>
      <line x1={finishInner.x} y1={finishInner.y} x2={finishOuter.x} y2={finishOuter.y}
        stroke="rgba(255,255,255,0.95)" strokeWidth="2.5"/>
      <text x={finishOuter.x + 6} y={finishOuter.y + 1}
        fill="rgba(255,255,255,0.35)" fontSize="7"
        fontFamily="'Barlow Condensed', sans-serif" fontWeight="700" letterSpacing="2">
        FINISH
      </text>

      {/* User trail */}
      {uTrail && (
        <polyline points={uTrail} fill="none"
          stroke="#5BCFEE" strokeWidth="2.5" strokeLinecap="round"
          opacity={frozen ? 0.28 : 0.52}
          filter={frozen ? undefined : "url(#gu)"}
          style={{ transition: "opacity 0.4s ease" }}
        />
      )}
      {/* Athlete trail */}
      {aTrail && (
        <polyline points={aTrail} fill="none"
          stroke={ATH.color} strokeWidth="3.5" strokeLinecap="round"
          opacity={frozen ? 0.3 : 0.75}
          filter={frozen ? undefined : "url(#ga)"}
          style={{ transition: "opacity 0.4s ease" }}
        />
      )}

      {/* User dot — FIX #7: stronger glow rings */}
      <circle cx={uPos.x} cy={uPos.y} r={16} fill="#5BCFEE" opacity={frozen ? 0.05 : 0.1}/>
      <circle cx={uPos.x} cy={uPos.y} r={10} fill="#5BCFEE" opacity={frozen ? 0.1  : 0.18}/>
      <circle cx={uPos.x} cy={uPos.y} r={5.5}
        fill={frozen ? "rgba(91,207,238,0.65)" : "#5BCFEE"}
        filter={frozen ? undefined : "url(#gu)"}
        style={{ transition: "fill 0.3s ease" }}
      />
      {!frozen && (
        <text x={uPos.x} y={uPos.y + 23} textAnchor="middle"
          fill="#5BCFEE" fontSize="7.5"
          fontFamily="'Barlow Condensed', sans-serif" fontWeight="800" letterSpacing="1">
          YOU
        </text>
      )}
      {frozen && (
        <>
          <line x1={uPos.x} y1={uPos.y - 7} x2={uPos.x} y2={uPos.y - 22}
            stroke="rgba(91,207,238,0.45)" strokeWidth="0.8"/>
          <text x={uPos.x} y={uPos.y - 27} textAnchor="middle"
            fill="rgba(91,207,238,0.78)" fontSize="7.5"
            fontFamily="'Barlow Condensed', sans-serif" fontWeight="800" letterSpacing="1.2">
            YOU WERE HERE
          </text>
        </>
      )}

      {/* Athlete dot — FIX #7: stronger glow rings */}
      <circle cx={aPos.x} cy={aPos.y} r={19} fill={ATH.color} opacity={frozen ? 0.05 : 0.09}/>
      <circle cx={aPos.x} cy={aPos.y} r={12} fill={ATH.color} opacity={frozen ? 0.09 : 0.16}/>
      <circle cx={aPos.x} cy={aPos.y} r={7}
        fill={frozen ? "#ffffff" : ATH.color}
        filter={frozen ? "url(#gf)" : "url(#ga)"}
        style={{ transition: "fill 0.2s ease" }}
      />
      <text x={aPos.x} y={aPos.y - 22} textAnchor="middle"
        fill={frozen ? "rgba(255,255,255,0.6)" : ATH.color}
        fontSize="7.5" fontFamily="'Barlow Condensed', sans-serif"
        fontWeight="800" letterSpacing="0.8"
        style={{ transition: "fill 0.3s ease" }}
      >{ATH.short}</text>
    </svg>
  );
}

// ── FREEZE REVEAL PANEL — shared between race screen and replay overlay ───────

function FreezeRevealPanel({ metersBehind, phase }) {
  const showNumber = phase === "reveal" || phase === "post" || phase === "full";
  return (
    <div style={{
      background: "rgba(9,8,6,0.9)",
      backdropFilter: "blur(6px)",
      borderTop: "1px solid rgba(255,255,255,0.07)",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
      width: "100%",
      // FIX #8: tighter padding — one tight lockup
      padding: "14px 28px 16px",
      textAlign: "center",
    }}>
      {/* Phase 1: GREATNESS FINISHED — appears 380ms into silence */}
      <div className="freeze-gtns-word" style={{ animationDelay: "0.38s" }}>GREATNESS</div>
      <div className="freeze-gtns-word" style={{ animationDelay: "0.50s" }}>FINISHED.</div>

      {/* Phase 2: number — only in reveal/post/full */}
      {showNumber && (
        <>
          <div className="freeze-divider"/>
          {/* FIX #8: 223M as tight compound */}
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 2 }}>
            <span className="freeze-number">{metersBehind}</span>
            <span className="freeze-m-unit">M</span>
          </div>
          {/* FIX #8: BEHIND immediately below, reduced gap */}
          <div className="freeze-behind">BEHIND</div>
          {/* when the world record crossed */}
          <div className="freeze-subline">when the world record crossed.</div>
        </>
      )}
    </div>
  );
}

// ── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen,       setScreen]       = useState("home");
  const [paceIdx,      setPaceIdx]      = useState(0);
  const [speed,        setSpeed]        = useState(2);

  // Race state
  const [raceTime,     setRaceTime]     = useState(0);
  const [athFrac,      setAthFrac]      = useState(0);
  const [usrFrac,      setUsrFrac]      = useState(0);
  const [phase,        setPhase]        = useState("idle");
  const [freezePhase,  setFreezePhase]  = useState(null);
  const [metersBehind, setMetersBehind] = useState(null);
  const [showFlash,    setShowFlash]    = useState(false);
  const [flashKey,     setFlashKey]     = useState(0);
  const [displayCount, setDisplayCount] = useState(0);

  // FIX #16: replay freeze state
  const [replayFreeze, setReplayFreeze] = useState(false);
  const replayTimerRef = useRef(null);

  const rafRef         = useRef(null);
  const startRef       = useRef(null);
  const phaseRef       = useRef("idle");
  const freezeFiredRef = useRef(false);
  const timeoutsRef    = useRef([]);

  const pace = PACES[paceIdx];

  // ── Cleanup ───────────────────────────────────────────────────────────────

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      cleanup();
      if (replayTimerRef.current) clearTimeout(replayTimerRef.current);
    };
  }, [cleanup]);

  // ── Race engine ───────────────────────────────────────────────────────────

  const startRace = useCallback(() => {
    cleanup();
    freezeFiredRef.current = false;
    phaseRef.current = "racing";
    startRef.current = null;

    setRaceTime(0); setAthFrac(0); setUsrFrac(0);
    setPhase("racing"); setFreezePhase(null);
    setMetersBehind(null); setShowFlash(false);
    setDisplayCount(0); setReplayFreeze(false);

    const tick = (now) => {
      if (!startRef.current) startRef.current = now;
      const rt = ((now - startRef.current) / 1000) * speed;
      setRaceTime(rt);

      const aF = Math.min(rt / ATH.time,    1);
      const uF = Math.min(rt / pace.seconds, 1);

      if (phaseRef.current === "racing") {
        setAthFrac(aF);
        setUsrFrac(uF);

        // ── THE FREEZE TRIGGER ─────────────────────────────────────
        if (!freezeFiredRef.current && rt >= ATH.time) {
          freezeFiredRef.current = true;
          phaseRef.current = "freeze";

          const meters = Math.round((1 - uF) * 400);
          setMetersBehind(meters);
          setAthFrac(1);

          setFlashKey(k => k + 1);
          setShowFlash(true);
          setFreezePhase("flash");

          const t1 = setTimeout(() => { setShowFlash(false); setFreezePhase("hold");   },  160);
          const t2 = setTimeout(() => setFreezePhase("reveal"),                          1280);
          const t3 = setTimeout(() => { setFreezePhase("post"); phaseRef.current = "post"; }, 2200);
          timeoutsRef.current.push(t1, t2, t3);
        }
      }

      if (phaseRef.current === "post") {
        const newUF = Math.min(rt / pace.seconds, 1);
        setUsrFrac(newUF);
        setAthFrac(1);
        setRaceTime(rt);

        if (newUF >= 0.999) {
          phaseRef.current = "done";
          setPhase("done");
          // FIX #15: brief finishing screen before results
          setScreen("finishing");
          const t = setTimeout(() => setScreen("results"), 900);
          timeoutsRef.current.push(t);
          return;
        }
      }

      if (phaseRef.current !== "done") {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    setScreen("race");
  }, [cleanup, pace.seconds, speed]);

  // ── Results counter roll-up ───────────────────────────────────────────────

  useEffect(() => {
    if (screen !== "results" || metersBehind == null) return;
    let raf;
    const duration = 1350;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3.5);
      setDisplayCount(Math.round(ease * metersBehind));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [screen, metersBehind]);

  // ── Reset ─────────────────────────────────────────────────────────────────

  const reset = useCallback((goTo = "setup") => {
    cleanup();
    phaseRef.current = "idle";
    freezeFiredRef.current = false;
    setRaceTime(0); setAthFrac(0); setUsrFrac(0);
    setPhase("idle"); setFreezePhase(null);
    setMetersBehind(null); setShowFlash(false);
    setDisplayCount(0); setReplayFreeze(false);
    setScreen(goTo);
  }, [cleanup]);

  // FIX #16: replay trigger
  const triggerReplay = () => {
    if (replayTimerRef.current) clearTimeout(replayTimerRef.current);
    setReplayFreeze(true);
    replayTimerRef.current = setTimeout(() => setReplayFreeze(false), 2800);
  };

  const timerFrozen  = freezePhase === "hold" || freezePhase === "reveal" || freezePhase === "post";
  const timerDisplay = timerFrozen ? fmt(ATH.time) : fmt(Math.min(raceTime, ATH.time + 0.01));

  // ─────────────────────────────────────────────────────────────────────────
  // ── SCREENS
  // ─────────────────────────────────────────────────────────────────────────

  // ── HOME ──────────────────────────────────────────────────────────────────

  if (screen === "home") return (
    <div className="app">
      <style>{CSS}</style>
      <div className="screen home">
        <div className="home-grid"/>
        <div className="home-glow"/>

        <svg viewBox="0 0 400 250" style={{
          position: "absolute", width: "90%", opacity: 0.06,
          top: "50%", left: "50%", transform: "translate(-50%, -55%)", pointerEvents: "none",
        }}>
          <ellipse cx={200} cy={125} rx={156} ry={88} fill="none" stroke="#E8A020" strokeWidth="6"/>
          <ellipse cx={200} cy={125} rx={140} ry={72} fill="none" stroke="#E8A020" strokeWidth="1"/>
        </svg>

        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="home-wordmark fu d1">Race The World</div>

          <h1 className="home-title fu d2">
            RACE
            <span className="accent">GREATNESS</span>
          </h1>

          <p className="home-tagline fu d3">
            Same track.<br/>Different universe.
          </p>

          {/* FIX #1: explanatory line — small, clean, no disruption */}
          <p style={{
            fontSize: 14, fontWeight: 300, fontStyle: "italic",
            color: "rgba(255,255,255,0.3)", letterSpacing: 0.5, lineHeight: 1.5,
            maxWidth: 280, margin: "-4px auto 30px",
            animation: "fadeUp 0.45s 0.38s ease forwards", opacity: 0,
          }}>
            Run 400m. See where you were when the world record crossed.
          </p>

          <div className="fu d4" style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
            <button className="btn-volt" onClick={() => setScreen("setup")} style={{ minWidth: 220 }}>
              START A RUN
            </button>
            <button className="btn-ghost" onClick={startRace} style={{ minWidth: 220 }}>
              WATCH DEMO
            </button>
          </div>

          <div className="fu d5" style={{ marginTop: 44 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>World-class performance. Real distance.</div>
            <div style={{ display: "flex", gap: 1, justifyContent: "center" }}>
              {[["43.03s","WORLD RECORD"],["400M","ONE LAP"],["1 NUMBER","THE TRUTH"]].map(([v, l]) => (
                <div key={l} style={{ background: "rgba(255,255,255,0.04)", padding: "12px 16px", textAlign: "center", minWidth: 90 }}>
                  <div className="mono" style={{ fontSize: 18, color: "#E8A020" }}>{v}</div>
                  <div className="eyebrow" style={{ marginTop: 4, fontSize: 9.5 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FIX #14: legal on home, very small */}
        <div style={{ position: "absolute", bottom: 18, left: 28, right: 28 }}>
          <p className="legal-copy">{LEGAL}</p>
        </div>
      </div>
    </div>
  );

  // ── SETUP ─────────────────────────────────────────────────────────────────

  if (screen === "setup") return (
    <div className="app">
      <style>{CSS}</style>
      <div className="screen" style={{ padding: "0 22px" }}>

        <div style={{ paddingTop: 48, paddingBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button className="btn-back" onClick={() => setScreen("home")}>← Back</button>
          {/* FIX #17: DEMO MODE badge on setup */}
          <div className="demo-badge">DEMO MODE</div>
        </div>

        {/* FIX #3: "WORLD RECORD PACE" — better legal framing */}
        <div className="eyebrow fu d1" style={{ marginBottom: 8 }}>World record pace</div>
        <div className="athlete-card fu d2">
          <span style={{ fontSize: 36, lineHeight: 1 }}>{ATH.flag}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 0.5, color: ATH.color }}>
              {ATH.short}
            </div>
            <div className="eyebrow" style={{ marginTop: 3, fontSize: 10 }}>
              {ATH.record} · {ATH.competition}
            </div>
          </div>
          <div className="mono" style={{ fontSize: 28, color: ATH.color }}>{ATH.time}s</div>
        </div>

        {/* FIX #4: keep this line — it's great */}
        <div className="fu d2" style={{
          background: "rgba(232,160,32,0.06)",
          borderLeft: `2px solid ${ATH.color}`,
          padding: "12px 14px", marginBottom: 28,
        }}>
          <p style={{ fontSize: 14, fontWeight: 300, fontStyle: "italic", color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>
            43 seconds. One lap. The fastest 400m ever run by a human being.
          </p>
        </div>

        {/* FIX #3: pace labels intact */}
        <div className="eyebrow fu d3" style={{ marginBottom: 10 }}>Your pace</div>
        <div className="fu d3">
          {PACES.map((p, i) => (
            <div key={p.id}
              className={`pace-card ${i === paceIdx ? "active" : ""}`}
              onClick={() => setPaceIdx(i)}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 0.5, color: i === paceIdx ? "#D4FF00" : "#fff" }}>
                  {p.label}
                </div>
                <div className="eyebrow" style={{ marginTop: 3 }}>{p.note}</div>
              </div>
              <div className="mono" style={{ fontSize: 16, color: "rgba(255,255,255,0.35)" }}>
                ~{fmt(p.seconds)}
              </div>
            </div>
          ))}
        </div>

        {/* FIX #5: speed toggle labels kept */}
        <div className="fu d4" style={{ marginTop: 22, marginBottom: 6, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 3 }}>Simulation speed</div>
            <p style={{ fontSize: 12, fontStyle: "italic", color: "rgba(255,255,255,0.3)" }}>
              {speed === 1 ? "Real time \u2014 43 seconds of tension." : "2\u00d7 speed \u2014 freeze in ~21 seconds."}
            </p>
          </div>
          <div className="speed-pill">
            {[1, 2].map(s => (
              <button key={s} className={speed === s ? "active" : ""} onClick={() => setSpeed(s)}>
                {s}× {s === 1 ? "REAL" : "FAST"}
              </button>
            ))}
          </div>
        </div>

        {/* Projected gap — where you are when the world record crosses */}
        <div className="fu d4" style={{
          background: "rgba(255,255,255,0.035)",
          border: "1px solid rgba(255,255,255,0.07)",
          padding: "14px 16px", marginTop: 16,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Projected gap at this pace</div>
            <p style={{ fontSize: 13, fontStyle: "italic", color: "rgba(255,255,255,0.3)" }}>
              Where you are when the world record crosses.
            </p>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 26, color: "#D4FF00", textAlign: "right" }}>
              ~{Math.round((1 - ATH.time / pace.seconds) * 400)}m
            </div>
            <div className="eyebrow" style={{ fontSize: 9, textAlign: "right", marginTop: 2 }}>behind</div>
          </div>
        </div>

        <div style={{ flex: 1 }}/>

        <div className="fu d5" style={{ paddingBottom: 36, paddingTop: 24 }}>
          <button className="btn-volt" onClick={startRace} style={{ width: "100%", fontSize: 17 }}>
            LINE UP
          </button>
          {/* FIX #10: honest framing, clean */}
          <p style={{ textAlign: "center", marginTop: 14, fontSize: 12, fontStyle: "italic", color: "rgba(255,255,255,0.2)", letterSpacing: 0.5 }}>
            Demo mode shown. Real run uses distance tracking.
          </p>
        </div>
      </div>
    </div>
  );

  // ── FINISHING SCREEN — FIX #15 ────────────────────────────────────────────
  // 900ms cinematic beat between user completing and results reveal

  if (screen === "finishing") return (
    <div className="app">
      <style>{CSS}</style>
      <div className="screen" style={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "0 40px" }}>
        <div style={{ animation: "finishReveal 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards", opacity: 0 }}>
          <div style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: "clamp(44px, 12vw, 62px)",
            fontWeight: 900, letterSpacing: 3,
            textTransform: "uppercase", lineHeight: 0.88,
          }}>
            <div>YOU</div>
            <div style={{ color: "#D4FF00" }}>FINISHED.</div>
          </div>
        </div>
        <div style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 17, fontWeight: 300, fontStyle: "italic",
          color: "rgba(255,255,255,0.35)", letterSpacing: 1,
          marginTop: 18,
          animation: "fadeIn 0.5s 0.22s ease forwards", opacity: 0,
        }}>
          Now see the gap.
        </div>
      </div>
    </div>
  );

  // ── RACE ──────────────────────────────────────────────────────────────────

  if (screen === "race") return (
    <div className="app">
      <style>{CSS}</style>

      {showFlash && <div key={flashKey} className="freeze-flash"/>}

      <div className="screen race-screen">

        {/* FIX #7: tighter header — no extra space */}
        <div className="race-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <div className="eyebrow">
                {timerFrozen ? `${ATH.short} FINISHED` : "RACING"}
              </div>
              {/* FIX #17: minimal DEMO tag on race — not distracting */}
              <div className="demo-badge" style={{ fontSize: 9, padding: "3px 7px", opacity: 0.7 }}>DEMO</div>
            </div>
            <div className={`race-timer mono ${timerFrozen ? "frozen" : ""}`}>
              {timerDisplay}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>Distance</div>
            <div className="mono" style={{ fontSize: 22, color: "#5BCFEE" }}>
              {Math.round(usrFrac * 400)}m
            </div>
          </div>
        </div>

        {/* Track — FIX #7: fills more screen via viewBox crop in TrackSVG */}
        <div className="track-wrapper">
          <TrackSVG athFrac={athFrac} usrFrac={usrFrac} freezePhase={freezePhase}/>

          {/* ── THE FREEZE OVERLAY — the product ───────────────────────── */}
          {(freezePhase === "hold" || freezePhase === "reveal" || freezePhase === "post") && metersBehind != null && (
            <div className="freeze-reveal">
              <FreezeRevealPanel metersBehind={metersBehind} phase={freezePhase}/>
            </div>
          )}
        </div>

        {/* Athlete finished strip */}
        {timerFrozen && (
          <div className="ath-finished-badge">
            <div>
              <div className="eyebrow" style={{ marginBottom: 3 }}>FINISHED</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: ATH.color, letterSpacing: 0.5 }}>
                {ATH.short}
              </div>
            </div>
            <div className="mono" style={{ fontSize: 24, color: ATH.color }}>{fmt(ATH.time)}</div>
          </div>
        )}

        {/* FIX #7: live gap chip gets distinct background for contrast */}
        {!freezePhase && (
          <div className="race-info-bar">
            {[
              [ATH.short, `${Math.round(athFrac * 400)}m`, ATH.color, false],
              ["YOU",     `${Math.round(usrFrac * 400)}m`, "#5BCFEE", false],
              ["GAP",     `${Math.round((athFrac - usrFrac) * 400)}m`, "#D4FF00", true],
            ].map(([label, val, color, isGap]) => (
              <div key={label} className={`info-chip${isGap ? " gap-chip" : ""}`}>
                <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
                <div className="mono" style={{ fontSize: isGap ? 20 : 18, color, fontWeight: isGap ? 700 : 400 }}>{val}</div>
              </div>
            ))}
          </div>
        )}

        {freezePhase === "post" && (
          <div className="race-info-bar">
            {[
              ["YOU",    `${Math.round(usrFrac * 400)}m`, "#5BCFEE", false],
              ["TO GO",  `${Math.max(0, 400 - Math.round(usrFrac * 400))}m`, "rgba(255,255,255,0.45)", false],
              ["GAP",    `${metersBehind}m`, "#D4FF00", true],
            ].map(([label, val, color, isGap]) => (
              <div key={label} className={`info-chip${isGap ? " gap-chip" : ""}`}>
                <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
                <div className="mono" style={{ fontSize: isGap ? 20 : 18, color }}>{val}</div>
              </div>
            ))}
          </div>
        )}

        {/* FIX #7: removed empty flex spacer — less dead space */}

        <div style={{ padding: "8px 20px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {(freezePhase === "post" || !freezePhase) && (
            <button className="btn-ghost"
              style={{ fontSize: 11, padding: "9px 18px", opacity: 0.4 }}
              onClick={() => { cleanup(); setTimeout(() => setScreen("results"), 300); }}
            >
              I FINISHED
            </button>
          )}
          <button className="btn-back" style={{ marginLeft: "auto" }} onClick={() => reset("setup")}>
            ← BACK
          </button>
        </div>

        {/* FIX #14: legal removed from active race screen — distracts from the freeze */}
      </div>
    </div>
  );

  // ── RESULTS ───────────────────────────────────────────────────────────────

  if (screen === "results") return (
    <div className="app">
      <style>{CSS}</style>

      {/* FIX #16: replay freeze overlay — appears over results */}
      {replayFreeze && metersBehind != null && (
        <div className="replay-overlay" onClick={() => setReplayFreeze(false)}>
          <FreezeRevealPanel metersBehind={metersBehind} phase="full"/>
          <div style={{
            marginTop: 28, fontSize: 11,
            color: "rgba(255,255,255,0.2)",
            letterSpacing: 2.5,
            fontFamily: "'Barlow Condensed', sans-serif",
            fontWeight: 700,
          }}>
            TAP TO DISMISS
          </div>
        </div>
      )}

      <div className="screen results-screen">

        <div className="eyebrow fu d1" style={{ marginBottom: 12 }}>
          {ATH.short} · {ATH.record}
        </div>

        <div>
          <div className="results-counter fu d2">{displayCount}</div>
          {/* meters behind when the world record crossed */}
          <div className="results-unit fu d3">meters behind when the world record crossed.</div>
          <div className="results-context fu d3" style={{ marginTop: 10 }}>
            {metersBehind != null ? ctxLine(metersBehind) : ""}
          </div>
        </div>

        <div className="stats-grid fu d4">
          {[
            ["YOUR TIME",  fmt(pace.seconds),                              "#fff"],
            ["TIME GAP",   `+${(pace.seconds - ATH.time).toFixed(2)}s`,   "#E8A020"],
            ["% COMPLETE", `${Math.round((ATH.time / pace.seconds) * 100)}%`, "#5BCFEE"],
            ["SPLIT PACE", fmtPace(pace.seconds),                          "rgba(255,255,255,0.5)"],
          ].map(([label, val, color]) => (
            <div key={label} className="stat-cell">
              <div className="eyebrow" style={{ marginBottom: 6 }}>{label}</div>
              <div className="mono" style={{ fontSize: 22, color }}>{val}</div>
            </div>
          ))}
        </div>

        <div className="fu d4" style={{
          marginTop: 1,
          background: "rgba(232,160,32,0.05)",
          border: "1px solid rgba(232,160,32,0.15)",
          padding: "12px 14px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: 3 }}>{ATH.flag} {ATH.name}</div>
            <div style={{ fontSize: 12, fontStyle: "italic", color: "rgba(255,255,255,0.3)" }}>
              {ATH.record} · {ATH.competition}
            </div>
          </div>
          <div className="mono" style={{ fontSize: 22, color: ATH.color }}>{ATH.time}s</div>
        </div>

        <div style={{ flex: 1 }}/>

        <div className="fu d5" style={{ paddingTop: 18, paddingBottom: 28, display: "flex", flexDirection: "column", gap: 10 }}>
          {/* FIX #10: SHARE RESULT */}
          <button className="btn-volt" onClick={() => setScreen("share")} style={{ width: "100%" }}>
            SHARE RESULT
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-ghost" onClick={() => { reset("race"); startRace(); }} style={{ flex: 1 }}>
              RUN AGAIN
            </button>
            {/* FIX #16: replay freeze button */}
            <button className="btn-ghost" onClick={triggerReplay} style={{ flex: 1 }}>
              REPLAY FREEZE
            </button>
          </div>
          <button className="btn-back" onClick={() => reset("setup")}
            style={{ alignSelf: "center", marginTop: 4 }}>
            CHANGE SETUP
          </button>
        </div>

        {/* FIX #14: legal on results, very small */}
        <div style={{ paddingBottom: 18 }}>
          <p className="legal-copy">{LEGAL}</p>
        </div>
      </div>
    </div>
  );

  // ── SHARE ─────────────────────────────────────────────────────────────────
  // The share card is the proof. The comparison is the product.

  if (screen === "share") {
    const mb    = metersBehind ?? 183;
    const micro = shareMicroCopy(mb);
    const shareText = `${shareHeadline(mb)}\n\nRace The World \u2014 racetheworld.app\n${LEGAL}`;

    const doShare = () => {
      if (navigator.share) {
        navigator.share({ title: "Race The World", text: shareText });
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText).then(() => {/* silent */});
      }
    };

    return (
      <div className="app">
        <style>{CSS}</style>
        <div className="screen" style={{ padding: 0 }}>

          {/* Back — minimal chrome, get out of the way */}
          <div style={{ padding: "40px 22px 0" }}>
            <button className="btn-back" onClick={() => setScreen("results")}>← Results</button>
          </div>

          {/* Card — presented like a poster, not a receipt */}
          <div style={{
            flex: 1,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "14px 22px 0",
          }}>
            <div className="share-card-v3">
              <div className="sc-accent"/>
              <div className="sc-grid"/>

              {/* ── HEADER: brand + record context ─────────────────── */}
              <div style={{ position: "relative", zIndex: 1 }}>
                <div className="eyebrow" style={{ fontSize: 8.5, color: "rgba(255,255,255,0.16)", letterSpacing: 4, marginBottom: 8 }}>
                  RACE THE WORLD
                </div>
                <div style={{ height: 1, background: "rgba(255,255,255,0.07)", marginBottom: 9 }}/>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 13 }}>{ATH.flag}</span>
                  <span style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: 10, fontWeight: 800, letterSpacing: 1.5, color: ATH.color,
                  }}>
                    400M WORLD RECORD · {ATH.time}S
                  </span>
                </div>
              </div>

              {/* ── HERO: the number — the entire emotional payload ── */}
              {/* flex:1 + justifyContent:center = number floats in the middle of the card */}
              <div style={{
                flex: 1,
                display: "flex", flexDirection: "column", justifyContent: "center",
                position: "relative", zIndex: 1,
              }}>
                {/* 108M compound */}
                <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
                  <span className="sc-number">{mb}</span>
                  <span className="sc-m">M</span>
                </div>

                {/* BEHIND */}
                <div className="sc-behind">BEHIND</div>

                {/* Kill line — the fact */}
                <div className="sc-killline">when the world record crossed.</div>

                {/* Social line — the positioning */}
                <div className="sc-social">SAME TRACK. DIFFERENT UNIVERSE.</div>

                {/* Performance context — selected by gap size */}
                {micro && <div className="sc-micro">{micro}</div>}
              </div>

              {/* ── FOOTER: the stats ──────────────────────────────── */}
              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ height: 1, background: "rgba(255,255,255,0.08)", marginBottom: 12 }}/>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  {[
                    ["MY TIME",    fmt(pace.seconds),                              "rgba(255,255,255,0.6)"],
                    ["WORLD REC.", `${ATH.time}s`,                                 ATH.color],
                    ["COMPLETE",   `${Math.round((ATH.time / pace.seconds) * 100)}%`, "#5BCFEE"],
                  ].map(([l, v, c]) => (
                    <div key={l}>
                      <div className="eyebrow" style={{ fontSize: 7, marginBottom: 3 }}>{l}</div>
                      <div className="mono" style={{ fontSize: 12, color: c }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div className="eyebrow" style={{ fontSize: 7.5, color: "rgba(255,255,255,0.11)", marginTop: 12, letterSpacing: 2 }}>
                  racetheworld.app
                </div>
              </div>
            </div>
          </div>

          {/* ── CTAs ──────────────────────────────────────────────── */}
          <div style={{ padding: "18px 22px 8px", display: "flex", flexDirection: "column", gap: 8 }}>
            {/* SHARE RESULT — clear, professional, partner-friendly */}
            <button className="btn-volt" style={{ width: "100%", fontSize: 16, letterSpacing: 4 }}
              onClick={doShare}>
              SHARE RESULT
            </button>
            <button className="btn-ghost" style={{ width: "100%" }}
              onClick={() => navigator.clipboard?.writeText(shareText)}>
              COPY SHARE TEXT
            </button>
          </div>

          {/* Legal — present, invisible */}
          <div style={{ padding: "6px 22px 24px" }}>
            <p className="legal-copy">{LEGAL}</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}