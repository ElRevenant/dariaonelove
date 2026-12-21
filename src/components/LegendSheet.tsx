import React, { useRef, useState } from 'react';
import { LEGEND_ENTRIES, ORIGINAL_LEGEND_SRC } from '../data/mapData';
import { BaroqueCorners, OrnamentalDivider } from './BaroqueChrome';
import { SwatchIcon } from './SwatchIcon';

interface LegendSheetProps {
  easterSealSrc: string;
  onOpenArchive: () => void;
}

export const LegendSheet: React.FC<LegendSheetProps> = ({
  easterSealSrc,
  onOpenArchive,
}) => {
  const [imageError, setImageError] = useState(false);
  const [sealError, setSealError] = useState(false);
  const [holding, setHolding] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  const startHold = () => {
    firedRef.current = false;
    setHolding(true);
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      firedRef.current = true;
      setHolding(false);
      onOpenArchive();
    }, 1500);
  };

  const cancelHold = () => {
    setHolding(false);
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  return (
    <div className="cartouche w-full max-w-[720px] mx-auto p-3 sm:p-4">
      <BaroqueCorners size={22} />

      <div className="flex items-center justify-between px-1 pb-2 text-[9px] font-mono tracking-[0.26em] text-[#c5a059]/65 uppercase">
        <span>RR Archive · Fol. V</span>
        <span>Условные обозначения</span>
        <span>00/9M</span>
      </div>

      {/* Original tasks & heading photo framed as a darkened engraved archival plate */}
      <div className="relative overflow-hidden border border-[#c5a059]/25 bg-[#09090b]">
        {!imageError ? (
          <img
            src={ORIGINAL_LEGEND_SRC}
            alt="Фото страницы с заданиями 1–6 и заголовком Условные обозначения"
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImageError(true)}
            className="w-full block grayscale-[78%] contrast-[118%] brightness-[0.82] sepia-[12%]"
          />
        ) : (
          <div className="h-64 flex items-center justify-center bg-[#0d0c0f] text-[#8b8a90] text-sm font-serif italic">
            Не удалось загрузить фото с заданиями
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 plate-grain opacity-35" />
      </div>

      {/* Gilded Baroque Legend Cartouche directly beneath 'Условные обозначения' */}
      <div className="relative mt-3 p-5 sm:p-7 border border-[#c5a059]/30 bg-gradient-to-b from-[#0f0e11] to-[#080709] overflow-hidden">
        {/* Stealth embossed judicial seal watermark — 1.5s long-press on mobile, click on desktop */}
        <button
          type="button"
          onClick={() => {
            if (firedRef.current) {
              firedRef.current = false;
              return;
            }
            if (window.matchMedia('(pointer: coarse)').matches) return;
            onOpenArchive();
          }}
          onTouchStart={startHold}
          onTouchEnd={cancelHold}
          onTouchCancel={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
          title="Архивная печать (удерживай 1.5 сек)"
          aria-label="Открыть архивную печать"
          className={`group absolute bottom-3 right-3 w-16 h-16 rounded-full overflow-hidden border transition-all duration-300 ${
            holding
              ? 'border-[#00ff00] opacity-95 scale-110 shadow-[0_0_18px_#00ff00]'
              : 'border-[#c5a059]/25 opacity-[0.18] hover:opacity-65'
          }`}
        >
          {!sealError ? (
            <img
              src={easterSealSrc}
              alt=""
              aria-hidden="true"
              onError={() => setSealError(true)}
              className="w-full h-full object-cover easter-watermark opacity-75"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#141013]">
              <span className="font-gothic text-lg text-[#c5a059]">RR</span>
            </div>
          )}
        </button>

        <div className="text-center mb-4">
          <p className="font-mono text-[9px] tracking-[0.3em] text-[#c5a059]/70 uppercase">
            Viperr Cartography · Legend Plate
          </p>
          <h2 className="font-display text-lg tracking-[0.16em] gold-text uppercase mt-1">
            Условные обозначения
          </h2>
          <OrnamentalDivider className="mt-3" />
        </div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 pr-4">
          {LEGEND_ENTRIES.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3">
              <SwatchIcon kind={entry.kind} width={36} height={19} handDrawn />
              <span className="font-serif text-[15.5px] leading-tight text-[#ded9ce]">
                {entry.label}
              </span>
            </div>
          ))}
        </div>

        <div className="relative mt-6 pt-3.5 border-t border-[#c5a059]/15 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] text-[#8b8a90] uppercase">
          <span>Масштаб 1:100 000 000</span>
          <span>KA-Edition · Архивный атлас</span>
        </div>
      </div>
    </div>
  );
};
