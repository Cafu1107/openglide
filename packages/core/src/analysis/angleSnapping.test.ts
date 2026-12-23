import { describe, expect, it } from 'vitest';
import { analyzeStroke, snapVerdict, STROKES_NEEDED, type Move, type Stroke } from './angleSnapping';

/** Small seeded generator, so the simulated hands are the same on every run. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

/**
 * A simulated hand: `counts` along x at `step` counts per report, with a slope, a slight arc (the
 * forearm pivots at the elbow) and tremor, all in millimetres and turned into counts by the DPI.
 */
function hand(seed: number, { dpi = 800, cm = 6, step = 6, slope = 0.03 } = {}): Move[] {
  const r = random(seed);
  const perMm = dpi / 25.4;
  const total = cm * 10 * perMm;
  const arc = (0.4 + r()) * perMm * (r() < 0.5 ? -1 : 1);
  const lean = slope * (r() * 2 - 1);
  const phase = r() * 6;
  const moves: Move[] = [];
  let px = 0;
  let py = 0;
  for (let x = step; x <= total; x += step) {
    const p = x / total;
    const y = lean * x + arc * 4 * p * (1 - p) + 0.08 * perMm * Math.sin(phase + p * 45);
    const nx = Math.round(x);
    const ny = Math.round(y);
    moves.push({ dx: nx - px, dy: ny - py });
    px = nx;
    py = ny;
  }
  return moves;
}
/** What a snapping sensor does: movement close to the axis loses its sideways part. */
const snap = (moves: Move[]) => moves.map((m) => ({ dx: m.dx, dy: Math.abs(m.dy) <= Math.abs(m.dx) * 0.3 ? 0 : m.dy }));
const turn = (moves: Move[]) => moves.map((m) => ({ dx: m.dy, dy: -m.dx }));
const strokes = (list: Move[][]): Stroke[] =>
  list.map((m) => {
    const r = analyzeStroke(m);
    if (!r.ok) throw new Error(r.reason);
    return r.stroke;
  });
const seeds = Array.from({ length: STROKES_NEEDED }, (_, i) => i + 1);

describe('angle snapping test', () => {
  it.each([400, 800, 1600, 3200])('calls a free hand free at %i DPI', (dpi) => {
    for (let round = 0; round < 50; round++) {
      const result = snapVerdict(strokes(seeds.map((s) => hand(s + round * 100, { dpi, step: dpi / 130 }))));
      expect(result?.verdict, `round ${round}: ${result?.straight}`).toBe('off');
    }
  });

  it('recognises straightened strokes on both axes', () => {
    const list = strokes(seeds.map((s) => (s % 2 ? snap(hand(s)) : turn(snap(hand(s))))));
    expect(new Set(list.map((s) => s.axis))).toEqual(new Set(['horizontal', 'vertical']));
    const result = snapVerdict(list)!;
    expect(result.verdict).toBe('on');
    expect(result.straight).toBeGreaterThan(0.95);
  });

  it('is unclear in between, and silent until there are enough strokes', () => {
    const half: Move[] = [{ dx: 300, dy: 0 }, ...Array.from({ length: 30 }, () => ({ dx: 10, dy: 1 }))];
    const list = strokes(seeds.map(() => half));
    expect(snapVerdict(list)?.verdict).toBe('unclear');
    expect(snapVerdict(list.slice(1))).toBeNull();
  });

  it('turns away strokes that say nothing', () => {
    expect(analyzeStroke([{ dx: 200, dy: 0 }])).toEqual({ ok: false, reason: 'short' });
    expect(analyzeStroke([{ dx: 500, dy: 300 }])).toEqual({ ok: false, reason: 'slanted' });
    expect(analyzeStroke([])).toEqual({ ok: false, reason: 'short' });
  });

  it('measures the longest straight part and the drift', () => {
    const r = analyzeStroke([{ dx: -100, dy: 0 }, { dx: -50, dy: 4 }, { dx: -300, dy: 0 }, { dx: -50, dy: -6 }]);
    expect(r).toMatchObject({ ok: true, stroke: { axis: 'horizontal', length: 500, drift: 4, straight: 0.6 } });
    if (r.ok) expect(r.stroke.points.at(-1)).toEqual([1, -2]);
  });
});
