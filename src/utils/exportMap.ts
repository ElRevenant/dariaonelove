import {
  DENSITY_REGIONS,
  GENDER_LABELS,
  HIGH_GROWTH_COUNTRIES,
  LEGEND_ENTRIES,
  LOW_GROWTH_COUNTRIES,
  MAJOR_CITIES,
  MAP_HEIGHT,
  MAP_WIDTH,
  ORIGINAL_LEGEND_SRC,
  ORIGINAL_MAP_SRC,
  PEOPLES_REGIONS,
  URBAN_HIGH_COUNTRIES,
  URBAN_LOW_COUNTRIES,
  type Point,
  type TaskId,
} from '../data/mapData';
import type { MapRenderMode } from '../components/ContourMapCanvas';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function tracePoly(ctx: CanvasRenderingContext2D, pts: Point[]) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

function createCrossHatchPattern(
  strokeA: string,
  strokeB: string,
  alphaA: number,
  alphaB: number,
  spacing = 6,
  bgColor?: string,
  bgAlpha = 0,
  cross = true
): CanvasPattern | null {
  const size = 64;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const c = off.getContext('2d');
  if (!c) return null;

  if (bgColor && bgAlpha > 0) {
    c.save();
    c.fillStyle = bgColor;
    c.globalAlpha = bgAlpha;
    c.fillRect(0, 0, size, size);
    c.restore();
  }

  c.save();
  c.translate(size / 2, size / 2);
  c.rotate((42 * Math.PI) / 180);
  c.strokeStyle = strokeA;
  c.lineWidth = 0.9;
  c.globalAlpha = alphaA;
  for (let x = -size * 2; x <= size * 2; x += spacing) {
    c.beginPath();
    c.moveTo(x, -size * 2);
    c.lineTo(x, size * 2);
    c.stroke();
  }
  c.restore();

  if (cross) {
    c.save();
    c.translate(size / 2, size / 2);
    c.rotate((-42 * Math.PI) / 180);
    c.strokeStyle = strokeB;
    c.lineWidth = 0.55;
    c.globalAlpha = alphaB;
    for (let x = -size * 2; x <= size * 2; x += spacing + 1) {
      c.beginPath();
      c.moveTo(x, -size * 2);
      c.lineTo(x, size * 2);
      c.stroke();
    }
    c.restore();
  }

  return c.createPattern(off, 'repeat');
}

function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png', 0.96);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportAnnotatedMapPng(
  visibleTasks: Record<TaskId, boolean>,
  intensity: number,
  renderMode: MapRenderMode
) {
  await document.fonts.ready;
  const base = await loadImage(ORIGINAL_MAP_SRC);

  const canvas = document.createElement('canvas');
  canvas.width = MAP_WIDTH;
  canvas.height = MAP_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isEngraving = renderMode === 'engraving';

  if (isEngraving) {
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
    ctx.save();
    ctx.filter = 'grayscale(100%) contrast(128%) brightness(0.76) sepia(16%)';
    ctx.drawImage(base, 0, 0, MAP_WIDTH, MAP_HEIGHT);
    ctx.restore();
  } else {
    ctx.drawImage(base, 0, 0, MAP_WIDTH, MAP_HEIGHT);
  }

  ctx.save();
  ctx.globalCompositeOperation = isEngraving ? 'source-over' : 'multiply';

  const densityPat = isEngraving
    ? createCrossHatchPattern('#f0ece1', '#c5a059', 0.56, 0.36, 6, undefined, 0, true)
    : createCrossHatchPattern('#25282e', '#3a3f47', 0.62, 0.35, 6, undefined, 0, true);
  const highGrowthPat = isEngraving
    ? createCrossHatchPattern('#78b891', '#a8d6b8', 0.58, 0.25, 7, '#173828', 0.36, false)
    : createCrossHatchPattern('#2a6e38', '#245e2e', 0.45, 0.22, 7, '#438c52', 0.32, false);
  const lowGrowthPat = isEngraving
    ? createCrossHatchPattern('#9aa3d4', '#757eb0', 0.52, 0.25, 7.5, '#1d2136', 0.38, false)
    : createCrossHatchPattern('#3d498c', '#5362ad', 0.44, 0.22, 7.5, '#6876bf', 0.3, false);
  const urbanHighPat = isEngraving
    ? createCrossHatchPattern('#c96f4a', '#6e1c28', 0.52, 0.38, 6.5, undefined, 0, false)
    : createCrossHatchPattern('#c94c2c', '#b84225', 0.42, 0.25, 6.5, undefined, 0, false);
  const urbanLowPat = isEngraving
    ? createCrossHatchPattern('#c5a059', '#e8ca8a', 0.62, 0.3, 6.5, undefined, 0, false)
    : createCrossHatchPattern('#ad7816', '#8d5f0e', 0.46, 0.25, 6.5, undefined, 0, false);

  if (visibleTasks.task3) {
    ctx.globalAlpha = intensity;
    HIGH_GROWTH_COUNTRIES.forEach((r) => {
      tracePoly(ctx, r.points);
      if (highGrowthPat) ctx.fillStyle = highGrowthPat;
      ctx.fill();
      ctx.strokeStyle = isEngraving ? 'rgba(120,184,145,0.6)' : 'rgba(46,112,57,0.5)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });
    LOW_GROWTH_COUNTRIES.forEach((r) => {
      tracePoly(ctx, r.points);
      if (lowGrowthPat) ctx.fillStyle = lowGrowthPat;
      ctx.fill();
      ctx.strokeStyle = isEngraving ? 'rgba(154,163,212,0.55)' : 'rgba(67,80,150,0.45)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });
  }

  if (visibleTasks.task6) {
    ctx.globalAlpha = intensity;
    URBAN_HIGH_COUNTRIES.forEach((r) => {
      tracePoly(ctx, r.points);
      if (urbanHighPat) ctx.fillStyle = urbanHighPat;
      ctx.fill();
    });
    URBAN_LOW_COUNTRIES.forEach((r) => {
      tracePoly(ctx, r.points);
      if (urbanLowPat) ctx.fillStyle = urbanLowPat;
      ctx.fill();
    });
  }

  if (visibleTasks.task1) {
    ctx.globalAlpha = intensity;
    DENSITY_REGIONS.forEach((r) => {
      tracePoly(ctx, r.points);
      if (densityPat) ctx.fillStyle = densityPat;
      ctx.fill();
      ctx.strokeStyle = isEngraving ? 'rgba(212,212,216,0.5)' : 'rgba(44,48,53,0.45)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
    });
  }

  if (visibleTasks.task5) {
    ctx.globalAlpha = intensity;
    PEOPLES_REGIONS.forEach((p) => {
      ctx.save();
      tracePoly(ctx, p.points);
      ctx.setLineDash([4.5, 2.5, 1.4, 2.5]);
      ctx.strokeStyle = isEngraving ? 'rgba(228,223,213,0.85)' : 'rgba(31,41,55,0.85)';
      ctx.lineWidth = 1.05;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(p.labelX, p.labelY);
      if (p.rotate) ctx.rotate((p.rotate * Math.PI) / 180);
      ctx.font = `italic 600 ${(p.size ?? 12.5) * 0.92}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = p.anchor === 'middle' ? 'center' : p.anchor === 'end' ? 'right' : 'left';
      if (isEngraving) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = 2.6;
        ctx.strokeText(p.name, 0, 0);
        ctx.fillStyle = '#f1eadc';
      } else {
        ctx.fillStyle = '#1f2430';
      }
      ctx.fillText(p.name, 0, 0);
      ctx.restore();
    });
  }

  if (visibleTasks.task4) {
    ctx.globalAlpha = intensity;
    GENDER_LABELS.forEach((g) => {
      const ink =
        g.group === 'male'
          ? isEngraving ? '#d9b870' : '#163f91'
          : isEngraving ? '#d66d7e' : '#8f1235';
      if (g.leader) {
        ctx.beginPath();
        ctx.moveTo(g.targetX, g.targetY);
        ctx.lineTo(g.labelX + (g.anchor === 'start' ? -2 : g.anchor === 'end' ? 2 : 0), g.labelY - 2.5);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(g.targetX, g.targetY, 1.3, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();

      ctx.save();
      ctx.translate(g.labelX, g.labelY);
      if (g.rotate) ctx.rotate((g.rotate * Math.PI) / 180);
      ctx.font = `600 ${g.text === 'Россия' ? 13 : 9.8}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = g.anchor === 'middle' ? 'center' : g.anchor === 'end' ? 'right' : 'left';
      if (isEngraving) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = 2.1;
        ctx.strokeText(g.text, 0, 0);
      }
      ctx.fillStyle = ink;
      ctx.fillText(g.text, 0, 0);
      ctx.restore();
    });
  }

  if (visibleTasks.task2) {
    ctx.globalAlpha = intensity;
    MAJOR_CITIES.forEach((city) => {
      const fill =
        city.color === 'red'
          ? isEngraving ? '#9e2130' : '#b42318'
          : isEngraving ? '#d4d4d8' : '#181c22';
      const ring = isEngraving ? '#c5a059' : fill;

      if (city.leader) {
        ctx.beginPath();
        ctx.moveTo(city.x, city.y);
        ctx.lineTo(city.labelX - 2, city.labelY - 2);
        ctx.strokeStyle = ring;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(city.x, city.y, city.r + 1, 0, Math.PI * 2);
      ctx.strokeStyle = ring;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(city.x, city.y, city.r * 0.78, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.font = `700 ${city.r >= 5.2 ? 11.4 : 10.4}px "Cormorant Garamond", Georgia, serif`;
      ctx.textAlign = city.anchor === 'middle' ? 'center' : city.anchor === 'end' ? 'right' : 'left';
      if (isEngraving) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = 2.6;
        ctx.strokeText(city.name, city.labelX, city.labelY);
        ctx.fillStyle = city.color === 'red' ? '#f3d8d9' : '#e8e5df';
      } else {
        ctx.fillStyle = fill;
      }
      ctx.fillText(city.name, city.labelX, city.labelY);
    });
  }

  ctx.restore();

  if (isEngraving) {
    const vig = ctx.createRadialGradient(
      MAP_WIDTH / 2, MAP_HEIGHT / 2, MAP_HEIGHT * 0.25,
      MAP_WIDTH / 2, MAP_HEIGHT / 2, MAP_WIDTH * 0.65
    );
    vig.addColorStop(0, 'rgba(5,5,5,0)');
    vig.addColorStop(1, 'rgba(5,5,5,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  }

  downloadCanvas(
    canvas,
    isEngraving ? 'rr_archive_karta_mira_gravura.png' : 'karta_mira_original_multiply.png'
  );
}

export async function exportLegendPng() {
  await document.fonts.ready;
  const base = await loadImage(ORIGINAL_LEGEND_SRC);
  const w = base.naturalWidth;
  const legendH = 340;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = base.naturalHeight + legendH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.filter = 'grayscale(78%) contrast(118%) brightness(0.82) sepia(12%)';
  ctx.drawImage(base, 0, 0);
  ctx.restore();

  // Dark baroque legend cartouche
  const grad = ctx.createLinearGradient(0, base.naturalHeight, 0, base.naturalHeight + legendH);
  grad.addColorStop(0, '#0f0e11');
  grad.addColorStop(1, '#080709');
  ctx.fillStyle = grad;
  ctx.fillRect(0, base.naturalHeight, w, legendH);

  ctx.strokeStyle = 'rgba(197,160,89,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, base.naturalHeight + 16, w - 40, legendH - 36);

  ctx.fillStyle = '#c5a059';
  ctx.font = '600 26px "Cinzel", "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText('УСЛОВНЫЕ ОБОЗНАЧЕНИЯ', w / 2, base.naturalHeight + 60);

  const colW = (w - 110) / 2;
  const startY = base.naturalHeight + 114;
  const rowH = 44;

  ctx.textAlign = 'left';
  LEGEND_ENTRIES.forEach((entry, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 56 + col * colW;
    const y = startY + row * rowH;

    ctx.save();
    if (entry.kind === 'hatch-graphite') {
      const p = createCrossHatchPattern('#d4d4d8', '#c5a059', 0.8, 0.45, 6);
      if (p) ctx.fillStyle = p;
      ctx.fillRect(x, y - 16, 44, 22);
      ctx.strokeStyle = 'rgba(197,160,89,0.6)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x, y - 16, 44, 22);
    } else if (entry.kind === 'dot-red') {
      ctx.fillStyle = '#d4d4d8';
      ctx.beginPath();
      ctx.arc(x + 9, y - 5, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c5a059';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + 22, y - 5, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8e1b29';
      ctx.beginPath();
      ctx.arc(x + 22, y - 5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 37, y - 5, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 37, y - 5, 5.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (entry.kind === 'fill-green') {
      const p = createCrossHatchPattern('#6aa583', '#9ccdb0', 0.72, 0.3, 6, '#1b3a2b', 0.55, false);
      if (p) ctx.fillStyle = p;
      ctx.fillRect(x, y - 16, 44, 22);
      ctx.strokeStyle = 'rgba(106,165,131,0.65)';
      ctx.strokeRect(x, y - 16, 44, 22);
    } else if (entry.kind === 'fill-blue') {
      const p = createCrossHatchPattern('#8f98c7', '#757eb0', 0.72, 0.3, 6, '#1f2338', 0.55, false);
      if (p) ctx.fillStyle = p;
      ctx.fillRect(x, y - 16, 44, 22);
      ctx.strokeStyle = 'rgba(143,152,199,0.62)';
      ctx.strokeRect(x, y - 16, 44, 22);
    } else if (entry.kind === 'text-male' || entry.kind === 'text-female') {
      ctx.fillStyle = entry.kind === 'text-male' ? '#c5a059' : '#b84a5b';
      ctx.font = '600 20px "Cormorant Garamond", serif';
      ctx.fillText(entry.kind === 'text-male' ? '♂ М' : '♀ Ж', x + 4, y + 1);
    } else if (entry.kind === 'dash-line') {
      ctx.setLineDash([6, 3.5, 2, 3.5]);
      ctx.strokeStyle = '#d4d4d8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + 2, y - 5);
      ctx.lineTo(x + 42, y - 5);
      ctx.stroke();
    } else if (entry.kind === 'hatch-orange') {
      const p = createCrossHatchPattern('#c86b4a', '#751a28', 0.75, 0.4, 6, undefined, 0, false);
      if (p) ctx.fillStyle = p;
      ctx.fillRect(x, y - 16, 44, 22);
      ctx.strokeStyle = 'rgba(200,107,74,0.65)';
      ctx.strokeRect(x, y - 16, 44, 22);
    } else if (entry.kind === 'hatch-amber') {
      const p = createCrossHatchPattern('#c5a059', '#e5c98b', 0.78, 0.35, 6, undefined, 0, false);
      if (p) ctx.fillStyle = p;
      ctx.fillRect(x, y - 16, 44, 22);
      ctx.strokeStyle = 'rgba(197,160,89,0.6)';
      ctx.strokeRect(x, y - 16, 44, 22);
    }
    ctx.restore();

    ctx.fillStyle = '#ded9ce';
    ctx.font = '500 21px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(entry.label, x + 56, y + 1);
  });

  downloadCanvas(canvas, 'rr_archive_uslovnye_oboznacheniya.png');
}
