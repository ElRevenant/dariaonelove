import React, { useEffect, useRef, useState } from 'react';

interface Spark {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  dx: number;
  dy: number;
  kind: 'spark' | 'cross' | 'glitch';
  rot: number;
}

const SPARK_COLORS = ['#c5a059', '#ff0000', '#00ff00', '#ff00ff', '#f5e6c4'];

/**
 * Desktop: massive rotating Gothic Cross cursor with fading spark trail.
 * Mobile/Touch: trails rotating Gothic Crosses, gold/red sparks, and glitch shards behind every tap or swipe.
 */
export const GothicCursorAndSparks: React.FC = () => {
  const crossRef = useRef<HTMLDivElement>(null);
  const sparkIdRef = useRef(0);
  const lastSparkRef = useRef(0);
  const lastTouchCrossRef = useRef(0);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [particles, setParticles] = useState<Spark[]>([]);

  const spawnParticle = (x: number, y: number, kind: Spark['kind'], lifeMs = 460) => {
    const id = ++sparkIdRef.current;
    const color =
      kind === 'cross'
        ? '#e5c98b'
        : kind === 'glitch'
          ? id % 2 === 0
            ? '#ff00ff'
            : '#00ff00'
          : SPARK_COLORS[id % SPARK_COLORS.length];

    const next: Spark = {
      id,
      x,
      y,
      color,
      size: kind === 'cross' ? 42 + (id % 3) * 10 : kind === 'glitch' ? 28 + (id % 4) * 12 : 4 + (id % 5) * 1.6,
      dx: (Math.random() - 0.5) * (kind === 'cross' ? 18 : 42),
      dy: (Math.random() - 0.5) * (kind === 'cross' ? 18 : 42) - 6,
      kind,
      rot: Math.round(Math.random() * 360),
    };

    setParticles((prev) => [...prev.slice(-24), next]);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((s) => s.id !== id));
    }, lifeMs);
  };

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;

    const handlePointerMove = (e: PointerEvent) => {
      if (isFine && e.pointerType === 'mouse') {
        setCursorVisible(true);
        if (crossRef.current) {
          crossRef.current.style.left = `${e.clientX}px`;
          crossRef.current.style.top = `${e.clientY}px`;
        }
      }

      const now = performance.now();
      if (now - lastSparkRef.current > 26) {
        lastSparkRef.current = now;
        spawnParticle(e.clientX, e.clientY, 'spark', 420);
      }
    };

    const handleTouchBurst = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const now = performance.now();

      spawnParticle(touch.clientX, touch.clientY, 'spark', 480);
      if (now - lastSparkRef.current > 40) {
        lastSparkRef.current = now;
        spawnParticle(touch.clientX, touch.clientY, 'glitch', 260);
      }
      if (now - lastTouchCrossRef.current > 95) {
        lastTouchCrossRef.current = now;
        spawnParticle(touch.clientX, touch.clientY, 'cross', 560);
      }
    };

    const handleLeave = () => setCursorVisible(false);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchBurst, { passive: true });
    window.addEventListener('touchmove', handleTouchBurst, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchBurst);
      window.removeEventListener('touchmove', handleTouchBurst);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[999] overflow-hidden" aria-hidden="true">
      {particles.map((s) => {
        if (s.kind === 'cross') {
          return (
            <div
              key={s.id}
              className="fixed gothic-cross-spin"
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                opacity: 0.72,
                filter: 'drop-shadow(-2px 0 2px #ff00ff) drop-shadow(2px 0 2px #ff0000)',
              }}
            >
              <svg viewBox="0 0 64 64" width={s.size} height={s.size} fill="none">
                <rect x="29" y="6" width="6" height="52" fill="#c5a059" stroke="#ff0000" strokeWidth="1" />
                <rect x="6" y="29" width="52" height="6" fill="#c5a059" stroke="#ff0000" strokeWidth="1" />
                <circle cx="32" cy="32" r="5" fill="#4a0e17" stroke="#f5e6c4" strokeWidth="1.2" />
              </svg>
            </div>
          );
        }

        if (s.kind === 'glitch') {
          return (
            <span
              key={s.id}
              className="fixed block"
              style={{
                left: s.x - s.size / 2,
                top: s.y,
                width: s.size,
                height: 3,
                backgroundColor: s.color,
                opacity: 0.7,
                boxShadow: `2px 0 0 #ff0000, -2px 0 0 #c5a059`,
                transform: `translate(${s.dx}px, ${s.dy}px)`,
              }}
            />
          );
        }

        return (
          <span
            key={s.id}
            className="fixed block rounded-full transition-all duration-[420ms] ease-out"
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
              boxShadow: `0 0 8px ${s.color}`,
              transform: `translate(${s.dx}px, ${s.dy}px) rotate(${s.rot}deg)`,
              opacity: 0.9,
            }}
          />
        );
      })}

      {/* Desktop persistent rotating Gothic Cross cursor */}
      {cursorVisible && (
        <div
          ref={crossRef}
          className="fixed gothic-cross-spin hidden [@media(pointer:fine)]:block"
          style={{
            left: -100,
            top: -100,
            width: 64,
            height: 64,
            filter:
              'drop-shadow(-2px 0 2px #ff00ff) drop-shadow(2px 0 2px #00ff00) drop-shadow(0 0 8px #c5a059)',
          }}
        >
          <svg viewBox="0 0 64 64" width="64" height="64" fill="none">
            <path
              d="M32 4 L35 20 L32 25 L29 20 Z M32 60 L29 44 L32 39 L35 44 Z M4 32 L20 29 L25 32 L20 35 Z M60 32 L44 35 L39 32 L44 29 Z"
              fill="#e5c98b"
              stroke="#050505"
              strokeWidth="1.2"
            />
            <rect x="29.5" y="9" width="5" height="46" fill="#c5a059" stroke="#ff0000" strokeWidth="0.9" />
            <rect x="9" y="29.5" width="46" height="5" fill="#c5a059" stroke="#ff0000" strokeWidth="0.9" />
            <circle cx="32" cy="32" r="5" fill="#4a0e17" stroke="#f5e6c4" strokeWidth="1.4" />
            <circle cx="32" cy="32" r="1.8" fill="#00ff00" />
          </svg>
        </div>
      )}
    </div>
  );
};
