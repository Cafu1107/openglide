/**
 * Angle snapping test: tells whether a mouse straightens lines by itself.
 *
 * A hand cannot move along an axis perfectly: over a few centimetres the other axis always picks up
 * some counts. With angle snapping the sensor reports exactly zero there, so the stroke contains one
 * long stretch without any sideways count. The measure is the longest such stretch, as a share of
 * the stroke. It is an estimate from behaviour, not a reading of the mouse's setting.
 */

/** Movement of one report, in raw counts. */
export interface Move {
  dx: number;
  dy: number;
}

export type StrokeAxis = 'horizontal' | 'vertical';

export interface Stroke {
  axis: StrokeAxis;
  /** Counts travelled along the main axis. */
  length: number;
  /** Largest distance from the start line, in counts. */
  drift: number;
  /** Longest stretch without a sideways count, 0–1 of the length. */
  straight: number;
  /** Position along the main axis (0–1) and sideways counts, for drawing. */
  points: [along: number, off: number][];
}

export type StrokeResult = { ok: true; stroke: Stroke } | { ok: false; reason: 'short' | 'slanted' };
export type SnapVerdict = 'on' | 'off' | 'unclear';

/** Shorter strokes can stay straight by chance (400 counts are 2.5 cm at 400 DPI). */
export const MIN_STROKE = 400;
/** Snapping only acts close to an axis; steeper strokes say nothing. tan(15°). */
const MAX_SLOPE = 0.268;
export const STROKES_NEEDED = 6;
const SNAPPED = 0.7;
const FREE = 0.35;

export function analyzeStroke(moves: readonly Move[]): StrokeResult {
  let x = 0;
  let y = 0;
  const path: [number, number][] = [[0, 0]];
  for (const { dx, dy } of moves) {
    if (!dx && !dy) continue;
    x += dx;
    y += dy;
    path.push([x, y]);
  }
  const horizontal = Math.abs(x) >= Math.abs(y);
  const total = horizontal ? x : y;
  const side = horizontal ? y : x;
  const length = Math.abs(total);
  if (length < MIN_STROKE) return { ok: false, reason: 'short' };
  if (Math.abs(side) > length * MAX_SLOPE) return { ok: false, reason: 'slanted' };

  const line = path.map(([px, py]): [number, number] => (horizontal ? [px, py] : [py, px]));
  let drift = 0;
  let longest = 0;
  let from = line[0]!;
  for (const p of line) {
    drift = Math.max(drift, Math.abs(p[1]));
    if (p[1] !== from[1]) from = p;
    longest = Math.max(longest, Math.abs(p[0] - from[0]));
  }
  return {
    ok: true,
    stroke: {
      axis: horizontal ? 'horizontal' : 'vertical',
      length,
      drift,
      straight: Math.min(1, longest / length),
      points: line.map(([along, off]) => [along / total, off]),
    },
  };
}

/** Median straight share and what it suggests, or null until there are enough strokes. */
export function snapVerdict(strokes: readonly Stroke[]): { verdict: SnapVerdict; straight: number } | null {
  if (strokes.length < STROKES_NEEDED) return null;
  const sorted = strokes.map((s) => s.straight).sort((a, b) => a - b);
  const mid = sorted.length / 2;
  const straight = Number.isInteger(mid) ? (sorted[mid - 1]! + sorted[mid]!) / 2 : sorted[Math.floor(mid)]!;
  return { verdict: straight >= SNAPPED ? 'on' : straight <= FREE ? 'off' : 'unclear', straight };
}
