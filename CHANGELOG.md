# Changelog

All notable changes to OpenGlide are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.0] - 2026-12-23

### Added
- **Angle snapping test** on the Hardware tests page. Draw six quick lines and it shows how far each one drifts; a mouse that straightens lines by itself leaves long stretches with no sideways movement at all, which a free hand cannot do. Works with any mouse. It judges behaviour, so it can also say "not clear".

## [0.3.0] - 2026-12-23

### Added
- **Share links.** "Copy share link" on the Profiles tab puts the settings into the link itself (nothing is uploaded). Whoever opens it sees what fits their own mouse before loading anything. Button assignments are never part of a link.
- **Works offline.** After the first visit the site opens without internet, and Chrome or Edge can install it like an app (install icon in the address bar). Mouse settings never needed a connection.

### Fixed
- Imported settings files are checked value by value against the mouse: wrong types are dropped, numbers are moved into the supported range, and button assignments are only taken from the same model. Before, a hand-edited file could send out-of-range values to the driver.
- The sidebar shows the real version instead of "v0.1".

## [0.2.0] - 2026-12-23

### Added
- **Listen-only mice.** Drivers that can read a mouse but not write to it now show its DPI stages read-only and follow the DPI button live. First one: the Amkette XS Flow 2.4 GHz receiver (`32c2:0066`), which also covers rebadged models such as the T-Wolf X8 ([#1](https://github.com/cankaragoz11/openglide/issues/1)).
- `MouseDevice.watch()`: drivers can report changes the mouse makes on its own, and the app re-reads the state quietly.
- [docs/CAPTURING_PACKETS.md](docs/CAPTURING_PACKETS.md): how to record a mouse's USB traffic so a read-only mouse can get real settings.
- SECURITY.md (private reporting, what OpenGlide writes and what it never does) and Dependabot (weekly npm groups, monthly Actions).

### Changed
- `@openmouse/protocol` 0.18.0 → 0.91.0: 132 drivers across 67 brands.
- React 18 → 19, Vite 6 → 8, Vitest 2 → 5, TypeScript 7, lucide-react 1.x. `npm audit` is clean (was 3 critical, 1 high in the dev toolchain). Node 22.12 or newer is needed to build.
- The Supported devices page lists every brand the package has a driver for; brands without a hand-written entry appear with a generic one instead of being left out.
- **Licence: MIT → GNU AGPL-3.0-or-later.** OpenGlide bundles `@openmouse/protocol`, whose every published version is AGPL-3.0-or-later, so the combined web app now uses the same licence. v0.1.0 and earlier remain available under MIT.

### Fixed
- Accessibility: every page now passes axe-core (WCAG 2.1 AA) in dark and light themes. Faint text, status badges, light-theme accents and driver monograms meet 4.5:1 contrast; card titles follow the page outline (h1 → h2); the clickable mouse buttons on the Buttons tab have names and a pressed state.
- Supported devices: duplicate row keys could drop or repeat rows while searching.

## [0.1.0] - 2026-09-29

First public release. Live at https://cankaragoz11.github.io/openglide/.

### Added
- WebHID core with a framework-free driver registry (`@openglide/core`) and a virtual **Glide One** demo mouse.
- Logitech HID++ 2.0 driver: DPI, polling rate (features 0x8060/0x8061), battery and firmware info.
- 40+ brands through the [OpenMouse](https://github.com/OpenMouse-Project/mouse-protocol) protocol drivers; button remapping on 11 brand families.
- Performance, sensor tuning, buttons and RGB pages; settings export/import as JSON.
- Hardware tests (polling-rate graph, chatter detector, scroll test, DPI analyzer) that work with any mouse.
- Driver hub with 27 verified official vendor links.
- Diagnostics report for device requests; English and Turkish UI; dark/light themes with 5 accents.

[Unreleased]: https://github.com/cankaragoz11/openglide/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/cankaragoz11/openglide/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/cankaragoz11/openglide/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/cankaragoz11/openglide/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/cankaragoz11/openglide/releases/tag/v0.1.0
