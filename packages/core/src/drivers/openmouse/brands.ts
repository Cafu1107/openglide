import type { Capabilities } from '../../types';

type Feature = keyof Capabilities;

const BASE: Feature[] = ['dpi', 'pollingRates', 'liftOff'];
const REMAP: Feature[] = [...BASE, 'buttons'];

export interface BrandEntry {
  brand: string;
  models: string;
  features: Feature[];
  notes?: string;
  /** Driver brand names in @openmouse/protocol this entry stands for, when they differ from `brand`. */
  covers?: string[];
}

/**
 * Hand-written notes on brand families in @openmouse/protocol, for the support
 * page. "buttons" marks families whose driver can change button assignments.
 * What a specific mouse offers is decided at connect time from its driver.
 * Brands the package adds later appear through {@link supportedBrands} even
 * before they get an entry here.
 */
export const OPENMOUSE_BRANDS: BrandEntry[] = [
  { brand: 'ATK', models: 'A9 family (A9 Plus, A9 Mini +), X1 Pro Max, F1 Ultimate, R1 family', features: [...BASE, 'angleSnapping', 'rippleControl', 'motionSync', 'debounce', 'sleepTimeout'], notes: 'Button assignments are shown read-only.' },
  { brand: 'VXE', models: 'R1 family (Beken)', features: [...BASE, 'motionSync', 'sleepTimeout'] },
  { brand: 'VGN', models: 'Dragonfly F2 family', features: REMAP },
  { brand: 'Razer', models: 'Viper, Viper Mini, Viper V4 Pro, Cobra and other supported models', features: [...BASE, 'buttons', 'lighting', 'battery'] },
  { brand: 'Logitech', models: 'HID++ 2.0 mice incl. onboard profiles', features: [...BASE, 'battery'] },
  { brand: 'Pulsar', models: 'Pulsar protocol mice incl. XS1 and Pro series; GravaStar', features: [...REMAP, 'motionSync', 'debounce'] },
  { brand: 'Lamzu', models: 'Atlantis and other Lamzu-protocol mice', features: REMAP },
  { brand: 'CRDRAKO', models: 'Lamzu-based models', features: BASE },
  { brand: 'Attack Shark / Lingbao', models: 'X11 and GearHub-protocol mice', features: REMAP, covers: ['Attack Shark', 'Lingbao'] },
  { brand: 'Endgame Gear', models: 'OP1 8k, XM2 8k, wireless series', features: BASE, notes: 'Button assignments are shown read-only.' },
  { brand: 'G-Wolves', models: 'HSK Pro / Plus / ACE, Fenrir family, XVI', features: REMAP },
  { brand: 'WLMouse', models: 'Beast X 4K and other WLmouse models', features: [...BASE, 'motionSync'] },
  { brand: 'Finalmouse', models: 'Supported Finalmouse models', features: BASE },
  { brand: 'SteelSeries', models: 'Rival 3, Rival 3 Wireless, Rival 310, Rival 650, Aerox 3/5/9, Prime+, Prime Mini Wireless, Sensei Ten', features: [...BASE, 'lighting'] },
  { brand: 'Corsair', models: 'Supported Corsair mice', features: BASE },
  { brand: 'HyperX', models: 'Supported HyperX mice', features: BASE },
  { brand: 'Glorious', models: 'Model O / D / I (classic) and newer Glorious-protocol mice', features: [...BASE, 'lighting'] },
  { brand: 'ASUS', models: 'Supported ROG mice', features: BASE },
  { brand: 'Keychron', models: 'M6, 4K series, Nape Pro', features: BASE },
  { brand: 'MCHOSE', models: 'A5 Pro Max, dock and V3-protocol mice', features: REMAP },
  { brand: 'Incott', models: 'Incott 8K wireless and supported models', features: REMAP },
  { brand: 'K-snake', models: 'Supported K-snake mice', features: REMAP },
  { brand: 'Teevolution', models: 'Supported Teevolution mice', features: REMAP },
  { brand: 'Dareu', models: 'A950 PRO and supported models', features: REMAP },
  { brand: 'Motospeed', models: 'X6 and supported models', features: BASE },
  { brand: 'Redragon', models: 'Supported Redragon mice', features: BASE },
  { brand: 'Fantech', models: 'Supported Fantech mice', features: BASE },
  { brand: 'Ninjutso', models: 'Sora V2 / V3, TEN family', features: BASE },
  { brand: 'Orbital', models: 'Supported Orbital mice', features: BASE },
  { brand: 'RAWM', models: 'Supported RAWM mice', features: BASE },
  { brand: 'VAXEE', models: 'Supported VAXEE mice', features: BASE },
  { brand: 'Microsoft', models: 'Supported IntelliMouse models', features: BASE },
  { brand: 'Zaunkoenig', models: 'Supported Zaunkoenig mice', features: BASE },
  { brand: 'moddoMOUSE', models: 'Supported models', features: BASE },
  { brand: 'WALLHACK', models: 'Supported models', features: BASE },
  { brand: 'Wooting', models: 'Analog devices (read-only)', features: [] },
  { brand: 'Delux', models: 'M800 Mini / M600 Pro', features: BASE },
  { brand: 'Ryunix', models: 'Kyu Pro MX1', features: BASE },
  { brand: 'GravaStar', models: 'Pulsar-protocol GravaStar mice', features: BASE },
  {
    brand: 'Amkette',
    models: 'XS, XS Flow 2 Speed, XS Flow (receiver 32c2:0066, also sold as T-Wolf X8)',
    features: [...BASE, 'sleepTimeout'],
    notes: 'XS Flow is listen-only: OpenGlide follows its DPI button but cannot change settings.',
  },
];

/** Shown for brands the package supports that have no hand-written entry yet. */
const GENERIC_NOTE = 'Settings depend on the model and are read from its driver when it connects.';

/**
 * The support-page list: every hand-written entry, plus one generic entry for
 * each brand in `driverBrands` (the package's DEVICE_DRIVERS) that none of
 * them covers. Sorted by brand name.
 */
export function supportedBrands(driverBrands: readonly string[], curated: readonly BrandEntry[] = OPENMOUSE_BRANDS): BrandEntry[] {
  const key = (b: string) => b.toLowerCase();
  const covered = new Set(curated.flatMap((e) => (e.covers ?? [e.brand]).map(key)));
  const extra = [...new Set(driverBrands)]
    .filter((b) => !covered.has(key(b)))
    .map((brand): BrandEntry => ({ brand, models: `${brand} mice`, features: [], notes: GENERIC_NOTE }));
  return [...curated, ...extra].sort((a, b) => a.brand.localeCompare(b.brand, 'en', { sensitivity: 'base' }));
}
