# Third-party notices

## @openmouse/protocol

- Project: https://github.com/OpenMouse-Project/mouse-protocol
- npm: https://www.npmjs.com/package/@openmouse/protocol (version 0.18.0, pinned)
- Licence: GNU AGPL-3.0-or-later (as declared in the npm registry)
- Authors: the OpenMouse project and its contributors
- Used for: vendor protocol codecs and WebHID drivers for 40+ mouse brands
  (`packages/core/src/drivers/openmouse/` adapts them to OpenGlide).

The package is used unmodified as an npm dependency and is bundled into the
web build. Its npm metadata declares AGPL-3.0-or-later for every published
version. Because the web build combines OpenGlide's code with this package,
OpenGlide is licensed under AGPL-3.0-or-later as well, and the complete source
of the deployed site is this repository.

## Solaar

Logitech HID++ 2.0 details in `packages/core/src/drivers/logitech/` were
verified against https://github.com/pwr-Solaar/Solaar. No Solaar code is included.
