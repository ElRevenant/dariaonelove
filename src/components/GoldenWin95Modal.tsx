import React, { useState } from 'react';
import { EASTER_SEAL_SRC } from '../data/mapData';

export interface Win95PopupData {
  id: string;
  title: string;
  heading: string;
  body: string;
  badge?: string;
  isSecretSeal?: boolean;
  offsetX: number;
  offsetY: number;
  tilt: number;
}

interface GoldenWin95ModalProps {
  popup: Win95PopupData;
  sealSrc: string;
  onClose: (id: string) => void;
  onSealChange?: (nextUrl: string) => void;
}

/**
 * Authentic beveled Golden Windows 95 popup dialog.
 * Sadistic rule: EVERY close button requires TWO clicks to dismiss!
 */
export const GoldenWin95Modal: React.FC<GoldenWin95ModalProps> = ({
  popup,
  sealSrc,
  onClose,
  onSealChange,
}) => {
  const [clicks, setClicks] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [sealFailed, setSealFailed] = useState(false);

  const attemptClose = () => {
    if (clicks === 0) {
      setClicks(1);
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }
    onClose(popup.id);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onSealChange) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onSealChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed z-[120] w-[min(86vw,350px)] pointer-events-auto animate-baroque-fade"
      style={{
        left: `clamp(10px, calc(50% + ${popup.offsetX}px - min(43vw, 175px)), calc(100vw - min(86vw, 350px) - 10px))`,
        top: `clamp(64px, calc(24% + ${popup.offsetY}px), calc(100vh - 330px))`,
        transform: `rotate(${popup.tilt}deg)`,
      }}
    >
      <div className={`win95-gold p-1 legend-sway ${shaking ? 'animate-shake-hard' : ''}`}>
        {/* Beveled Golden Win95 Title Bar */}
        <div className="win95-title px-2.5 py-1.5 flex items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-2 min-w-0">
            <span className="blink-hard text-[#00ff00] text-xs font-mono">✦</span>
            <span className="font-chaos-impact text-[12px] tracking-[0.12em] text-[#fff2cc] truncate uppercase">
              {popup.title}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <span className="win95-btn w-4 h-4 text-[10px] font-bold flex items-center justify-center leading-none">
              _
            </span>
            <button
              type="button"
              onClick={attemptClose}
              aria-label="Закрыть окно"
              className="win95-btn w-5 h-4 text-[11px] font-bold flex items-center justify-center leading-none"
            >
              ×
            </button>
          </div>
        </div>

        {/* Dialog Body */}
        <div className="p-4 text-center space-y-3">
          {popup.badge && (
            <p className="font-mono text-[9px] tracking-[0.26em] text-[#00ff00] uppercase blink-hard">
              {popup.badge}
            </p>
          )}

          <h3 className="font-chaos-comic text-base font-bold text-[#f0d797] chaos-shadow-soft leading-snug">
            {popup.heading}
          </h3>

          {popup.isSecretSeal && (
            <div className="relative mx-auto w-52 h-52 rounded-[44%/42%] overflow-hidden border-2 border-[#c5a059] shadow-[inset_0_0_32px_rgba(0,0,0,0.92),0_0_18px_rgba(255,0,255,0.4)] bg-[#080709]">
              {!sealFailed ? (
                <img
                  src={sealSrc}
                  alt="Секретная чёрно-белая гравюра архива"
                  onError={() => setSealFailed(true)}
                  className="w-full h-full object-cover easter-watermark opacity-92"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#c5a059] p-4">
                  <span className="font-gothic text-4xl">RR</span>
                  <span className="font-mono text-[9px] mt-1 text-[#8b8a90]">{EASTER_SEAL_SRC}</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 plate-grain opacity-65" />
            </div>
          )}

          <p className="font-serif italic text-sm text-[#e3d9c5] leading-snug">
            {popup.body}
          </p>

          <div className="pt-1 flex items-center justify-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={attemptClose}
              className="win95-btn px-4 py-1.5 font-chaos-impact text-[11px] tracking-[0.12em] uppercase"
            >
              {clicks === 0 ? 'ЗАКРЫТЬ (1/2)' : 'ДА, ЗАКРЫТЬ (2/2)'}
            </button>

            {popup.isSecretSeal && onSealChange && (
              <label className="win95-btn px-3 py-1.5 font-mono text-[10px] uppercase">
                Заменить фото
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {clicks === 1 && (
            <p className="font-chaos-comic text-[11px] text-[#ff00ff] blink-hard">
              ⚠ Не так просто! Нажмите второй раз!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
