import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BaroqueCorners, CompassSigil, OrnamentalDivider } from './components/BaroqueChrome';
import { ContourMapCanvas, type MapRenderMode } from './components/ContourMapCanvas';
import { GoldenWin95Modal, type Win95PopupData } from './components/GoldenWin95Modal';
import { GothicCursorAndSparks } from './components/GothicCursorAndSparks';
import { LegendSheet } from './components/LegendSheet';
import { SwatchIcon } from './components/SwatchIcon';
import { EASTER_SEAL_SRC, TASKS, type TaskId } from './data/mapData';
import { exportAnnotatedMapPng, exportLegendPng } from './utils/exportMap';

type ActiveView = 'map' | 'legend';

const SEAL_STORAGE_KEY = 'rr_archive_custom_seal_v1';

const ALL_VISIBLE: Record<TaskId, boolean> = {
  task1: true,
  task2: true,
  task3: true,
  task4: true,
  task5: true,
  task6: true,
};

const NONE_VISIBLE: Record<TaskId, boolean> = {
  task1: false,
  task2: false,
  task3: false,
  task4: false,
  task5: false,
  task6: false,
};

const SPAM_TEMPLATES = [
  {
    title: 'VIPERR_CARTOGRAPHY_2007.EXE',
    badge: 'RR ARCHIVE · СРОЧНО',
    heading: 'ВНИМАНИЕ! БАРОЧНАЯ ТРЕВОГА!',
    body: 'Атлас обнаружил недостаток золота и 9mice-частот в вашем браузере. Закрывается только со второго нажатия.',
  },
  {
    title: 'KA-EDITION_SEAL.DLL',
    badge: '00/9M · СИСТЕМНЫЙ СБОЙ',
    heading: 'Heavy Metal 2 не найден в Тихом океане',
    body: 'Проверьте координаты 00°9\'M или трижды нажмите по Антарктиде, чтобы открыть судебный оттиск архива.',
  },
  {
    title: 'GOTHIC_WIN95.BAT',
    badge: 'ACCESS DENIED',
    heading: 'ПОЗДРАВЛЯЕМ! Вы — 9,000,000-й картограф',
    body: 'Попробуйте набрать "rr" или "viperr" на клавиатуре прямо сейчас, если осмелитесь.',
  },
];

export default function App() {
  const [view, setView] = useState<ActiveView>('map');
  const [renderMode, setRenderMode] = useState<MapRenderMode>('engraving');
  const [visibleTasks, setVisibleTasks] = useState<Record<TaskId, boolean>>(ALL_VISIBLE);
  const [focusedTask, setFocusedTask] = useState<TaskId | null>(null);
  const [expandedTask, setExpandedTask] = useState<TaskId | null>('task1');
  const [intensity, setIntensity] = useState(0.94);
  const [compareMode, setCompareMode] = useState(false);
  const [comparePos, setComparePos] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [resetSignal, setResetSignal] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [popups, setPopups] = useState<Win95PopupData[]>([
    {
      id: 'initial-spam',
      ...SPAM_TEMPLATES[0],
      offsetX: -40,
      offsetY: -10,
      tilt: -1.8,
    },
  ]);

  // Runaway button offsets + tap-dodge attempt counter (buttons escape on 1st/2nd tap and fire on 2nd/3rd!)
  const [dodgeOffsets, setDodgeOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const dodgeAttemptsRef = useRef<Record<string, number>>({});
  const keyBufferRef = useRef('');
  const spamCountRef = useRef(1);

  const [customSeal, setCustomSeal] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SEAL_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const activeSealSrc = customSeal || EASTER_SEAL_SRC;
  const visibleCount = Object.values(visibleTasks).filter(Boolean).length;

  const openSecretArchiveModal = () => {
    setPopups((prev) => {
      if (prev.some((p) => p.isSecretSeal)) return prev;
      return [
        ...prev,
        {
          id: `secret-${Date.now()}`,
          title: 'RR_ARCHIVE_SEAL_00_9M.EXE',
          badge: 'СЕКРЕТНЫЙ ОТТИСК · РАЗБЛОКИРОВАНО',
          heading: '«Архивная печать 2007°RR»',
          body: 'Тайная монохромная гравюра изъята из глубин атласа (насыщенность цвета 0%). Закрытие — в два клика.',
          isSecretSeal: true,
          offsetX: 25,
          offsetY: -24,
          tilt: 1.2,
        },
      ];
    });
  };

  const spawnSpamPopup = () => {
    const idx = spamCountRef.current++ % SPAM_TEMPLATES.length;
    const tpl = SPAM_TEMPLATES[idx];
    setPopups((prev) => [
      ...prev.slice(-2),
      {
        id: `spam-${Date.now()}-${idx}`,
        ...tpl,
        offsetX: Math.round((Math.random() - 0.5) * 260),
        offsetY: Math.round((Math.random() - 0.5) * 140),
        tilt: (Math.random() - 0.5) * 5,
      },
    ]);
  };

  // Global keyboard easter-egg listener: typing "rr" or "viperr" unlocks the secret Golden Win95 seal!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.length !== 1) return;
      keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(-8);
      if (keyBufferRef.current.endsWith('rr') || keyBufferRef.current.endsWith('viperr')) {
        keyBufferRef.current = '';
        openSecretArchiveModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Periodic baroque spam popup every 45 seconds (capped cleanly so it never crashes browser)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPopups((prev) => {
        if (prev.length >= 2) return prev;
        const tpl = SPAM_TEMPLATES[spamCountRef.current++ % SPAM_TEMPLATES.length];
        return [
          ...prev,
          {
            id: `auto-spam-${Date.now()}`,
            ...tpl,
            offsetX: Math.round((Math.random() - 0.5) * 220),
            offsetY: Math.round((Math.random() - 0.5) * 110),
            tilt: (Math.random() - 0.5) * 4.5,
          },
        ];
      });
    }, 45000);
    return () => window.clearInterval(timer);
  }, []);

  const dodgeButton = (id: string) => {
    const prev = dodgeOffsets[id] ?? { x: 0, y: 0 };
    const jumpX = prev.x === 0 ? (Math.random() > 0.5 ? 26 : -26) : 0;
    const jumpY = prev.y === 0 ? (Math.random() > 0.5 ? 12 : -12) : 0;
    setDodgeOffsets((all) => ({ ...all, [id]: { x: jumpX, y: jumpY } }));
  };

  /**
   * Mobile / Touch sadism: on tap/click, primary buttons sharply dodge away
   * on the first 1–2 hits and only actually activate on the 2nd–3rd tap!
   */
  const runOrDodge = (id: string, action: () => void, requiredDodges = 1) => {
    const isTouch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch) {
      action();
      return;
    }
    const attempts = (dodgeAttemptsRef.current[id] ?? 0) + 1;
    if (attempts <= requiredDodges) {
      dodgeAttemptsRef.current[id] = attempts;
      const rx = Math.round((Math.random() > 0.5 ? 1 : -1) * (28 + Math.random() * 24));
      const ry = Math.round((Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 18));
      setDodgeOffsets((all) => ({ ...all, [id]: { x: rx, y: ry } }));
      return;
    }
    dodgeAttemptsRef.current[id] = 0;
    setDodgeOffsets((all) => ({ ...all, [id]: { x: 0, y: 0 } }));
    action();
  };

  const handleSealChange = (dataUrl: string) => {
    setCustomSeal(dataUrl);
    try {
      localStorage.setItem(SEAL_STORAGE_KEY, dataUrl);
    } catch {
      // Ignore quota errors
    }
  };

  const toggleTask = (id: TaskId) => {
    setVisibleTasks((prev) => ({ ...prev, [id]: !prev[id] }));
    if (focusedTask === id) setFocusedTask(null);
  };

  const handleFocusTask = (id: TaskId) => {
    if (focusedTask === id) {
      setFocusedTask(null);
    } else {
      setVisibleTasks((prev) => ({ ...prev, [id]: true }));
      setFocusedTask(id);
    }
  };

  const handleResetView = () => {
    setZoom(1);
    setComparePos(50);
    setFocusedTask(null);
    setResetSignal((n) => n + 1);
  };

  const handleZoomStep = (delta: number) => {
    const next = Math.max(1, Math.min(3.6, Number((zoom + delta).toFixed(2))));
    setZoom(next);
    if (next <= 1.01) setResetSignal((n) => n + 1);
  };

  const handleDownload = async () => {
    setExporting(true);
    setExportError(null);
    try {
      if (view === 'map') {
        await exportAnnotatedMapPng(visibleTasks, intensity, renderMode);
      } else {
        await exportLegendPng();
      }
    } catch {
      setExportError('Не удалось экспортировать изображение.');
    } finally {
      setExporting(false);
    }
  };

  const marqueeText =
    '✦ VIPERR 2007 ✦ 9MICE ARCHIVE ✦ RR CARTOGRAPHY ✦ HEAVY METAL 2 ✦ 00/9M ✦ KA-EDITION ✦ TABULA MUNDI ✦ ';

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden flex flex-col baroque-backdrop text-[#d4d4d8] relative">
      {/* Dense flickering VHS scanlines & tracking bar */}
      <div className="vhs-overlay" aria-hidden="true" />
      <div className="vhs-tracking-bar" aria-hidden="true" />

      {/* Huge rotating Gothic Cross cursor + spark trail */}
      <GothicCursorAndSparks />

      {/* Top cursed marquee banner */}
      <div className="relative z-40 overflow-hidden bg-[#16050a] border-b border-[#ff00ff]/55 py-1 select-none">
        <div className="marquee-track font-chaos-impact text-[11px] tracking-[0.22em] text-[#e5c98b] chaos-shadow-soft">
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
        </div>
      </div>

      {/* Cursed Baroque 3-zone header */}
      <header className="sticky top-0 z-40 bg-[#050505]/92 backdrop-blur-md border-b-2 border-[#c5a059]/75 shadow-[0_4px_24px_rgba(255,0,255,0.28)]">
        <div className="max-w-[1460px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('map');
            }}
            className="flex items-baseline gap-1.5 whitespace-nowrap shrink-0"
          >
            <span className="font-gothic text-2xl gold-text -rotate-2 inline-block">RR</span>
            <span className="font-chaos-comic text-sm font-bold text-[#00ff00] rotate-3 inline-block chaos-shadow">
              ARCHIVE
            </span>
            <span className="hidden sm:inline font-chaos-impact text-xs text-[#ff00ff] -skew-x-12 inline-block">
              2007
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setView('map')}
              onMouseEnter={() => dodgeButton('nav-map')}
              style={{ transform: `translate(${dodgeOffsets['nav-map']?.x ?? 0}px, ${dodgeOffsets['nav-map']?.y ?? 0}px)` }}
              className={`btn-cursed py-1.5 border-b-2 font-chaos-comic text-xs font-bold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 ${
                view === 'map'
                  ? 'border-[#00ff00] text-[#f0e5cc] chaos-shadow-soft'
                  : 'border-transparent text-[#ff00ff] hover:text-[#e5c98b]'
              }`}
            >
              Карта мира
            </button>
            <button
              onClick={() => setView('legend')}
              onMouseEnter={() => dodgeButton('nav-legend')}
              style={{ transform: `translate(${dodgeOffsets['nav-legend']?.x ?? 0}px, ${dodgeOffsets['nav-legend']?.y ?? 0}px)` }}
              className={`btn-cursed py-1.5 border-b-2 font-display text-xs tracking-[0.2em] uppercase whitespace-nowrap shrink-0 ${
                view === 'legend'
                  ? 'border-[#c5a059] text-[#f0e5cc] chaos-shadow-soft'
                  : 'border-transparent text-[#8b8a90] hover:text-[#00ff00]'
              }`}
            >
              Задания & Легенда
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={spawnSpamPopup}
              className="hidden sm:inline-flex items-center px-2.5 py-1.5 border border-[#ff00ff]/65 bg-[#1b0510] text-[#00ff00] font-chaos-impact text-[10px] tracking-[0.14em] uppercase blink-hard"
            >
              !SPAM!
            </button>
            <button
              onClick={() => runOrDodge('download', handleDownload, 2)}
              disabled={exporting}
              onMouseEnter={() => dodgeButton('download')}
              style={{ transform: `translate(${dodgeOffsets['download']?.x ?? 0}px, ${dodgeOffsets['download']?.y ?? 0}px)` }}
              className="btn-cursed inline-flex items-center gap-2 px-3 sm:px-4 py-2 border-2 border-[#c5a059] bg-[#4a0e17] text-[#f2eadb] font-chaos-impact text-[11px] sm:text-xs tracking-[0.14em] uppercase shadow-[-2px_0_0_#ff00ff,2px_0_0_#00ff00] disabled:opacity-55 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#00ff00]" />
              <span>{exporting ? 'ГРАВИРОВКА…' : 'Скачать PNG'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main workspace */}
      <main id="top" className="flex-1 max-w-[1460px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {exportError && (
          <div className="mb-4 px-4 py-2.5 border-2 border-[#ff0000] bg-[#4a0e17]/55 text-[#f0cdd1] text-sm font-chaos-comic">
            {exportError}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_372px] gap-6 items-start">
          {/* Left Zone: Interactive Engraving Stage */}
          <section className="min-w-0 flex flex-col gap-3.5">
            {/* Compact Baroque Chaos Toolbar */}
            <div className="cartouche px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center border border-[#c5a059]/65 bg-[#050505]/85 p-0.5">
                  <button
                    onClick={() => runOrDodge('tab-map', () => setView('map'), 1)}
                    style={{ transform: `translate(${dodgeOffsets['tab-map']?.x ?? 0}px, ${dodgeOffsets['tab-map']?.y ?? 0}px)` }}
                    className={`btn-cursed px-3 py-1.5 font-display text-[11px] tracking-[0.12em] uppercase whitespace-nowrap shrink-0 ${
                      view === 'map'
                        ? 'bg-[#4a0e17] text-[#00ff00] chaos-shadow-soft'
                        : 'text-[#8b8a90] hover:text-[#d4d4d8]'
                    }`}
                  >
                    Карта
                  </button>
                  <button
                    onClick={() => runOrDodge('tab-legend', () => setView('legend'), 1)}
                    style={{ transform: `translate(${dodgeOffsets['tab-legend']?.x ?? 0}px, ${dodgeOffsets['tab-legend']?.y ?? 0}px)` }}
                    className={`btn-cursed px-3 py-1.5 font-chaos-comic text-[11px] font-bold uppercase whitespace-nowrap shrink-0 ${
                      view === 'legend'
                        ? 'bg-[#4a0e17] text-[#ff00ff] chaos-shadow-soft'
                        : 'text-[#8b8a90] hover:text-[#d4d4d8]'
                    }`}
                  >
                    Легенда
                  </button>
                </div>

                {view === 'map' && (
                  <div className="flex items-center border border-[#c5a059]/55 bg-[#050505]/85 p-0.5">
                    <button
                      onClick={() => setRenderMode('engraving')}
                      className={`px-2.5 py-1.5 font-gothic text-sm tracking-[0.06em] whitespace-nowrap shrink-0 ${
                        renderMode === 'engraving'
                          ? 'bg-[#c5a059]/25 text-[#e8cf97]'
                          : 'text-[#8b8a90] hover:text-[#d4d4d8]'
                      }`}
                    >
                      Гравюра
                    </button>
                    <button
                      onClick={() => setRenderMode('original')}
                      className={`px-2.5 py-1.5 font-chaos-impact text-[10px] tracking-[0.14em] uppercase whitespace-nowrap shrink-0 ${
                        renderMode === 'original'
                          ? 'bg-[#c5a059]/25 text-[#00ff00]'
                          : 'text-[#8b8a90] hover:text-[#d4d4d8]'
                      }`}
                    >
                      Оригинал
                    </button>
                  </div>
                )}
              </div>

              {view === 'map' ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => runOrDodge('compare', () => setCompareMode((v) => !v), 1)}
                    onMouseEnter={() => dodgeButton('compare')}
                    style={{ transform: `translate(${dodgeOffsets['compare']?.x ?? 0}px, ${dodgeOffsets['compare']?.y ?? 0}px)` }}
                    className={`btn-cursed inline-flex items-center gap-1.5 px-2.5 py-1.5 border font-chaos-comic text-[10px] font-bold uppercase whitespace-nowrap shrink-0 ${
                      compareMode
                        ? 'border-[#00ff00] bg-[#4a0e17] text-[#e5c98b]'
                        : 'border-[#c5a059]/55 bg-[#050505] text-[#ff00ff]'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5 text-[#c5a059]" />
                    <span>До / после</span>
                  </button>

                  <label className="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-[#e5c98b] uppercase whitespace-nowrap">
                    <span>Штрих</span>
                    <input
                      type="range"
                      min="0.4"
                      max="1"
                      step="0.02"
                      value={intensity}
                      onChange={(e) => setIntensity(Number(e.target.value))}
                      className="baroque-slider w-20"
                    />
                    <span className="tabular-nums text-[#00ff00] w-8 text-right">
                      {Math.round(intensity * 100)}%
                    </span>
                  </label>

                  <div className="flex items-center gap-1 border-l border-[#ff00ff]/40 pl-2.5">
                    <button
                      onClick={() => handleZoomStep(-0.35)}
                      disabled={zoom <= 1.01}
                      aria-label="Уменьшить масштаб"
                      className="btn-cursed p-1.5 text-[#e5c98b] hover:text-[#00ff00] disabled:opacity-35"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-chaos-impact tabular-nums text-xs text-[#ff00ff] w-10 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={() => handleZoomStep(0.35)}
                      disabled={zoom >= 3.6}
                      aria-label="Увеличить масштаб"
                      className="btn-cursed p-1.5 text-[#e5c98b] hover:text-[#00ff00] disabled:opacity-35"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleResetView}
                      aria-label="Сбросить вид"
                      className="p-1.5 text-[#b7b4bb] hover:text-[#ff0000]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <span className="font-chaos-comic italic text-xs text-[#ff00ff]">
                  Печать в правом нижнем углу легенды хранит секрет 00/RR
                </span>
              )}
            </div>

            {view === 'map' ? (
              <ContourMapCanvas
                visibleTasks={visibleTasks}
                focusedTask={focusedTask}
                intensity={intensity}
                renderMode={renderMode}
                compareMode={compareMode}
                comparePos={comparePos}
                onCompareChange={setComparePos}
                zoom={zoom}
                onZoomChange={setZoom}
                resetSignal={resetSignal}
                showTooltips={!compareMode}
                easterSealSrc={activeSealSrc}
                onOpenArchive={openSecretArchiveModal}
              />
            ) : (
              <LegendSheet
                easterSealSrc={activeSealSrc}
                onOpenArchive={openSecretArchiveModal}
              />
            )}
          </section>

          {/* Right Zone: Ornamental Baroque Task Index */}
          <aside className="cartouche overflow-hidden flex flex-col xl:max-h-[calc(100vh-120px)] xl:sticky xl:top-[84px]">
            <BaroqueCorners size={16} opacity={0.85} />

            <div className="px-5 pt-4 pb-3.5 border-b border-[#c5a059]/40">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.26em] text-[#00ff00] uppercase blink-hard">
                    Index Tabularum · 00/9M
                  </p>
                  <h1 className="text-lg uppercase mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-gothic gold-text -rotate-1 inline-block">Задания</span>
                    <span className="font-chaos-impact text-sm text-[#ff00ff] skew-x-[-10deg] inline-block">I–VI</span>
                  </h1>
                </div>
                <div className="flex items-center gap-2 font-chaos-comic text-[11px] font-bold uppercase pt-1">
                  <button
                    onClick={() => {
                      setVisibleTasks(ALL_VISIBLE);
                      setFocusedTask(null);
                    }}
                    className="btn-cursed text-[#00ff00] hover:text-[#f0d8a0]"
                  >
                    Все
                  </button>
                  <span className="text-[#ff00ff]" aria-hidden="true">/</span>
                  <button
                    onClick={() => {
                      setVisibleTasks(NONE_VISIBLE);
                      setFocusedTask(null);
                    }}
                    className="btn-cursed text-[#ff0000] hover:text-[#d4d4d8]"
                  >
                    Скрыть
                  </button>
                </div>
              </div>
              <p className="font-serif italic text-[13px] text-[#c4c2c9] mt-1 tabular-nums">
                Слоёв активно: {visibleCount}/6 · <span className="hidden sm:inline">набери <span className="font-mono text-[#e5c98b]">rr</span> / <span className="font-mono text-[#e5c98b]">viperr</span></span><span className="sm:hidden">3× тап по Антарктиде или 1.5с удержание RR</span>
              </p>
            </div>

            <div className="divide-y divide-[#c5a059]/20 overflow-y-auto baroque-scroll flex-1">
              {TASKS.map((task, idx) => {
                const isVisible = visibleTasks[task.id];
                const isFocused = focusedTask === task.id;
                const isExpanded = expandedTask === task.id;
                const headingClass =
                  idx % 3 === 0
                    ? 'font-display text-[13px] tracking-[0.06em]'
                    : idx % 3 === 1
                      ? 'font-chaos-comic text-[13.5px] font-bold -rotate-1 inline-block'
                      : 'font-chaos-impact text-[12.5px] tracking-[0.08em] skew-x-[-8deg] inline-block';

                return (
                  <div
                    key={task.id}
                    className={`px-5 py-3.5 transition-all duration-200 ${
                      isFocused
                        ? 'bg-[#4a0e17]/55 shadow-[inset_0_0_24px_rgba(255,0,255,0.28)]'
                        : 'hover:bg-[#4a0e17]/24'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => {
                          setView('map');
                          handleFocusTask(task.id);
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-[10px] tracking-[0.14em] text-[#00ff00] tabular-nums">
                            0{task.number}
                          </span>
                          <span
                            className={`${headingClass} truncate transition-colors ${
                              isVisible ? 'text-[#f0eadf] chaos-shadow-soft' : 'text-[#6c6b72]'
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>
                        <p className="font-serif text-[13px] text-[#a9a6b0] mt-1 leading-snug">
                          {task.summary}
                        </p>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                        <button
                          onClick={() => toggleTask(task.id)}
                          aria-label={isVisible ? `Скрыть задание ${task.number}` : `Показать задание ${task.number}`}
                          className={`p-1.5 ${
                            isVisible ? 'text-[#c5a059] hover:text-[#00ff00]' : 'text-[#65646b]'
                          }`}
                        >
                          {isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => setExpandedTask(isExpanded ? null : task.id)}
                          aria-label="Список объектов"
                          className="p-1.5 text-[#ff00ff] hover:text-[#e5c98b]"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      {task.swatches.map((sw) => (
                        <div key={sw.label} className="flex items-center gap-2 font-serif text-[12.5px] text-[#d4d0d8]">
                          <SwatchIcon kind={sw.kind} width={28} height={15} />
                          <span>{sw.label}</span>
                        </div>
                      ))}
                    </div>

                    {isExpanded && (
                      <ul className="mt-3 pt-2.5 border-t border-[#c5a059]/18 space-y-1 font-serif text-[13px] text-[#bdb9c2] leading-snug animate-baroque-fade">
                        {task.items.map((item) => (
                          <li key={item} className="flex items-baseline gap-2">
                            <span className="text-[#c5a059] text-[10px]" aria-hidden="true">◆</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {focusedTask && (
              <div className="px-5 py-2.5 border-t border-[#ff00ff]/45 bg-[#4a0e17]/45 flex items-center justify-between gap-2 text-xs">
                <span className="font-chaos-comic text-[#00ff00]">
                  Акцент: Задание {focusedTask.replace('task', '')}
                </span>
                <button
                  onClick={() => setFocusedTask(null)}
                  className="font-chaos-impact text-[10px] tracking-[0.14em] text-[#e5c98b] uppercase"
                >
                  Снять
                </button>
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Bottom cursed marquee banner */}
      <div className="relative z-40 overflow-hidden bg-[#100409] border-t border-[#00ff00]/45 py-1 select-none mt-4">
        <div className="marquee-track-fast font-chaos-comic text-[11px] font-bold tracking-[0.18em] text-[#ff00ff] chaos-shadow-soft">
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
        </div>
      </div>

      {/* Archival Baroque Footer */}
      <footer className="border-t border-[#c5a059]/30 bg-[#050505]/95 relative z-30">
        <div className="max-w-[1460px] mx-auto px-4 sm:px-6 py-4">
          <OrnamentalDivider label="RR Archive" className="mb-3" />
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.22em] text-[#c5a059]/75 uppercase">
            <span>Viperr Cartography · 2007°RR · KA-Edition</span>
            <div className="flex items-center gap-3">
              <span className="font-chaos-comic text-[#00ff00]">00°9'M · Tabula Mundi</span>
              <CompassSigil
                size={34}
                subtle
                showLetters
                title="R·R·9·M Архивный оттиск"
                onClick={openSecretArchiveModal}
              />
            </div>
          </div>
        </div>
      </footer>

      {/* Golden Windows 95 Baroque Spam & Secret Seal Popups (close on 2nd click!) */}
      {popups.map((popup) => (
        <GoldenWin95Modal
          key={popup.id}
          popup={popup}
          sealSrc={activeSealSrc}
          onClose={(id) => setPopups((prev) => prev.filter((p) => p.id !== id))}
          onSealChange={handleSealChange}
        />
      ))}
    </div>
  );
}
