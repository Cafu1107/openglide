# Recording your mouse's USB traffic

OpenGlide never guesses the bytes it sends to a mouse. Every command comes
from a recording of the vendor's own software or from an open-source driver.
When OpenGlide can only *read* your mouse, a short recording from you is
usually all that is missing.

This takes about 15 minutes. You need Windows, the mouse's official software,
and [Wireshark](https://www.wireshark.org/).

## 1. Install Wireshark with USBPcap

1. Download Wireshark from https://www.wireshark.org/download.html.
2. During setup, tick **Install USBPcap**. Restart Windows when asked.

USBPcap only records; it does not change anything on the mouse.

## 2. Find your mouse's IDs

Open OpenGlide, go to **Diagnostics**, and copy the report. Note the
**vendor ID** and **product ID** (for example `32c2:0066`). If the mouse uses
a 2.4 GHz receiver, these are the receiver's IDs.

## 3. Record one change at a time

1. Close every other program that talks to the mouse (including OpenGlide).
2. Start Wireshark. Pick the **USBPcap** interface that lists your mouse
   (open each one's arrow to see the devices). If you are not sure, record
   all USBPcap interfaces, but then do not type anything during the capture:
   the keyboard's traffic would be recorded too.
3. Start the capture, then open the vendor software.
4. Change **one** setting, wait two seconds, and write down what you changed
   and to what. For example:
   - DPI stage 1: 800 → 1600
   - Polling rate: 1000 Hz → 500 Hz
   - Lift-off distance: 1 mm → 2 mm
5. Repeat for a few settings, one at a time, with a pause in between.
6. Stop the capture and save it as `.pcapng`.

Small, separate changes matter: they let us match each setting to the bytes
that carry it. Changing the same setting twice (for example 800 → 1600 → 800)
helps even more.

## 4. Share it

Open an issue at https://github.com/cankaragoz11/openglide/issues with:

- the mouse model and how it was connected (cable, receiver, Bluetooth),
- the IDs from step 2 and the Diagnostics report,
- the list of changes you made, in order,
- the `.pcapng` file (zip it if GitHub refuses the extension).

A capture of the mouse's interface contains only what the mouse and the
software exchange: settings, button presses and movement. If you recorded
all interfaces, it can also contain keyboard and other USB traffic from that
time, so say so in the issue and we will only look at the mouse's traffic.

## What happens next

We decode the packets, write the driver against the recording, and add tests
built from your capture. Anything we are not sure about stays read-only.
We never add firmware updates or anything that writes to the mouse's flash
memory.
