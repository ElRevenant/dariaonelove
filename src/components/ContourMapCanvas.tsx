import React, { useEffect, useRef, useState } from 'react';
import {
  DENSITY_REGIONS,
  GENDER_LABELS,
  HIGH_GROWTH_COUNTRIES,
  LEGEND_ENTRIES,
  LOW_GROWTH_COUNTRIES,
  MAJOR_CITIES,
  MAP_HEIGHT,
  MAP_WIDTH,
  ORIGINAL_MAP_SRC,
  PEOPLES_REGIONS,
  SECRET_HOVER_ZONES,
  SECRET_MICRO_LABELS,
  URBAN_HIGH_COUNTRIES,
  URBAN_LOW_COUNTRIES,
  type Point,
  type TaskId,
} from '../data/mapData';
import { BaroqueCorners, CompassSigil } from './BaroqueChrome';
import { SwatchIcon } from './SwatchIcon';

export type MapRenderMode = 'engraving' | 'original';

interface ContourMapCanvasProps {
  visibleTasks: Record<TaskId, boolean>;
  focusedTask: TaskId | null;
  intensity: number;
  renderMode: MapRenderMode;
  compareMode: boolean;
  comparePos: number;
  onCompareChange: (val: number) => void;
  zoom: number;
  onZoomChange: (next: number) => void;
  resetSignal: number;
  showTooltips: boolean;
  easterSealSrc: string;
  onOpenArchive: () => void;
}

const pointsToAttr = (pts: Point[]) => pts.map(([x, y]) => `${x},${y}`).join(' ');

interface HoverInfo {
  id: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
}

export const ContourMapCanvas: React.FC<ContourMapCanvasProps> = ({
  visibleTasks,
  focusedTask,
  intensity,
  renderMode,
  compareMode,
  comparePos,
  onCompareChange,
  zoom,
  onZoomChange,
  resetSignal,
  showTooltips,
  easterSealSrc,
  onOpenArchive,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Smooth spring-damped pan/zoom + cursed tilt/color state
  const targetRef = useRef({ zoom: 1, x: 0, y: 0, tilt: 0 });
  const currentRef = useRef({ zoom: 1, x: 0, y: 0, tilt: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const tipTimerRef = useRef<number | null>(null);
  const antarcticaClicksRef = useRef(0);
  const antarcticaLastTapRef = useRef(0);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef(1);
  const sealHoldTimerRef = useRef<number | null>(null);
  const sealLongPressedRef = useRef(false);

  const [draggingSplit, setDraggingSplit] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);
  const [watermarkMissing, setWatermarkMissing] = useState(false);
  const [zoomFilter, setZoomFilter] = useState('none');
  const [sealMiniError, setSealMiniError] = useState(false);
  const [holdingSeal, setHoldingSeal] = useState(false);

  useEffect(() => {
    setWatermarkMissing(false);
    setSealMiniError(false);
  }, [easterSealSrc]);

  // Keep target zoom synced with external toolbar buttons + trigger random cursed tilt & color filter
  useEffect(() => {
    targetRef.current.zoom = zoom;
    const maxX = (zoom - 1) * 340;
    const maxY = (zoom - 1) * 260;
    targetRef.current.x = Math.max(-maxX, Math.min(maxX, targetRef.current.x));
    targetRef.current.y = Math.max(-maxY, Math.min(maxY, targetRef.current.y));

    if (zoom > 1.04) {
      targetRef.current.tilt = (Math.random() - 0.5) * 13;
      const hue = Math.round(Math.random() * 360);
      const contrast = (118 + Math.random() * 68).toFixed(0);
      const sat = (115 + Math.random() * 110).toFixed(0);
      setZoomFilter(`hue-rotate(${hue}deg) contrast(${contrast}%) saturate(${sat}%)`);
    } else {
      targetRef.current.tilt = 0;
      setZoomFilter('none');
    }
  }, [zoom]);

  // Smooth reset trigger
  useEffect(() => {
    targetRef.current = { zoom: 1, x: 0, y: 0, tilt: 0 };
    velocityRef.current = { x: 0, y: 0 };
    setZoomFilter('none');
  }, [resetSignal]);

  // Silky rAF easing + inertia loop
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const t = targetRef.current;
      const c = currentRef.current;
      const v = velocityRef.current;

      if (!isDraggingRef.current && (Math.abs(v.x) > 0.05 || Math.abs(v.y) > 0.05)) {
        const maxX = (t.zoom - 1) * 340;
        const maxY = (t.zoom - 1) * 260;
        t.x = Math.max(-maxX, Math.min(maxX, t.x + v.x));
        t.y = Math.max(-maxY, Math.min(maxY, t.y + v.y));
        v.x *= 0.88;
        v.y *= 0.88;
      }

      const ease = 0.14;
      c.zoom += (t.zoom - c.zoom) * ease;
      c.x += (t.x - c.x) * ease;
      c.y += (t.y - c.y) * ease;
      c.tilt += (t.tilt - c.tilt) * 0.12;

      if (stageRef.current) {
        stageRef.current.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0) scale(${c.zoom.toFixed(4)}) rotate(${c.tilt.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const taskOpacity = (id: TaskId) => {
    if (!visibleTasks[id]) return 0;
    if (focusedTask && focusedTask !== id) return intensity * 0.18;
    return intensity;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingSplit) return;
    if (targetRef.current.zoom <= 1.01) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    velocityRef.current = { x: 0, y: 0 };
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingSplit && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      onCompareChange(pct);
      return;
    }
    if (isDraggingRef.current) {
      const now = performance.now();
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      const dt = Math.max(8, now - lastPointerRef.current.time);

      const maxX = (targetRef.current.zoom - 1) * 340;
      const maxY = (targetRef.current.zoom - 1) * 260;
      targetRef.current.x = Math.max(-maxX, Math.min(maxX, targetRef.current.x + dx));
      targetRef.current.y = Math.max(-maxY, Math.min(maxY, targetRef.current.y + dy));

      velocityRef.current = {
        x: Math.max(-28, Math.min(28, (dx / dt) * 16)),
        y: Math.max(-28, Math.min(28, (dy / dt) * 16)),
      };
      lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setDraggingSplit(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey && targetRef.current.zoom <= 1.01) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.22 : -0.22;
    const next = Math.max(1, Math.min(3.6, Number((targetRef.current.zoom + delta).toFixed(2))));
    if (next !== targetRef.current.zoom) {
      onZoomChange(next);
      targetRef.current.zoom = next;
      if (next <= 1.01) {
        targetRef.current.x = 0;
        targetRef.current.y = 0;
      }
    }
  };

  const setTip = (e: React.MouseEvent, id: string, title: string, subtitle: string) => {
    setHoveredId(id);
    if (!showTooltips || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (tipTimerRef.current) window.clearTimeout(tipTimerRef.current);
    // Sadistic delayed tooltip (580ms) placed right over the hovered spot
    tipTimerRef.current = window.setTimeout(() => {
      setHoverInfo({ id, title, subtitle, x, y });
    }, 580);
  };

  const clearTip = () => {
    if (tipTimerRef.current) window.clearTimeout(tipTimerRef.current);
    setHoveredId(null);
    setHoverInfo(null);
  };

  const triggerCursedZoomShift = () => {
    targetRef.current.tilt = (Math.random() - 0.5) * 14;
    const hue = Math.round(Math.random() * 360);
    const contrast = (118 + Math.random() * 72).toFixed(0);
    const sat = (115 + Math.random() * 115).toFixed(0);
    setZoomFilter(`hue-rotate(${hue}deg) contrast(${contrast}%) saturate(${sat}%)`);
  };

  const getTouchDist = (t1: React.Touch, t2: React.Touch) =>
    Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      isDraggingRef.current = false;
      pinchStartDistRef.current = getTouchDist(e.touches[0], e.touches[1]);
      pinchStartZoomRef.current = targetRef.current.zoom;
      triggerCursedZoomShift();
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      const ratio = dist / pinchStartDistRef.current;
      const nextZoom = Math.max(1, Math.min(3.6, Number((pinchStartZoomRef.current * ratio).toFixed(2))));
      targetRef.current.zoom = nextZoom;
      onZoomChange(nextZoom);
      if (nextZoom <= 1.02) {
        targetRef.current.x = 0;
        targetRef.current.y = 0;
        targetRef.current.tilt = 0;
        setZoomFilter('none');
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStartDistRef.current = null;
    }
  };

  const startSealHold = () => {
    sealLongPressedRef.current = false;
    setHoldingSeal(true);
    if (sealHoldTimerRef.current) window.clearTimeout(sealHoldTimerRef.current);
    sealHoldTimerRef.current = window.setTimeout(() => {
      sealLongPressedRef.current = true;
      setHoldingSeal(false);
      onOpenArchive();
    }, 1500);
  };

  const cancelSealHold = () => {
    setHoldingSeal(false);
    if (sealHoldTimerRef.current) {
      window.clearTimeout(sealHoldTimerRef.current);
      sealHoldTimerRef.current = null;
    }
  };

  const handleAntarcticaClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const now = performance.now();
    // Require fast triple-tap/click within 950ms between taps
    if (now - antarcticaLastTapRef.current > 950) {
      antarcticaClicksRef.current = 1;
    } else {
      antarcticaClicksRef.current += 1;
    }
    antarcticaLastTapRef.current = now;
    if (antarcticaClicksRef.current >= 3) {
      antarcticaClicksRef.current = 0;
      onOpenArchive();
    }
  };

  const isEngraving = renderMode === 'engraving';

  const clipStyle = compareMode
    ? { clipPath: `inset(0 ${100 - comparePos}% 0 0)` }
    : undefined;

  return (
    <div className="cartouche p-2 sm:p-2.5">
      <BaroqueCorners size={20} />

      {/* Subtle archival micro-indices + fake coordinates tucked along the frame edge */}
      <div className="flex items-center justify-between px-2 pb-1.5 text-[9px] font-mono tracking-[0.22em] text-[#c5a059]/80 uppercase select-none">
        <span className="font-chaos-comic text-[#ff00ff] blink-hard">00°9'M · Viperr Cartography</span>
        <span className="hidden sm:inline text-[#e5c98b] chaos-shadow-soft">Tabula Mundi · 2007°RR</span>
        <span className="font-chaos-impact text-[#00ff00]">90°9M · KA-Edition</span>
      </div>

      {/* Main viewport stage */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden border-2 border-[#c5a059]/55 bg-[#09090b] select-none touch-none"
        style={{
          aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}`,
          filter: zoomFilter,
          transition: 'filter 420ms ease',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseLeave={clearTip}
        onWheel={handleWheel}
      >
        {/* Stealth Easter-Egg Watermark deeply dissolved under the plate (opacity ~0.04, 100% desaturated) */}
        {!watermarkMissing && (
          <img
            src={easterSealSrc}
            alt=""
            aria-hidden="true"
            onError={() => setWatermarkMissing(true)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover easter-watermark"
            style={{
              opacity: isEngraving ? 0.048 : 0.032,
              mixBlendMode: 'luminosity',
            }}
          />
        )}

        {/* Fake corner coordinates right inside the inner map plate */}
        <div className="pointer-events-none absolute top-2 left-2.5 z-20 font-mono text-[9px] tracking-[0.18em] text-[#c5a059]/55">
          00°9'M N
        </div>
        <div className="pointer-events-none absolute top-2 right-2.5 z-20 font-mono text-[9px] tracking-[0.18em] text-[#c5a059]/55">
          2007°RR E
        </div>
        <div className="pointer-events-none absolute bottom-2 left-2.5 z-20 font-mono text-[9px] tracking-[0.18em] text-[#c5a059]/50">
          40°KA S
        </div>

        <div
          ref={stageRef}
          className="relative w-full h-full origin-center will-change-transform"
        >
          {/* Base photograph — monochrome dark engraving plate OR untouched original photo */}
          {!imageError ? (
            <img
              src={ORIGINAL_MAP_SRC}
              alt="Школьная контурная карта мира"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover block pointer-events-none transition-[filter] duration-500 ease-out ${
                isEngraving ? 'engraving-photo opacity-90' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#0d0c0f] text-[#8b8a90] text-sm font-serif italic">
              Не удалось загрузить исходное изображение карты мира
            </div>
          )}

          {/* Copperplate Engraving & Cross-Hatching SVG Overlay */}
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="absolute inset-0 w-full h-full transition-opacity duration-300"
            style={{
              mixBlendMode: isEngraving ? 'normal' : 'multiply',
              ...clipStyle,
            }}
          >
            <defs>
              {/* Subtle organic engraving wobble so lines look hand-incised into copper/paper */}
              <filter id="engrave-wobble" x="-4%" y="-4%" width="108%" height="108%">
                <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="2" result="noise" seed="11" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.1" xChannelSelector="R" yChannelSelector="G" />
              </filter>

              <filter id="pen-wobble" x="-4%" y="-4%" width="108%" height="108%">
                <feTurbulence type="fractalNoise" baseFrequency="0.095" numOctaves="2" result="noise" seed="21" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.65" xChannelSelector="R" yChannelSelector="G" />
              </filter>

              {/* Soft antique glow for hovered region / city pins */}
              <filter id="gold-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* TASK 1: Dense cross-hatching engraving (high population density) */}
              <pattern id="eng-cross-dark" width="6" height="6" patternUnits="userSpaceOnUse">
                <line x1="0" y1="6" x2="6" y2="0" stroke={isEngraving ? '#f0ece1' : '#25282e'} strokeWidth="0.78" strokeOpacity={isEngraving ? 0.56 : 0.62} />
                <line x1="0" y1="0" x2="6" y2="6" stroke={isEngraving ? '#c5a059' : '#3a3f47'} strokeWidth="0.45" strokeOpacity={isEngraving ? 0.36 : 0.35} />
                <circle cx="3" cy="3" r="0.38" fill={isEngraving ? '#e6dec8' : '#1e2126'} fillOpacity="0.4" />
              </pattern>

              {/* TASK 3a: High growth rate — engraved verdigris/emerald-sage diagonal + stipple */}
              <pattern id="eng-high-growth" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(26)">
                <rect width="7" height="7" fill={isEngraving ? '#173828' : '#438c52'} fillOpacity={isEngraving ? 0.36 : 0.32} />
                <line x1="0" y1="0" x2="0" y2="7" stroke={isEngraving ? '#78b891' : '#2a6e38'} strokeWidth="0.95" strokeOpacity={isEngraving ? 0.58 : 0.45} />
                <circle cx="3.5" cy="2" r="0.55" fill={isEngraving ? '#a8d6b8' : '#2e7d3c'} fillOpacity={isEngraving ? 0.46 : 0.32} />
                <circle cx="3.5" cy="5.5" r="0.4" fill={isEngraving ? '#78b891' : '#245e2e'} fillOpacity="0.35" />
              </pattern>

              {/* TASK 3b: Low growth / decline — engraved steel-indigo reverse hatch */}
              <pattern id="eng-low-growth" width="7.5" height="7.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
                <rect width="7.5" height="7.5" fill={isEngraving ? '#1d2136' : '#6876bf'} fillOpacity={isEngraving ? 0.38 : 0.3} />
                <line x1="0" y1="0" x2="0" y2="7.5" stroke={isEngraving ? '#9aa3d4' : '#3d498c'} strokeWidth="0.9" strokeOpacity={isEngraving ? 0.52 : 0.44} />
                <line x1="3.75" y1="0" x2="3.75" y2="7.5" stroke={isEngraving ? '#757eb0' : '#5362ad'} strokeWidth="0.4" strokeOpacity="0.32" />
              </pattern>

              {/* TASK 6a: High urbanization — antique copper / burgundy-ochre diagonal engraving */}
              <pattern id="eng-urban-high" width="6.5" height="6.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
                <line x1="0" y1="0" x2="0" y2="6.5" stroke={isEngraving ? '#c96f4a' : '#c94c2c'} strokeWidth="1.45" strokeOpacity={isEngraving ? 0.52 : 0.42} />
                <line x1="3.2" y1="0" x2="3.2" y2="6.5" stroke={isEngraving ? '#6e1c28' : '#b84225'} strokeWidth="0.65" strokeOpacity={isEngraving ? 0.42 : 0.25} />
              </pattern>

              {/* TASK 6b: Low urbanization — tarnished gold ochre stipple + oblique hatch */}
              <pattern id="eng-urban-low" width="6.5" height="6.5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
                <line x1="0" y1="0" x2="0" y2="6.5" stroke={isEngraving ? '#c5a059' : '#ad7816'} strokeWidth="1.35" strokeOpacity={isEngraving ? 0.62 : 0.46} />
                <circle cx="3.2" cy="2.2" r="0.62" fill={isEngraving ? '#e8ca8a' : '#8d5f0e'} fillOpacity="0.55" />
                <circle cx="3.2" cy="5.2" r="0.45" fill={isEngraving ? '#c5a059' : '#7a520b'} fillOpacity="0.4" />
              </pattern>
            </defs>

            {/* ===== TASK 3: Growth rate engraved fills ===== */}
            <g
              style={{ opacity: taskOpacity('task3'), transition: 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              filter="url(#engrave-wobble)"
            >
              {HIGH_GROWTH_COUNTRIES.map((c) => {
                const isHov = hoveredId === c.id;
                return (
                  <polygon
                    key={c.id}
                    points={pointsToAttr(c.points)}
                    fill="url(#eng-high-growth)"
                    stroke={isHov ? '#e5c98b' : isEngraving ? '#78b891' : '#2e7039'}
                    strokeWidth={isHov ? 1.6 : 0.8}
                    strokeOpacity={isHov ? 1 : 0.65}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
                    onMouseMove={(e) => setTip(e, c.id, c.label, 'Задание 3а · Высокие темпы роста')}
                    onClick={(e) => setTip(e, c.id, c.label, 'Задание 3а · Высокие темпы роста')}
                    onMouseLeave={clearTip}
                  />
                );
              })}
              {LOW_GROWTH_COUNTRIES.map((c) => {
                const isHov = hoveredId === c.id;
                return (
                  <polygon
                    key={c.id}
                    points={pointsToAttr(c.points)}
                    fill="url(#eng-low-growth)"
                    stroke={isHov ? '#e5c98b' : isEngraving ? '#9aa3d4' : '#435096'}
                    strokeWidth={isHov ? 1.5 : 0.72}
                    strokeOpacity={isHov ? 1 : 0.56}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
                    onMouseMove={(e) => setTip(e, c.id, c.label, 'Задание 3б · Низкие темпы роста / убыль')}
                    onClick={(e) => setTip(e, c.id, c.label, 'Задание 3б · Низкие темпы роста / убыль')}
                    onMouseLeave={clearTip}
                  />
                );
              })}
            </g>

            {/* ===== TASK 6: Urbanization copper & gold engraved hatching ===== */}
            <g
              style={{ opacity: taskOpacity('task6'), transition: 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              filter="url(#engrave-wobble)"
            >
              {URBAN_HIGH_COUNTRIES.map((c) => {
                const isHov = hoveredId === c.id;
                return (
                  <polygon
                    key={c.id}
                    points={pointsToAttr(c.points)}
                    fill="url(#eng-urban-high)"
                    stroke={isHov ? '#e5c98b' : isEngraving ? '#c96f4a' : '#b84425'}
                    strokeWidth={isHov ? 1.45 : 0.7}
                    strokeOpacity={isHov ? 1 : 0.52}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
                    onMouseMove={(e) => setTip(e, c.id, c.label, 'Задание 6а · Высокая доля горожан')}
                    onMouseLeave={clearTip}
                  />
                );
              })}
              {URBAN_LOW_COUNTRIES.map((c) => {
                const isHov = hoveredId === c.id;
                return (
                  <polygon
                    key={c.id}
                    points={pointsToAttr(c.points)}
                    fill="url(#eng-urban-low)"
                    stroke={isHov ? '#f3dfa7' : isEngraving ? '#c5a059' : '#8f6110'}
                    strokeWidth={isHov ? 1.5 : 0.75}
                    strokeOpacity={isHov ? 1 : 0.62}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
                    onMouseMove={(e) => setTip(e, c.id, c.label, 'Задание 6б · Низкая доля горожан (крупн. числ.)')}
                    onMouseLeave={clearTip}
                  />
                );
              })}
            </g>

            {/* ===== TASK 1: High population density cross-hatching engraving ===== */}
            <g
              style={{ opacity: taskOpacity('task1'), transition: 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              filter="url(#engrave-wobble)"
            >
              {DENSITY_REGIONS.map((r) => {
                const isHov = hoveredId === r.id;
                return (
                  <polygon
                    key={r.id}
                    points={pointsToAttr(r.points)}
                    fill="url(#eng-cross-dark)"
                    stroke={isHov ? '#e5c98b' : isEngraving ? '#d4d4d8' : '#2c3035'}
                    strokeWidth={isHov ? 1.45 : 0.65}
                    strokeOpacity={isHov ? 1 : 0.54}
                    strokeLinejoin="round"
                    style={{ transition: 'stroke 180ms ease, stroke-width 180ms ease' }}
                    onMouseMove={(e) => setTip(e, r.id, r.label, 'Задание 1 · Наибольшая плотность населения')}
                    onClick={(e) => setTip(e, r.id, r.label, 'Задание 1 · Наибольшая плотность населения')}
                    onMouseLeave={clearTip}
                  />
                );
              })}
            </g>

            {/* ===== TASK 5: Largest peoples antique double-dashed outlines & serif lettering ===== */}
            <g
              style={{ opacity: taskOpacity('task5'), transition: 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              filter="url(#pen-wobble)"
            >
              {PEOPLES_REGIONS.map((p) => {
                const isHov = hoveredId === p.id;
                return (
                  <g
                    key={p.id}
                    onMouseMove={(e) => setTip(e, p.id, p.name, 'Задание 5 · Крупнейший народ мира')}
                    onMouseLeave={clearTip}
                  >
                    <polygon
                      points={pointsToAttr(p.points)}
                      fill={isHov ? 'rgba(197,160,89,0.08)' : 'none'}
                      stroke={isHov ? '#e5c98b' : isEngraving ? '#e4dfd5' : '#1f2937'}
                      strokeWidth={isHov ? 1.5 : 1.05}
                      strokeDasharray="4.5 2.5 1.4 2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity={isHov ? 1 : 0.85}
                      style={{ transition: 'stroke 180ms ease, fill 180ms ease' }}
                    />
                    <text
                      x={p.labelX}
                      y={p.labelY}
                      textAnchor={p.anchor}
                      fill={isEngraving ? '#f1eadc' : '#1f2430'}
                      stroke={isEngraving ? '#050505' : 'none'}
                      strokeWidth={isEngraving ? 2.4 : 0}
                      paintOrder="stroke fill"
                      fontSize={(p.size ?? 12.5) * 0.92}
                      fontWeight="600"
                      fontStyle="italic"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      letterSpacing="0.03em"
                      transform={p.rotate ? `rotate(${p.rotate} ${p.labelX} ${p.labelY})` : undefined}
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* ===== TASK 4: Gender balance metallic gold / crimson script labels ===== */}
            <g
              style={{ opacity: taskOpacity('task4'), transition: 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              filter="url(#pen-wobble)"
            >
              {GENDER_LABELS.map((g) => {
                const ink =
                  g.group === 'male'
                    ? isEngraving
                      ? '#d9b870'
                      : '#163f91'
                    : isEngraving
                      ? '#d66d7e'
                      : '#8f1235';
                return (
                  <g
                    key={g.id}
                    onMouseMove={(e) =>
                      setTip(
                        e,
                        g.id,
                        g.fullName,
                        g.group === 'male'
                          ? 'Задание 4а · Преобладание мужчин'
                          : 'Задание 4б · Преобладание женщин'
                      )
                    }
                    onMouseLeave={clearTip}
                  >
                    {g.leader && (
                      <line
                        x1={g.targetX}
                        y1={g.targetY}
                        x2={g.labelX + (g.anchor === 'start' ? -2 : g.anchor === 'end' ? 2 : 0)}
                        y2={g.labelY - 2.5}
                        stroke={ink}
                        strokeWidth="0.65"
                        strokeOpacity="0.8"
                      />
                    )}
                    <circle cx={g.targetX} cy={g.targetY} r={1.3} fill={ink} />
                    <text
                      x={g.labelX}
                      y={g.labelY}
                      textAnchor={g.anchor}
                      fill={ink}
                      stroke={isEngraving ? '#050505' : 'none'}
                      strokeWidth={isEngraving ? 2.1 : 0}
                      paintOrder="stroke fill"
                      fontSize={g.text === 'Россия' ? 13 : 9.8}
                      fontWeight="600"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      transform={g.rotate ? `rotate(${g.rotate} ${g.labelX} ${g.labelY})` : undefined}
                    >
                      {g.text}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* ===== TASK 2: Largest urban agglomerations — ornate compass-ring pins ===== */}
            <g
              style={{ opacity: taskOpacity('task2'), transition: 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {MAJOR_CITIES.map((city) => {
                const isHov = hoveredId === city.id;
                const fill =
                  city.color === 'red'
                    ? isEngraving
                      ? '#9e2130'
                      : '#b42318'
                    : isEngraving
                      ? '#d4d4d8'
                      : '#181c22';
                const ring = isEngraving ? '#c5a059' : fill;
                return (
                  <g
                    key={city.id}
                    filter={isHov ? 'url(#gold-glow)' : undefined}
                    onMouseMove={(e) =>
                      setTip(e, city.id, city.name, `Задание 2 · Агломерация (${city.population})`)
                    }
                    onClick={(e) =>
                      setTip(e, city.id, city.name, `Задание 2 · Агломерация (${city.population})`)
                    }
                    onMouseLeave={clearTip}
                  >
                    {city.leader && (
                      <line
                        x1={city.x}
                        y1={city.y}
                        x2={city.labelX - 2}
                        y2={city.labelY - 2}
                        stroke={ring}
                        strokeWidth="0.7"
                        strokeOpacity="0.82"
                      />
                    )}
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r={city.r + (isHov ? 1.8 : 1.0)}
                      fill="none"
                      stroke={ring}
                      strokeWidth="0.85"
                      strokeOpacity={isHov ? 1 : 0.78}
                    />
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r={city.r * 0.78}
                      fill={fill}
                      fillOpacity="0.92"
                    />
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r={Math.max(0.9, city.r * 0.22)}
                      fill="#f5e6c4"
                      fillOpacity="0.85"
                    />
                    <text
                      x={city.labelX}
                      y={city.labelY}
                      textAnchor={city.anchor}
                      fill={isEngraving ? (city.color === 'red' ? '#f3d8d9' : '#e8e5df') : fill}
                      stroke={isEngraving ? '#050505' : 'none'}
                      strokeWidth={isEngraving ? 2.6 : 0}
                      paintOrder="stroke fill"
                      fontSize={city.r >= 5.2 ? 11.4 : 10.4}
                      fontWeight="700"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                    >
                      {city.name}
                    </text>
                  </g>
                );
              })}
            </g>
            {/* ===== HIDDEN MICRO-LABELS (fake ocean currents, desert/taiga pins) ===== */}
            <g className="select-none" opacity={isEngraving ? 0.42 : 0.28}>
              {SECRET_MICRO_LABELS.map((m) => (
                <g key={m.id}>
                  {m.hasPin && (
                    <g stroke={isEngraving ? '#c5a059' : '#2a2d34'} strokeWidth="0.6" opacity="0.75">
                      <line x1={m.x - 2.5} y1={m.y - 4.5} x2={m.x + 2.5} y2={m.y + 0.5} />
                      <line x1={m.x + 2.5} y1={m.y - 4.5} x2={m.x - 2.5} y2={m.y + 0.5} />
                    </g>
                  )}
                  <text
                    x={m.hasPin ? m.x + 5 : m.x}
                    y={m.y}
                    fill={isEngraving ? '#d9cfa8' : '#2e3238'}
                    fontSize={m.size ?? 7}
                    fontStyle="italic"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    letterSpacing="0.06em"
                    transform={m.rotate ? `rotate(${m.rotate} ${m.x} ${m.y})` : undefined}
                  >
                    {m.text}
                  </text>
                </g>
              ))}
            </g>

            {/* ===== SECRET HOVER ZONES (Bermuda, Greenland, Antarctica 3-click unlock) ===== */}
            <g>
              {SECRET_HOVER_ZONES.map((z) => (
                <polygon
                  key={z.id}
                  points={pointsToAttr(z.points)}
                  fill="rgba(0,0,0,0.001)"
                  stroke="transparent"
                  onMouseMove={(e) => setTip(e, z.id, z.title, z.quote)}
                  onMouseLeave={clearTip}
                  onClick={z.isAntarctica ? handleAntarcticaClick : undefined}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Fine antique paper grain + gothic vignette framing the entire artifact */}
        <div className="pointer-events-none absolute inset-0 plate-grain opacity-50" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isEngraving
              ? 'radial-gradient(ellipse 88% 82% at 50% 50%, transparent 52%, rgba(5,5,5,0.72) 100%)'
              : 'radial-gradient(ellipse 92% 88% at 50% 50%, transparent 72%, rgba(5,5,5,0.22) 100%)',
          }}
        />

        {/* Slowly swaying overlapping Legend cartouche — visible on both MOBILE and Desktop! */}
        <div className="block absolute bottom-2 right-2 sm:bottom-3 sm:right-3 z-20 w-[62%] max-w-[238px] cartouche-calm p-2 sm:p-2.5 legend-sway pointer-events-auto">
          <div className="flex items-center justify-between border-b border-[#c5a059]/30 pb-1 mb-1">
            <span className="font-chaos-comic text-[9px] sm:text-[10px] font-bold text-[#e5c98b] chaos-shadow-soft truncate">
              Условные обозначения
            </span>
            <span className="font-mono text-[7px] sm:text-[8px] text-[#00ff00] blink-hard ml-1">RR·9M</span>
          </div>
          <div className="space-y-0.5 sm:space-y-1 pr-9 sm:pr-10">
            {LEGEND_ENTRIES.slice(0, 5).map((entry) => (
              <div key={entry.id} className="flex items-center gap-1">
                <SwatchIcon kind={entry.kind} width={18} height={10} handDrawn />
                <span className="font-serif text-[9px] sm:text-[10px] text-[#ded9ce] truncate">
                  {entry.label}
                </span>
              </div>
            ))}
          </div>
          {/* Miniature black-and-white engraving "judicial seal" — long press 1.5s on mobile */}
          <button
            type="button"
            onClick={() => {
              if (sealLongPressedRef.current) {
                sealLongPressedRef.current = false;
                return;
              }
              if (window.matchMedia('(pointer: coarse)').matches) return;
              onOpenArchive();
            }}
            onTouchStart={startSealHold}
            onTouchEnd={cancelSealHold}
            onTouchCancel={cancelSealHold}
            onContextMenu={(e) => e.preventDefault()}
            title="Судебная печать (удерживай 1.5 сек)"
            aria-label="Открыть судебную печать архива"
            className={`absolute bottom-1.5 right-1.5 w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border bg-[#09080a] transition-all shadow-[0_0_8px_rgba(255,0,255,0.35)] ${
              holdingSeal
                ? 'border-[#00ff00] scale-115 opacity-100 shadow-[0_0_16px_#00ff00]'
                : 'border-[#c5a059]/65 opacity-45 hover:opacity-100'
            }`}
          >
            {!sealMiniError ? (
              <img
                src={easterSealSrc}
                alt=""
                aria-hidden="true"
                onError={() => setSealMiniError(true)}
                className="w-full h-full object-cover easter-watermark"
              />
            ) : (
              <span className="font-gothic text-xs text-[#c5a059]">RR</span>
            )}
          </button>
        </div>

        {/* Before / After comparison divider */}
        {compareMode && (
          <div
            className="absolute inset-y-0 z-30 flex items-center justify-center"
            style={{ left: `${comparePos}%`, transform: 'translateX(-50%)' }}
            onPointerDown={(e) => {
              e.stopPropagation();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setDraggingSplit(true);
            }}
          >
            <div className="w-[2px] h-full bg-[#c5a059] shadow-[0_0_12px_#ff00ff]" />
            <div className="absolute w-7 h-7 rotate-45 bg-[#0a0a0c] border border-[#c5a059] shadow-[0_0_14px_#00ff00] flex items-center justify-center">
              <span className="-rotate-45 text-[#c5a059] text-xs font-serif">↔</span>
            </div>
            <span className="absolute top-3 right-3 px-2 py-0.5 bg-[#050505]/90 border border-[#c5a059]/65 text-[#00ff00] font-chaos-impact text-[9px] tracking-[0.2em] uppercase whitespace-nowrap pointer-events-none">
              Атлас
            </span>
            <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#050505]/90 border border-[#ff00ff]/65 text-[#ff00ff] font-chaos-comic text-[9px] tracking-[0.14em] uppercase whitespace-nowrap pointer-events-none">
              Исходник
            </span>
          </div>
        )}

        {/* Sadistic delayed low-contrast tooltip sitting RIGHT OVER the hovered country */}
        {hoverInfo && showTooltips && (
          <div
            className="pointer-events-none absolute z-30 px-3 py-2 border-2 border-[#ff00ff] animate-baroque-fade shadow-[0_0_16px_rgba(255,0,0,0.65)]"
            style={{
              left: Math.max(8, Math.min(hoverInfo.x - 75, (containerRef.current?.clientWidth ?? 600) - 210)),
              top: Math.max(8, hoverInfo.y - 22),
              backgroundColor: 'rgba(62, 12, 20, 0.88)',
              transform: 'rotate(-2deg)',
            }}
          >
            <div className="font-chaos-comic text-[12px] font-bold text-[#9c2a3a] bg-[#4a0e17]/40 leading-tight chaos-shadow-soft">
              {hoverInfo.title}
            </div>
            <div className="font-chaos-impact text-[10px] text-[#7c7a26] tracking-[0.06em] leading-tight mt-0.5">
              {hoverInfo.subtitle}
            </div>
          </div>
        )}
      </div>

      {/* Bottom frame bar with stealth RR/9M compass rose easter-egg trigger */}
      <div className="flex items-center justify-between px-2 pt-2 select-none">
        <div className="flex items-center gap-2.5">
          <CompassSigil
            size={38}
            subtle
            showLetters
            title="RR / 9M Компас — Оттиск архива"
            onClick={onOpenArchive}
          />
          <span className="font-mono text-[9px] tracking-[0.22em] text-[#e5c98b]/75 uppercase">
            RR Archive · Fol. IV–V · <span className="font-chaos-comic text-[#ff00ff]">2007</span>
          </span>
        </div>

        <span className="font-mono text-[9px] tracking-[0.2em] text-[#00ff00]/80 uppercase blink-hard">
          {isEngraving ? 'Гравюра × VHS' : 'Оригинал × Multiply'}
        </span>
      </div>
    </div>
  );
};
