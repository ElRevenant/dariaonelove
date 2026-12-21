import React, { useRef, useState } from 'react';

interface BaroqueCornersProps {
  size?: number;
  color?: string;
  opacity?: number;
}

export const BaroqueCorners: React.FC<BaroqueCornersProps> = ({
  size = 18,
  color = '#c5a059',
  opacity = 0.85,
}) => {
  const cornerSvg = (className: string) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 ${className}`}
      style={{
        opacity,
        filter: 'drop-shadow(-1px 0 0 #ff00ff) drop-shadow(1px 0 0 #00ff00)',
      }}
    >
      <path d="M1 23V6L6 1H23" stroke={color} strokeWidth="1.4" />
      <path d="M4.5 18V8L8 4.5H18" stroke={color} strokeWidth="0.7" strokeOpacity="0.75" />
      <polygon points="6,1 8.4,3.4 6,5.8 3.6,3.4" fill={color} />
    </svg>
  );

  return (
    <>
      {cornerSvg('top-0 left-0')}
      {cornerSvg('top-0 right-0 scale-x-[-1]')}
      {cornerSvg('bottom-0 left-0 scale-y-[-1]')}
      {cornerSvg('bottom-0 right-0 scale-[-1]')}
    </>
  );
};

interface OrnamentalDividerProps {
  label?: string;
  className?: string;
}

export const OrnamentalDivider: React.FC<OrnamentalDividerProps> = ({ label, className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`} aria-hidden={!label}>
    <span className="h-px flex-1 bg-gradient-to-r from-[#ff00ff]/60 via-[#c5a059]/75 to-[#00ff00]/55" />
    {label ? (
      <span className="font-gothic text-sm tracking-[0.22em] text-[#e5c98b] chaos-shadow-soft whitespace-nowrap">
        {label}
      </span>
    ) : (
      <span className="w-1.5 h-1.5 rotate-45 border border-[#c5a059] bg-[#ff0000]/75" />
    )}
    <span className="h-px flex-1 bg-gradient-to-l from-[#ff00ff]/60 via-[#c5a059]/75 to-[#00ff00]/55" />
  </div>
);

interface CompassSigilProps {
  onClick?: () => void;
  title?: string;
  size?: number;
  subtle?: boolean;
  showLetters?: boolean;
}

/**
 * Unobtrusive gothic compass rose with hidden R · R · 9 · M cardinal letters.
 * Supports both desktop click and mobile 1.5s long-press to unlock the secret monochrome archive seal.
 */
export const CompassSigil: React.FC<CompassSigilProps> = ({
  onClick,
  title = 'RR Archive',
  size = 38,
  subtle = true,
  showLetters = true,
}) => {
  const timerRef = useRef<number | null>(null);
  const longPressFiredRef = useRef(false);
  const [holding, setHolding] = useState(false);

  const startHold = () => {
    longPressFiredRef.current = false;
    setHolding(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      longPressFiredRef.current = true;
      setHolding(false);
      onClick?.();
    }, 1500);
  };

  const cancelHold = () => {
    setHolding(false);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <button
      type="button"
      onClick={() => {
        if (longPressFiredRef.current) {
          longPressFiredRef.current = false;
          return;
        }
        // On touch-only phones, require the 1.5s long-press for the easter egg
        if (window.matchMedia('(pointer: coarse)').matches) return;
        onClick?.();
      }}
      onTouchStart={startHold}
      onTouchEnd={cancelHold}
      onTouchCancel={cancelHold}
      onContextMenu={(e) => e.preventDefault()}
      title={title}
      aria-label={title}
      className={`group relative inline-flex items-center justify-center rounded-full transition-all duration-300 select-none touch-manipulation focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c5a059] ${
        holding
          ? 'scale-110 opacity-100 drop-shadow-[0_0_14px_#ff00ff]'
          : subtle
            ? 'opacity-65 hover:opacity-100 hover:drop-shadow-[0_0_10px_rgba(255,0,255,0.7)]'
            : 'opacity-90 hover:opacity-100'
      }`}
    >
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle
          cx="24"
          cy="24"
          r="21"
          stroke={holding ? '#00ff00' : 'transparent'}
          strokeWidth="1.5"
          strokeDasharray="132"
          strokeDashoffset={holding ? 0 : 132}
          style={{ transition: holding ? 'stroke-dashoffset 1500ms linear' : 'none' }}
        />
        <circle cx="24" cy="24" r="19" stroke="#c5a059" strokeWidth="0.8" strokeOpacity="0.72" />
        <circle cx="24" cy="24" r="15" stroke="#d4d4d8" strokeWidth="0.5" strokeDasharray="1.8 2.2" strokeOpacity="0.55" />
        <path
          d="M24 6L26.3 21.7L42 24L26.3 26.3L24 42L21.7 26.3L6 24L21.7 21.7L24 6Z"
          stroke="#c5a059"
          strokeWidth="0.9"
          fill="rgba(74,14,23,0.55)"
          className="transition-colors duration-300 group-hover:fill-[#751a28]"
        />
        <circle cx="24" cy="24" r="2.3" fill={holding ? '#00ff00' : '#e5c98b'} />
        {showLetters && (
          <g fontFamily="Cinzel, serif" fontSize="5.6" fontWeight="700" fill="#e5c98b" fillOpacity="0.78" textAnchor="middle">
            <text x="24" y="4.8">R</text>
            <text x="24" y="47.2">R</text>
            <text x="45.2" y="26">9</text>
            <text x="2.8" y="26">M</text>
          </g>
        )}
      </svg>
    </button>
  );
};
