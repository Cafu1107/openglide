import { describe, expect, it } from 'vitest';
import { createSettingsFile, decodeShareCode, encodeShareCode, parseSettingsFile, sanitizeSettings } from './settingsFile';
import type { Capabilities, MouseState } from './types';

const caps: Capabilities = {
  dpi: { min: 100, max: 3200, step: 100, maxStages: 3 },
  pollingRates: [125, 500, 1000],
  liftOff: ['Low', 'High'],
  angleSnapping: true,
  debounce: { min: 2, max: 10, step: 2 },
  sleepTimeout: [60, 300],
  lighting: { effects: ['off', 'static'] },
  buttons: { labels: ['Left', 'Right'], actions: ['left-click', 'right-click', 'disabled'] },
};
const device = { name: 'Fare ğüşİ 🖱️', vendorId: 0x1234, productId: 0x5678 };
const clean = (settings: unknown, c = caps, sameModel = true) => sanitizeSettings(settings, c, { sameModel });

describe('sanitizeSettings', () => {
  it('keeps settings the mouse supports', () => {
    const settings: MouseState = {
      dpiStages: [400, 800], activeStage: 1, pollingRate: 500, liftOff: 'Low', angleSnapping: true, debounce: 4,
      sleepTimeout: 60, lighting: { effect: 'static', color: '#AABBCC', brightness: 50, speed: 20 }, buttons: ['left-click', 'disabled'],
    };
    expect(clean(settings)).toEqual(settings);
  });

  it('moves numbers into range and onto the step', () => {
    expect(clean({ dpiStages: [1, 849, 99999, 700], activeStage: 9, debounce: 5.2 })).toEqual({
      dpiStages: [100, 800, 3200], activeStage: 2, debounce: 6,
    });
  });

  it('snaps DPI to the nearest listed value', () => {
    const discrete: Capabilities = { dpi: { min: 400, max: 3200, step: 1, values: [400, 1600, 3200], maxStages: 1 } };
    expect(clean({ dpiStages: [1500] }, discrete)).toEqual({ dpiStages: [1600], activeStage: 0 });
  });

  it('drops wrong types and unsupported values', () => {
    expect(
      clean({
        dpiStages: ['400', null, Number.NaN], pollingRate: 8000, liftOff: 1, angleSnapping: 'yes', motionSync: true, debounce: '4',
        sleepTimeout: 5, lighting: { effect: 'static', color: 'url(x)', brightness: 1, speed: 1 }, activeProfile: 2, other: 1,
      }),
    ).toEqual({});
    for (const junk of [null, 'x', 3, []]) expect(clean(junk)).toEqual({});
  });

  it('never writes DPI to a listen-only mouse or a partial list to fixed stages', () => {
    expect(clean({ dpiStages: [400] }, { dpi: { ...caps.dpi!, readOnly: true } })).toEqual({});
    expect(clean({ dpiStages: [400] }, { dpi: { ...caps.dpi!, fixedStageCount: true } })).toEqual({});
  });

  it('takes button assignments only from the same model, complete and known', () => {
    expect(clean({ buttons: ['left-click', 'disabled'] }, caps, false)).toEqual({});
    expect(clean({ buttons: ['left-click'] })).toEqual({});
    expect(clean({ buttons: ['left-click', 'format-disk'] })).toEqual({});
  });
});

describe('files and share codes', () => {
  const file = createSettingsFile(device, { dpiStages: [800], buttons: ['disabled', 'disabled'], activeProfile: 3 });

  it('round-trips a file without the profile slot', () => {
    const parsed = parseSettingsFile(JSON.stringify(file));
    expect(parsed).toEqual(file);
    expect(parsed.settings).not.toHaveProperty('activeProfile');
  });

  it('round-trips a URL-safe code without button assignments', () => {
    const code = encodeShareCode(file);
    expect(code).toMatch(/^[\w-]+$/);
    expect(decodeShareCode(code)).toEqual({ ...file, settings: { dpiStages: [800] } });
  });

  it('ignores buttons added to a code by hand', () => {
    const forged = btoa(JSON.stringify({ app: 'openglide', version: 1, device: {}, settings: { buttons: ['disabled', 'disabled'] } }));
    expect(decodeShareCode(forged).settings).toEqual({});
  });

  it('rejects anything else', () => {
    for (const bad of ['', '%%%', btoa('{}'), btoa('null'), 'A'.repeat(5000)]) expect(() => decodeShareCode(bad)).toThrow();
    expect(() => parseSettingsFile('{"app":"openglide","version":2,"settings":{}}')).toThrow();
  });
});
