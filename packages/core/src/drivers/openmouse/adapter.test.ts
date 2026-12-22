import { DEVICE_DRIVERS, createSupportedClient, type SupportedClient } from '@openmouse/protocol/drivers';
import { describe, expect, it, vi } from 'vitest';
import { LogBook } from '../../log';
import type { HidTransport } from '../../transport/types';
import { supportedBrands } from './brands';
import { OpenMouseDevice } from './index';

const transport = {
  id: 't1',
  vendorId: 0x373b,
  productId: 0x1234,
  productName: 'ATK A9 PLUS',
  collections: [],
  opened: true,
  open: async () => {},
  close: async () => {},
  sendReport: async () => {},
  sendFeatureReport: async () => {},
  receiveFeatureReport: async () => new Uint8Array(),
  onInputReport: () => () => {},
} satisfies HidTransport;

/** A client shaped like the ATK driver: stage editor, sensor toggles, read-only buttons. */
function fakeAtk() {
  let status = {
    brand: 'ATK',
    name: 'ATK A9 PLUS',
    batteryPercent: 80,
    batteryState: 'Discharging',
    dpi: 800,
    dpiStages: [400, 800, 1600],
    activeDpiStage: 1,
    pollingRateHz: 1000,
    supportedPollingRates: [125, 250, 500, 1000, 2000, 4000, 8000],
    activeProfile: null,
    liftOffDistance: 'Low',
    angleSnapping: false,
    rippleControl: false,
    motionSync: true,
    debounceMs: 4,
    sleepTimeout: 60,
    connectionType: 'Wireless',
    connectionDetail: '2.4 GHz receiver',
    firmware: ['1.02'],
    atkButtonMappings: [
      { id: 'left', name: 'Left', action: 'Left click' },
      { id: 'back', name: 'Back', action: 'Back' },
    ],
    ui: { dpiStageEditor: { maxStages: 5, minDpi: 50, maxDpi: 30000, stepDpi: 10 } },
  };
  const client = {
    readStatus: vi.fn(async () => structuredClone(status)),
    getDpiOptions: () => [],
    setDpi: vi.fn(async () => 0),
    setDpiStageCount: vi.fn(async () => 0),
    setDpiStageValue: vi.fn(async (i: number, v: number) => {
      status.dpiStages[i] = v;
      return v;
    }),
    setActiveDpiStage: vi.fn(async () => 0),
    setPollingRate: vi.fn(async (hz: number) => {
      status = { ...status, pollingRateHz: hz };
      return hz;
    }),
    setLiftOffDistance: vi.fn(async (v: string) => v),
    setAngleSnapping: vi.fn(async (v: boolean) => v),
    setRippleControl: vi.fn(async (v: boolean) => v),
    setMotionSync: vi.fn(async (v: boolean) => v),
    setDebounceTime: vi.fn(async (v: number) => v),
    setSleepTimeout: vi.fn(async (v: number) => v),
  };
  return client;
}

describe('OpenMouse adapter', () => {
  it('maps an ATK-style status to capabilities and state', async () => {
    const client = fakeAtk();
    const mouse = new OpenMouseDevice('t1', client as unknown as SupportedClient, transport, new LogBook().logger('t'));
    await mouse.init();
    const c = mouse.capabilities;
    expect(c.dpi).toMatchObject({ min: 50, max: 30000, step: 10, maxStages: 5, fixedStageCount: false });
    expect(c.pollingRates).toEqual([125, 250, 500, 1000, 2000, 4000, 8000]);
    expect(c.liftOff).toEqual(['Low', 'Medium', 'High']);
    expect(c).toMatchObject({ angleSnapping: true, rippleControl: true, motionSync: true, battery: true });
    expect(c.buttons).toMatchObject({ labels: ['Left', 'Back'], readOnly: true });
    expect(mouse.info).toMatchObject({ vendor: 'ATK', connection: 'receiver', firmware: '1.02' });

    const state = await mouse.readState();
    expect(state).toMatchObject({ dpiStages: [400, 800, 1600], activeStage: 1, pollingRate: 1000, liftOff: 'Low', buttons: ['Left click', 'Back'] });
  });

  it('writes only through setters the client provides', async () => {
    const client = fakeAtk();
    const mouse = new OpenMouseDevice('t1', client as unknown as SupportedClient, transport, new LogBook().logger('t'));
    await mouse.init();
    await mouse.readState();
    await mouse.applyState({ dpiStages: [400, 1200, 1600, 3200], activeStage: 3, pollingRate: 4000, liftOff: 'High', motionSync: false });
    expect(client.setDpiStageCount).toHaveBeenCalledWith(4);
    expect(client.setDpiStageValue).toHaveBeenCalledWith(1, 1200);
    expect(client.setDpiStageValue).toHaveBeenCalledWith(3, 3200);
    expect(client.setDpiStageValue).not.toHaveBeenCalledWith(0, 400);
    expect(client.setActiveDpiStage).toHaveBeenCalledWith(3);
    expect(client.setPollingRate).toHaveBeenCalledWith(4000);
    expect(client.setLiftOffDistance).toHaveBeenCalledWith('High');
    expect(client.setMotionSync).toHaveBeenCalledWith(false);
    await expect(mouse.applyState({ buttons: ['Back', 'Back'] })).rejects.toThrow(/cannot be changed/);
  });

  it('remaps buttons on drivers with the shared button remapper', async () => {
    const setButtonMapping = vi.fn(async () => {});
    const client = {
      readStatus: async () => ({
        brand: 'Pulsar',
        name: 'Pulsar X2',
        batteryPercent: null,
        batteryState: 'Unknown',
        dpi: 800,
        pollingRateHz: 1000,
        activeProfile: null,
        liftOffDistance: null,
        firmware: [],
        buttonMappings: { Left: 'Left Click', Right: 'Right Click', 'Side Back': 'Back' },
        buttonOptions: ['Left Click', 'Right Click', 'Back', 'Forward', 'DPI Cycle', 'Disabled'],
      }),
      getDpiOptions: () => [400, 800, 1600],
      setDpi: async () => 0,
      setButtonMapping,
    };
    const mouse = new OpenMouseDevice('t2', client as unknown as SupportedClient, transport, new LogBook().logger('t'));
    await mouse.init();
    expect(mouse.capabilities.buttons?.labels).toEqual(['Left', 'Right', 'Side Back']);
    expect(mouse.capabilities.buttons?.readOnly).toBeUndefined();
    expect(mouse.capabilities.dpi).toMatchObject({ values: [400, 800, 1600], maxStages: 1 });
    await mouse.applyState({ buttons: ['Left Click', 'Right Click', 'DPI Cycle'] });
    expect(setButtonMapping).toHaveBeenCalledTimes(1);
    expect(setButtonMapping).toHaveBeenCalledWith('Side Back', 'DPI Cycle');
  });
});

/** A WebHID device stand-in that can play input reports. */
function fakeHidDevice(vendorId: number, productId: number, collections: unknown[]) {
  const target = new EventTarget();
  return Object.assign(target, {
    vendorId,
    productId,
    productName: '2.4G Receiver',
    collections,
    opened: true,
    open: async () => {},
    close: async () => {},
    sendReport: vi.fn(async () => {}),
    sendFeatureReport: vi.fn(async () => {}),
    receiveFeatureReport: vi.fn(async () => new DataView(new ArrayBuffer(0))),
    report(reportId: number, bytes: number[]) {
      const event = Object.assign(new Event('inputreport'), { reportId, data: new DataView(new Uint8Array(bytes).buffer) });
      target.dispatchEvent(event);
    },
  });
}

describe('listen-only mice (Amkette XS Flow receiver, 32c2:0066)', () => {
  const receiver = () =>
    fakeHidDevice(0x32c2, 0x0066, [
      { usagePage: 0xffb5, usage: 0x01, inputReports: [{ reportId: 0xb5 }], outputReports: [], featureReports: [], children: [] },
    ]);

  it('is claimed by the real driver from @openmouse/protocol', () => {
    const device = receiver();
    const client = createSupportedClient(device as unknown as HIDDevice);
    expect(client?.constructor.name).toBe('AmketteXsFlowHidClient');
  });

  it('shows the DPI stages read-only and follows the DPI button', async () => {
    const device = receiver();
    const client = createSupportedClient(device as unknown as HIDDevice)!;
    const mouse = new OpenMouseDevice('xs', client, transport, new LogBook().logger('t'));
    await mouse.init();
    expect(mouse.capabilities.dpi).toMatchObject({ values: [400, 800, 1600, 2400, 3200], maxStages: 5, readOnly: true });
    expect(mouse.capabilities.pollingRates).toBeUndefined();
    expect(mouse.capabilities.profiles).toBeUndefined();

    // Until the DPI button is pressed the active stage is unknown.
    expect((await mouse.readState()).activeStage).toBeUndefined();

    const onChange = vi.fn();
    const stop = await mouse.watch(onChange);
    device.report(0xb5, [0x66, 0xbc, 0x2f, 0x2c, 0xe0, 0x40, 3]);
    expect(onChange).toHaveBeenCalled();
    expect(await mouse.readState()).toMatchObject({ dpiStages: [400, 800, 1600, 2400, 3200], activeStage: 3 });

    // Writing is refused and nothing is ever sent to the receiver.
    await expect(mouse.applyState({ dpiStages: [400, 800, 1600, 2400, 3200], activeStage: 1 })).rejects.toThrow(/DPI button/);
    expect(device.sendReport).not.toHaveBeenCalled();
    expect(device.sendFeatureReport).not.toHaveBeenCalled();

    stop();
    onChange.mockClear();
    device.report(0xb5, [0x66, 0xbc, 0x2f, 0x2c, 0xe0, 0x40, 1]);
    expect(onChange).not.toHaveBeenCalled();
    await mouse.close();
  });
});

describe('supported brands list', () => {
  const driverBrands = DEVICE_DRIVERS.map((d) => d.brand);

  it('lists every brand the package has a driver for', () => {
    const list = supportedBrands(driverBrands);
    const named = new Set(list.flatMap((e) => (e.covers ?? [e.brand]).map((b) => b.toLowerCase())));
    for (const b of driverBrands) expect(named.has(b.toLowerCase()), b).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(60);
  });

  it('keeps hand-written notes and adds new brands with a generic entry', () => {
    const list = supportedBrands(['Razer', 'Lingbao', 'Brand New']);
    expect(list.find((e) => e.brand === 'Razer')?.features).toContain('buttons');
    expect(list.filter((e) => e.brand === 'Lingbao')).toHaveLength(0);
    expect(list.find((e) => e.brand === 'Brand New')).toMatchObject({ features: [], models: 'Brand New mice' });
    expect(list.map((e) => e.brand)).toEqual([...list.map((e) => e.brand)].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
  });
});
