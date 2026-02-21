import React, { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Stop = {
  id: string;
  brand: string;
  logo: string;
  rank: number;
  position: number;
  summary: string;
};

const STOPS: Stop[] = [
  {
    id: 'stop-0',
    brand: 'Volkswagen',
    logo: 'VW',
    rank: 1,
    position: 0.08,
    summary: 'High influence in battery sourcing policy and one of the most visible leaders in this campaign.',
  },
  {
    id: 'stop-1',
    brand: 'Renault',
    logo: 'R',
    rank: 1,
    position: 0.22,
    summary: 'Strong regional EV momentum makes this checkpoint key for scaling responsible material commitments.',
  },
  {
    id: 'stop-2',
    brand: 'BMW',
    logo: 'BMW',
    rank: 2,
    position: 0.38,
    summary: 'A premium segment player whose sourcing decisions ripple across supplier ecosystems.',
  },
  {
    id: 'stop-3',
    brand: 'Rivian',
    logo: 'RVN',
    rank: 2,
    position: 0.55,
    summary: 'Fast growth means high leverage now. Early commitments can set long-term clean-supply standards.',
  },
  {
    id: 'stop-4',
    brand: 'Volvo',
    logo: 'VOLVO',
    rank: 2,
    position: 0.72,
    summary: 'Sustainability-first narrative with room to push even harder on explicit deep-sea exclusion.',
  },
  {
    id: 'stop-5',
    brand: 'Tesla',
    logo: 'T',
    rank: 3,
    position: 0.9,
    summary: 'Largest EV scale in this journey; a public position here shifts expectations for the whole market.',
  },
];

type CreatureType = 'shark' | 'whale' | 'dolphin' | 'angler' | 'jelly' | 'squid';
type Creature = {
  id: string;
  cls: string;
  type: CreatureType;
  speed: number;
  drift: number;
  depth: number;
};

const CREATURES: Creature[] = [
  { id: 'creature-1', cls: 'creature-1', type: 'whale', speed: 22, drift: 20, depth: 0.85 },
  { id: 'creature-2', cls: 'creature-2', type: 'shark', speed: 18, drift: 16, depth: 0.78 },
  { id: 'creature-3', cls: 'creature-3', type: 'dolphin', speed: 16, drift: 14, depth: 0.68 },
  { id: 'creature-4', cls: 'creature-4', type: 'angler', speed: 24, drift: 12, depth: 0.42 },
  { id: 'creature-5', cls: 'creature-5', type: 'jelly', speed: 19, drift: 22, depth: 0.5 },
  { id: 'creature-6', cls: 'creature-6', type: 'squid', speed: 20, drift: 18, depth: 0.45 },
];

export const App: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const progressRef = useRef<SVGPathElement | null>(null);
  const progressGlowRef = useRef<SVGPathElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [activeStop, setActiveStop] = useState(0);
  const [reachedStop, setReachedStop] = useState(0);
  const [openStopIndex, setOpenStopIndex] = useState<number | null>(null);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const path = pathRef.current;
      const progress = progressRef.current;
      const progressGlow = progressGlowRef.current;
      const dot = dotRef.current;
      if (!path || !progress || !dot || !progressGlow) return;

      const pathLength = path.getTotalLength();
      const nodePoints = STOPS.map((stop) => path.getPointAtLength(pathLength * stop.position));
      setPoints(nodePoints);

      gsap.set(progress, { strokeDasharray: pathLength, strokeDashoffset: pathLength });
      gsap.set(progressGlow, { strokeDasharray: pathLength, strokeDashoffset: pathLength });

      ScrollTrigger.create({
        trigger: '.story-scroll',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
        snap: {
          snapTo: STOPS.map((stop) => stop.position),
          duration: { min: 0.15, max: 0.35 },
          ease: 'power2.out',
        },
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progressValue = self.progress;
          gsap.set(progress, { strokeDashoffset: pathLength * (1 - progressValue) });
          gsap.set(progressGlow, { strokeDashoffset: pathLength * (1 - progressValue) });

          const p = path.getPointAtLength(pathLength * progressValue);
          gsap.set(dot, { left: `${p.x}%`, top: `${(p.y / 600) * 100}%` });

          let nearest = 0;
          let nearestDistance = Infinity;
          STOPS.forEach((stop, idx) => {
            const d = Math.abs(stop.position - progressValue);
            if (d < nearestDistance) {
              nearestDistance = d;
              nearest = idx;
            }
          });
          setActiveStop((prev) => (prev === nearest ? prev : nearest));

          const crossed = STOPS.reduce((acc, stop, idx) => (progressValue >= stop.position ? idx : acc), 0);
          setReachedStop((prev) => (prev === crossed ? prev : crossed));
        },
      });

      CREATURES.forEach((creature, i) => {
        const selector = `.${creature.cls}`;
        const dir = i % 2 === 0 ? 1 : -1;
        const offset = dir * (64 + i * 14);

        gsap.to(selector, {
          x: offset,
          duration: creature.speed,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });

        gsap.to(selector, {
          y: `-=${creature.drift}`,
          duration: creature.speed * 0.45,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });

        gsap.to(`${selector} .creature-inner`, {
          rotation: 2.2 * dir,
          transformOrigin: '50% 50%',
          duration: 3.6 + i * 0.2,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });

      const handlePointer = (event: PointerEvent) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        CREATURES.forEach((creature) => {
          gsap.to(`.${creature.cls} .creature-inner`, {
            x: nx * 32 * creature.depth,
            y: ny * 25 * creature.depth,
            duration: 0.65,
            ease: 'power2.out',
            overwrite: true,
          });
        });
      };

      window.addEventListener('pointermove', handlePointer);

      return () => {
        window.removeEventListener('pointermove', handlePointer);
      };
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const moveStop = (dir: -1 | 1) => {
    const next = Math.max(0, Math.min(STOPS.length - 1, activeStop + dir));
    const section = document.querySelector('.story-scroll') as HTMLElement | null;
    if (!section) return;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const distance = section.offsetHeight - window.innerHeight;
    const targetY = sectionTop + distance * STOPS[next].position;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const openStopPanel = (index: number) => {
    setOpenStopIndex(index);
  };

  const getOffset = (index: number) => {
    const side = index % 2 === 0 ? 1 : -1;
    const dx = side * (108 + (index % 3) * 8);
    const dy = side === 1 ? -8 + index * 1.2 : 8 - index * 1.2;
    const len = Math.sqrt(dx * dx + dy * dy);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    return { dx, dy, len, angle };
  };

  return (
    <div ref={rootRef} className="app">
      <section className="story-scroll">
        <div className="stage">
          <div className="stars" />

          <aside className="leaderboard">
            <h2>LEADERBOARD</h2>
            <p>Tap an EV manufacturer</p>
            <ul>
              {STOPS.map((stop, idx) => (
                <li key={stop.id} className={idx === activeStop ? 'active' : ''}>
                  <span className="rank">{stop.rank}</span>
                  <span>{stop.brand}</span>
                </li>
              ))}
            </ul>
          </aside>

          <svg className="flow" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="flowPremium" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff489" />
                <stop offset="45%" stopColor="#f5dc28" />
                <stop offset="100%" stopColor="#f2c800" />
              </linearGradient>
              <filter id="flowGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="1.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              ref={pathRef}
              className="flow-track"
              d="M84 8 C66 38,54 66,62 98 S90 162,60 194 S14 258,44 290 S92 354,56 386 S8 450,40 482 S90 546,42 596"
            />
            <path
              ref={progressGlowRef}
              className="flow-progress-glow"
              d="M84 8 C66 38,54 66,62 98 S90 162,60 194 S14 258,44 290 S92 354,56 386 S8 450,40 482 S90 546,42 596"
            />
            <path
              ref={progressRef}
              className="flow-progress"
              d="M84 8 C66 38,54 66,62 98 S90 162,60 194 S14 258,44 290 S92 354,56 386 S8 450,40 482 S90 546,42 596"
            />
          </svg>

          <div ref={dotRef} className="flow-progress-dot-ui" />

          <div className="creature-layer" aria-hidden="true">
            {CREATURES.map((creature) => (
              <div key={creature.id} className={`creature ${creature.cls}`}>
                <div className="creature-inner">
                  <svg viewBox="0 0 220 110" className={`creature-sprite creature-${creature.type}`}>
                    {creature.type === 'whale' && (
                      <>
                        <path className="creature-body" d="M16 58 C36 28,102 20,160 36 C178 41,198 52,210 54 C196 64,180 76,158 84 C102 104,36 92,16 58 Z" />
                        <path className="creature-detail" d="M164 46 C176 50,176 66,164 72" />
                      </>
                    )}
                    {creature.type === 'shark' && (
                      <>
                        <path className="creature-body" d="M14 62 C36 38,98 26,148 38 C166 42,189 53,206 57 C188 66,168 78,144 84 C98 95,38 90,14 62 Z" />
                        <path className="creature-detail" d="M90 36 L106 20 L120 38" />
                      </>
                    )}
                    {creature.type === 'dolphin' && (
                      <>
                        <path className="creature-body" d="M18 60 C42 34,98 22,150 38 C168 43,188 54,204 58 C188 66,170 78,146 84 C98 95,40 90,18 60 Z" />
                        <path className="creature-detail" d="M68 52 C78 46,90 46,100 51" />
                      </>
                    )}
                    {creature.type === 'angler' && (
                      <>
                        <path className="creature-body" d="M26 64 C36 45,72 36,106 42 C124 46,144 55,162 60 C144 70,124 80,102 84 C74 89,40 83,26 64 Z" />
                        <path className="creature-detail" d="M54 40 C46 26,50 18,66 14" />
                        <circle className="creature-lure" cx="66" cy="14" r="4" />
                      </>
                    )}
                    {creature.type === 'jelly' && (
                      <>
                        <path className="creature-body" d="M46 58 C52 34,74 24,102 24 C130 24,152 34,158 58 C138 70,122 78,102 78 C82 78,66 70,46 58 Z" />
                        <path className="creature-detail" d="M78 76 C76 86,72 92,66 98 M102 78 C102 88,102 94,102 101 M126 76 C130 86,134 92,140 98" />
                      </>
                    )}
                    {creature.type === 'squid' && (
                      <>
                        <path className="creature-body" d="M56 52 C66 34,82 24,102 24 C122 24,138 34,148 52 C134 66,122 76,102 80 C82 76,70 66,56 52 Z" />
                        <path className="creature-detail" d="M80 78 C74 88,70 96,66 104 M98 80 C96 90,96 98,96 106 M116 78 C122 88,126 96,130 104" />
                      </>
                    )}
                  </svg>
                </div>
              </div>
            ))}
          </div>

          <div className="checkpoint-layer">
            {points.map((point, idx) => (
              <React.Fragment key={`node-${idx}`}>
                <span
                  className="checkpoint-connector"
                  style={{
                    left: `${point.x}%`,
                    top: `${(point.y / 600) * 100}%`,
                    width: `${getOffset(idx).len}px`,
                    transform: `rotate(${getOffset(idx).angle}deg)`,
                  }}
                />

                <button
                  type="button"
                  className={idx === activeStop ? 'checkpoint-chip active' : 'checkpoint-chip'}
                  data-reached={idx <= reachedStop ? 'true' : 'false'}
                  style={{
                    left: `${point.x}%`,
                    top: `${(point.y / 600) * 100}%`,
                    transform: `translate(calc(-50% + ${getOffset(idx).dx}px), calc(-50% + ${getOffset(idx).dy}px))`,
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    openStopPanel(idx);
                  }}
                  aria-label={`Go to ${STOPS[idx].brand}`}
                >
                  <span className="checkpoint-ring" />
                  <span className="checkpoint-disc">{STOPS[idx].logo}</span>
                  <span className="checkpoint-rank">{STOPS[idx].rank}</span>
                </button>
              </React.Fragment>
            ))}
          </div>

          {openStopIndex !== null && (
            <div className="stop-panel-backdrop" onClick={() => setOpenStopIndex(null)}>
              <aside
                className="stop-panel"
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-label={`${STOPS[openStopIndex].brand} details`}
              >
                <button
                  type="button"
                  className="stop-panel-close"
                  onClick={() => setOpenStopIndex(null)}
                  aria-label="Close details panel"
                >
                  ×
                </button>
                <span className="stop-panel-rank">Rank {STOPS[openStopIndex].rank}</span>
                <div className="stop-panel-logo">{STOPS[openStopIndex].logo}</div>
                <h3>{STOPS[openStopIndex].brand}</h3>
                <p>{STOPS[openStopIndex].summary}</p>
              </aside>
            </div>
          )}

          <div className="controls">
            <button type="button" onClick={() => moveStop(-1)}>
              ↑
            </button>
            <button type="button" onClick={() => moveStop(1)}>
              ↓
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

