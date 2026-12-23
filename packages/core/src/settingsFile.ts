import type { Capabilities, LightingEffect, MouseState } from './types';

/** What "Export settings" saves and what a share link carries. */
export interface SettingsFile {
  app: 'openglide';
  version: 1;
  device: { name: string; vendorId: number; productId: number };
  settings: MouseState;
}

type DeviceRef = SettingsFile['device'];

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function createSettingsFile(device: DeviceRef, state: MouseState): SettingsFile {
  // The active profile is a slot on this one mouse, not a setting worth copying.
  const { activeProfile: _slot, ...settings } = state;
  const { name, vendorId, productId } = device;
  return { app: 'openglide', version: 1, device: { name, vendorId, productId }, settings };
}

/** Reads the outer shape only. The settings are still untrusted: pass them through {@link sanitizeSettings}. */
export function parseSettingsFile(text: string): SettingsFile {
  const data: unknown = JSON.parse(text);
  if (!isObject(data) || data.app !== 'openglide' || data.version !== 1 || !isObject(data.settings)) {
    throw new Error('Not an OpenGlide settings file.');
  }
  const device = isObject(data.device) ? data.device : {};
  return {
    app: 'openglide',
    version: 1,
    device: {
      name: typeof device.name === 'string' ? device.name.slice(0, 80) : '',
      vendorId: isNumber(device.vendorId) ? device.vendorId : 0,
      productId: isNumber(device.productId) ? device.productId : 0,
    },
    settings: data.settings as MouseState,
  };
}

function fitDpi(value: number, dpi: NonNullable<Capabilities['dpi']>): number {
  if (dpi.values?.length) {
    return dpi.values.reduce((best, v) => (Math.abs(v - value) < Math.abs(best - value) ? v : best));
  }
  const stepped = dpi.min + Math.round((value - dpi.min) / dpi.step) * dpi.step;
  return clamp(stepped, dpi.min, dpi.max);
}

/**
 * Keeps only what this mouse can really be set to. Files and links come from
 * other people, so every value is checked against the mouse's capabilities:
 * wrong types are dropped and numbers are moved into range.
 */
export function sanitizeSettings(input: unknown, caps: Capabilities, options: { sameModel: boolean }): MouseState {
  const out: MouseState = {};
  if (!isObject(input)) return out;

  if (caps.dpi && !caps.dpi.readOnly && Array.isArray(input.dpiStages)) {
    const dpi = caps.dpi;
    const stages = input.dpiStages.filter(isNumber).slice(0, dpi.maxStages).map((v) => fitDpi(v, dpi));
    // A mouse with a fixed number of stages needs exactly that many.
    if (stages.length > 0 && (!dpi.fixedStageCount || stages.length === dpi.maxStages)) {
      out.dpiStages = stages;
      out.activeStage = isNumber(input.activeStage) ? clamp(Math.trunc(input.activeStage), 0, stages.length - 1) : 0;
    }
  }

  const { pollingRate, liftOff, sleepTimeout, debounce, lighting, buttons } = input;
  if (isNumber(pollingRate) && caps.pollingRates?.includes(pollingRate)) out.pollingRate = pollingRate;
  if ((isNumber(liftOff) || typeof liftOff === 'string') && caps.liftOff?.includes(liftOff)) out.liftOff = liftOff;
  if (isNumber(sleepTimeout) && caps.sleepTimeout?.includes(sleepTimeout)) out.sleepTimeout = sleepTimeout;
  for (const key of ['angleSnapping', 'rippleControl', 'motionSync'] as const) {
    const value = input[key];
    if (caps[key] && typeof value === 'boolean') out[key] = value;
  }
  if (caps.debounce && isNumber(debounce)) {
    const { min, max, step } = caps.debounce;
    out.debounce = clamp(min + Math.round((debounce - min) / step) * step, min, max);
  }

  if (
    caps.lighting &&
    isObject(lighting) &&
    caps.lighting.effects.includes(lighting.effect as LightingEffect) &&
    typeof lighting.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(lighting.color) &&
    isNumber(lighting.brightness) &&
    isNumber(lighting.speed)
  ) {
    out.lighting = {
      effect: lighting.effect as LightingEffect,
      color: lighting.color,
      brightness: clamp(Math.round(lighting.brightness), 0, 100),
      speed: clamp(Math.round(lighting.speed), 0, 100),
    };
  }

  // Button lists are positional and every model orders its buttons differently.
  if (
    options.sameModel &&
    caps.buttons &&
    !caps.buttons.readOnly &&
    Array.isArray(buttons) &&
    buttons.length === caps.buttons.labels.length &&
    buttons.every((b) => typeof b === 'string' && caps.buttons!.actions.includes(b))
  ) {
    out.buttons = buttons as string[];
  }
  return out;
}

/**
 * Packs settings into a URL-safe string. Button assignments stay out: a link
 * from a stranger should not be able to take someone's left click away.
 */
export function encodeShareCode(file: SettingsFile): string {
  const { buttons: _buttons, ...settings } = file.settings;
  const bytes = new TextEncoder().encode(JSON.stringify({ ...file, settings }));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

const MAX_SHARE_CODE = 4000;

export function decodeShareCode(code: string): SettingsFile {
  if (code.length > MAX_SHARE_CODE) throw new Error('Share code is too long.');
  const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'));
  const file = parseSettingsFile(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
  const { buttons: _buttons, ...settings } = file.settings;
  return { ...file, settings };
}
