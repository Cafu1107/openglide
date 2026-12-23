# Security policy

OpenGlide talks to real hardware. A bug in a driver could change a mouse's
settings in a way its owner did not ask for, so we treat driver writes as
security-relevant.

## Reporting a vulnerability

Please report security issues privately through
[GitHub's private vulnerability reporting](https://github.com/cankaragoz11/openglide/security/advisories/new),
not in a public issue. Include the browser, the mouse (USB ID from
**Diagnostics**) and the steps to reproduce. You should get a first answer
within a week.

## What we consider in scope

- The web app sending HID reports the user did not ask for, or to a device
  it did not claim.
- A driver writing values outside what the mouse accepts.
- Script injection through device names, diagnostics reports or imported
  settings files.
- Anything that makes OpenGlide send firmware or flash commands. OpenGlide
  never does this on purpose.

## How OpenGlide limits what it writes

- **Only known commands.** Packet layouts come from captures of the vendor
  software or from open-source references, never from guessing
  ([docs/ADDING_A_DRIVER.md](docs/ADDING_A_DRIVER.md)).
- **Only what a driver can read back.** A setting is shown only when the
  driver can both read and write it. Mice whose commands are unknown are
  read-only or listen-only.
- **Writes on request.** Settings are written when you press Apply (or,
  with auto-apply on, after you change a control), then read back from the
  mouse.
- **No firmware.** OpenGlide has no firmware update or flash-write code.
- **Nothing leaves your computer.** The site has no backend, no account
  and no telemetry. WebHID access is granted per device by the browser.

## Supported versions

Only the latest version on https://cankaragoz11.github.io/openglide/ and the
`main` branch get fixes.
