import React from 'react';
import type { TaskMeta } from '../data/mapData';

interface SwatchIconProps {
  kind: TaskMeta['swatches'][number]['kind'];
  width?: number;
  height?: number;
  handDrawn?: boolean;
}

/**
 * Engraved copperplate / baroque atlas swatch symbols shared by task deck & legend cartouche.
 */
export const SwatchIcon: React.FC<SwatchIconProps> = ({
  kind,
  width = 32,
  height = 17,
  handDrawn = false,
}) => {
  const uid = handDrawn ? 'hd' : 'ui';
  const frameStroke = 'rgba(197,160,89,0.55)';

  switch (kind) {
    case 'hatch-graphite':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <defs>
            <pattern id={`bsw-cross-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
              <line x1="0" y1="6" x2="6" y2="0" stroke="#d4d4d8" strokeWidth="0.9" strokeOpacity="0.82" />
              <line x1="0" y1="0" x2="6" y2="6" stroke="#8b8a90" strokeWidth="0.55" strokeOpacity="0.55" />
            </pattern>
          </defs>
          <rect x="1" y="1" width="30" height="15" fill={`url(#bsw-cross-${uid})`} stroke={frameStroke} strokeWidth="0.9" />
        </svg>
      );
    case 'dot-red':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <circle cx="8" cy="8.5" r="2.2" fill="#d4d4d8" fillOpacity="0.85" stroke="#0a0a0c" strokeWidth="0.6" />
          <circle cx="16.5" cy="8.5" r="3.5" fill="none" stroke="#c5a059" strokeWidth="0.7" />
          <circle cx="16.5" cy="8.5" r="2.3" fill="#8e1b29" />
          <circle cx="26" cy="8.5" r="4.9" fill="none" stroke="#c5a059" strokeWidth="0.8" />
          <circle cx="26" cy="8.5" r="3.4" fill="#751a28" />
        </svg>
      );
    case 'dot-black':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <circle cx="16" cy="8.5" r="4.2" fill="none" stroke="#d4d4d8" strokeWidth="0.7" strokeOpacity="0.75" />
          <circle cx="16" cy="8.5" r="2.6" fill="#d4d4d8" fillOpacity="0.9" />
        </svg>
      );
    case 'fill-green':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <defs>
            <pattern id={`bsw-verd-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
              <rect width="6" height="6" fill="#1b3a2b" fillOpacity="0.55" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#6aa583" strokeWidth="1" strokeOpacity="0.75" />
              <circle cx="3" cy="3" r="0.55" fill="#9ccdb0" fillOpacity="0.55" />
            </pattern>
          </defs>
          <rect x="1" y="1" width="30" height="15" fill={`url(#bsw-verd-${uid})`} stroke="rgba(106,165,131,0.65)" strokeWidth="0.9" />
        </svg>
      );
    case 'fill-blue':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <defs>
            <pattern id={`bsw-ind-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
              <rect width="6" height="6" fill="#1f2338" fillOpacity="0.55" />
              <line x1="0" y1="0" x2="0" y2="6" stroke="#8f98c7" strokeWidth="1" strokeOpacity="0.72" />
            </pattern>
          </defs>
          <rect x="1" y="1" width="30" height="15" fill={`url(#bsw-ind-${uid})`} stroke="rgba(143,152,199,0.62)" strokeWidth="0.9" />
        </svg>
      );
    case 'text-male':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <text x="16" y="12.5" textAnchor="middle" fill="#c5a059" fontSize="11.5" fontWeight="600" fontFamily="Cormorant Garamond, serif">
            ♂ М
          </text>
        </svg>
      );
    case 'text-female':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <text x="16" y="12.5" textAnchor="middle" fill="#b84a5b" fontSize="11.5" fontWeight="600" fontFamily="Cormorant Garamond, serif">
            ♀ Ж
          </text>
        </svg>
      );
    case 'dash-line':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <path d="M2 10.5 Q10 4, 16 8.5 T30 6.5" fill="none" stroke="#d4d4d8" strokeWidth="1.2" strokeDasharray="4 2.5 1.2 2.5" strokeLinecap="round" />
        </svg>
      );
    case 'hatch-orange':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <defs>
            <pattern id={`bsw-cop-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#c86b4a" strokeWidth="1.35" strokeOpacity="0.82" />
              <line x1="3" y1="0" x2="3" y2="6" stroke="#751a28" strokeWidth="0.65" strokeOpacity="0.5" />
            </pattern>
          </defs>
          <rect x="1" y="1" width="30" height="15" fill={`url(#bsw-cop-${uid})`} stroke="rgba(200,107,74,0.65)" strokeWidth="0.9" />
        </svg>
      );
    case 'hatch-amber':
      return (
        <svg width={width} height={height} viewBox="0 0 32 17" className="shrink-0" aria-hidden="true">
          <defs>
            <pattern id={`bsw-gld-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#c5a059" strokeWidth="1.2" strokeOpacity="0.85" />
              <circle cx="3" cy="2" r="0.65" fill="#e5c98b" fillOpacity="0.7" />
            </pattern>
          </defs>
          <rect x="1" y="1" width="30" height="15" fill={`url(#bsw-gld-${uid})`} stroke={frameStroke} strokeWidth="0.9" />
        </svg>
      );
  }
};
