import { useEffect, useState } from 'react';
import frames from './assets/awayplan.json';
import recording from './assets/workwins.mp4';
import type { Entry } from './data';

export function Architecture({ flow }: { flow: NonNullable<Entry['flow']> }) {
  const [step, setStep] = useState(0);
  return <section className="architecture">
    <h3>How it works</h3>
    <div className="flow">{flow.map(([name], index) =>
      <button key={name} aria-pressed={index === step} onClick={() => setStep(index)}>{name}</button>
    )}</div>
    <p aria-live="polite">{flow[step][1]}</p>
  </section>;
}

function ForecastReplay() {
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = frames.length - 1;
  useEffect(() => {
    if (!playing) return;
    if (position === last) { setPlaying(false); return; }
    const timer = setTimeout(() => setPosition(position + 1), 850);
    return () => clearTimeout(timer);
  }, [playing, position]);
  return <figure className="demo">
    <div className="terminal">
      <span>Key <kbd>{['Start', 'P', 'Backspace', 'Backspace', '3', '1', 'Enter'][position]}</kbd></span>
      <p>PTO date <strong>{frames[position][0]}</strong></p>
      <p>PTO on date <strong>{frames[position][1]}</strong></p>
      <div>
        <button onClick={() => {
          if (position === last) setPosition(0);
          setPlaying(!playing);
        }}>{playing ? 'Pause' : position === last ? 'Replay' : 'Play'}</button>
        <input type="range" min="0" max={last} value={position} aria-label="Forecast recording" onChange={event => {
          setPlaying(false);
          setPosition(Number(event.target.value));
        }} />
      </div>
    </div>
    <figcaption>Recorded terminal output, condensed for mobile. Moving from January 1 to January 31 adds two four-hour accruals, taking the balance from 60 to 68 hours.</figcaption>
  </figure>;
}

export function Demonstration({ entry }: { entry: Entry }) {
  if (entry.id === 'awayplan') return <ForecastReplay />;
  if (entry.id === 'workwins') return <figure className="demo">
    <video controls playsInline preload="none" src={recording} poster={entry.gallery?.[0].src} aria-label="Saving a sample accomplishment in WorkWins" />
    <figcaption>iPhone simulator recording with sample data. I save “Resolved deployment blocker” and open Timeline to find the entry.</figcaption>
  </figure>;
  if (!entry.demo) return null;
  return <figure className="demo"><pre>{entry.demo.output}</pre><figcaption>{entry.demo.caption}</figcaption></figure>;
}
