# Wireless Sensor

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-wireless-sensor/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-wireless-sensor/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-wireless-sensor/)

[日本語版 README](README.ja.md)

Use up to four phones to measure movement. Open Wireless Sensor on a computer to compare their acceleration, tilt and rotation, or reopen a saved recording without connecting a phone.

[Open Wireless Sensor](https://ttomohisa.github.io/htmlapps-wireless-sensor/) · [Changes in v1.1.0](CHANGELOG.md#110---2026-12-23)

[![Low- and high-speed vibration intervals for two simulated sensors](assets/screenshot-en.png)](assets/screenshot-en.png)

The screenshot shows a saved session with synthetic data, not a live measurement. [Phone start screen](assets/screenshot-mobile-en.png)

## What you can do

- **Compare two positions.** Name each phone, place them at different points and compare their waveforms side by side or as an overlay. Enter positions in centimeters if you also need the distance between sensors.
- **Measure a tap or a vibration.** An impact threshold marks when each phone first detects a shock. For sustained motion, compare RMS vibration and the strongest frequencies. Timing is estimated by the browser, not by a calibrated instrument.
- **Keep a recording.** Add notes on the shared timeline. Save a session JSON to reopen the analysis, a CSV to work with the samples, or one HTML report to share the results.

## Quick start

### Use the web demo

1. Open [Wireless Sensor](https://ttomohisa.github.io/htmlapps-wireless-sensor/) on both devices.
2. Keep both devices on the same Wi-Fi / LAN.
3. On the PC or tablet, choose **Measure on computer**. The connection QR is created automatically.
4. On the phone, choose **Use phone as sensor**. Its QR camera opens automatically; scan the QR pages shown on the PC.
5. After the phone finishes reading the offer, press **Scan phone reply QR** on the PC first and wait until the PC camera preview is visible.
6. On the phone, press **Show reply QR**, then point the generated reply QR pages at the PC camera. If pre-connection ICE fails, the phone refreshes the reply QR automatically; keep the PC camera open.
7. After the WebRTC connection opens, press **Start sensor** on the phone and grant motion-sensor permission when requested.
8. To add another phone, press **Add sensor** on the receiver and repeat the same QR pairing flow. Up to four phones can remain connected at once.

No installation or account is required. If a camera is unavailable, use the connection-code fields instead. HTTPS is recommended for phone camera and motion access.

To review a session rather than start a measurement, choose **Open a saved recording** on the start screen. Select a Wireless Sensor JSON file (v4–v8). Measurements are not autosaved: save the session before reloading or closing the page.

### Build a standalone HTML

1. Download or clone this repository.
2. On Windows 10 / 11, double-click `build-standalone.bat`.
3. The first build downloads the exact dependency versions pinned in `dependencies.json`.
4. Open `dist/index.html`, or copy that single file wherever you need it.

Python, Node.js, and a local web server are not required. The builder uses Windows PowerShell and the built-in `tar.exe`.

## Usage

### Receiver: PC / tablet

1. Choose **Measure on computer**. The first segmented QR offer is created automatically.
2. Pair one to four phones. **Add sensor** immediately starts a new QR pairing flow while existing sensors stay connected.
3. Open **Sensor positions & layout** to rename devices and optionally enter XYZ positions in centimeters. These positions are stored by sensor slot on the receiver.
4. Choose an **Experiment preset** or configure the **Measurement mode** and comparison layout manually.
5. Use **Impact events**, synchronized stacked charts, and **Frequency analysis (FFT)** while measuring.
6. Start recording. The receiver records all connected sensors on the clock-corrected shared timeline.
7. During recording, type a note and press **Add marker now** whenever something meaningful happens.
8. Stop recording to open **Measurement results**, including per-sensor vibration metrics, impact timing, event-centered waveforms, markers, and whole-recording FFT.
9. Save **CSV**, a reloadable **session JSON**, or a self-contained **HTML report**.
10. Use **Open a saved recording** to reload a saved Wireless Sensor session later and rebuild its analysis without reconnecting the phones.

### Compare vibration between markers

For a fan test, add four markers while recording: *Low start*, *Low end*, *High start*, *High end*. Leave the speed change between *Low end* and *High start* so handling the fan doesn’t dominate the readings.

After stopping, open **Compare vibration between markers** in the results. Choose the start and end of the low interval and add it, then do the same for the high interval. Read each sensor’s **RMS** (typical vibration level), **peak** and number of usable samples. RMS and peak are in m/s². The start sample counts; the end does not. The app does not fill gaps: a dash means no usable value, not zero vibration. Unequal sampling rates or long gaps can affect comparisons.

You can also use markers from a saved session. The comparison table is not included in CSV, session JSON or the HTML report. Save the session JSON to keep the original samples and markers; after reopening it, choose the intervals again. [See the comparison on a phone](assets/screenshot-interval-mobile-en.png)

### Sensor: phone

1. Choose **Use phone as sensor**. The QR camera opens automatically.
2. Press **Scan PC QR with camera** only when you want to restart scanning. The rear camera is preferred when available.
3. Fill the guide with the QR code. Multiple pages are collected automatically in any order.
4. When all pages are captured, the offer is restored, but the phone does not create an answer or start ICE connectivity checks yet.
5. On the PC, press **Scan phone reply QR** and wait for the camera preview. Then press **Show reply QR** on the phone.
6. Show the generated reply QR pages to the PC camera. If pre-connection ICE fails, the phone automatically regenerates the reply up to three times while the PC camera remains open.
7. After connecting, press **Start sensor** and allow sensor access.
8. Choose **Power saving**, **Standard**, or **High precision**. These are transmission throttling targets, not guaranteed hardware sampling rates; Power saving also reduces phone preview refresh.
9. Toggle **Keep screen awake while measuring** as needed. Turning it off saves battery, but some browsers stop sensor events after the display sleeps.

If either camera cannot scan the QR, use the connection-code fields instead. No camera is needed for that handoff.

### Reset a sensor's placement

In **Sensor positions & layout**, choose **Clear position** to empty that sensor's XYZ for the next experiment. Its name and completed recordings stay unchanged. **Undo** is available in the notification for eight seconds, until another notification replaces it; an edit, disconnection or new recording ends Undo. Clear is disabled during recording, reconnection and when XYZ is already empty. Clear/Undo returns keyboard focus to X.

Blank axes stay unknown in browser storage, recordings, saved sessions and CSV. Distance and apparent speed are shown only when both positions are complete. An explicitly entered zero is still a valid coordinate; older files already saved as zero cannot be distinguished from intentional zeros.

## Sensor data

Wireless Sensor uses the browser `devicemotion` and `deviceorientation` events. Recorded data includes:

- acceleration x / y / z
- derived acceleration magnitude `√(x² + y² + z²)`
- acceleration including gravity x / y / z
- rotation rate alpha / beta / gamma
- orientation alpha / beta / gamma
- orientation absolute flag
- browser-reported `DeviceMotionEvent.interval`
- sensor ID / sensor name / device label
- clock-synchronized shared elapsed time for cross-device comparison
- receive-time elapsed value as a diagnostic/fallback
- estimated sync uncertainty, clock offset, and clock drift
- experiment preset, measurement mode, vibration value, and combined rotation magnitude
- optional sensor XYZ position in centimeters
- recording markers/notes (stored in session JSON; CSV attaches them to the closest sample row)
- per-sensor elapsed time, sensor timestamp, and receive timestamp
- sequence number

Session JSON v8 also stores sensor layout, impact events, marker notes, synchronization metadata, and the full sample timeline so the session can be reopened later.

Unavailable browser/device values are stored as empty CSV fields or `null` in JSON.

## Publishing

Open a pull request to `main` with the new version in `app.config.json` and a matching section in [CHANGELOG.md](CHANGELOG.md). The PR does not create a tag or publish a release. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** before merging.

The main workflow builds and verifies both standalone files, deploys Pages and uses that same build for the versioned release. A new version gets a tag at the merged commit and four download assets: the readable HTML, self-extracting HTML, ZIP bundle and `SHA256SUMS.txt`. It does not move an existing tag to a later commit. The public app is at [GitHub Pages](https://ttomohisa.github.io/htmlapps-wireless-sensor/).

## Development and build layout

```text
.
├─ src/index.template.html       # Application template
├─ app.config.json               # App metadata and version
├─ dependencies.json             # Pinned embedded dependencies
├─ build-standalone.bat          # Windows build entry point
├─ build-standalone.ps1          # Standalone HTML builder
├─ scripts/                      # Repository/build verification
├─ assets/                       # Favicon and README screenshots
├─ dist/                         # Generated deployment artifacts
└─ .github/workflows/
   ├─ build-standalone.yml       # Pull request build validation
   └─ deploy-pages.yml           # Automatic Pages deployment from main
```

### Build and verify

Run the synthetic header and coordinate/Undo regressions with Node.js 24 (also run by PR validation):

```sh
node --test tests/*.test.cjs
```

These tests exercise production functions and a minimal DOM adapter; they do not claim browser layout, keyboard accessibility, real sensor or WebRTC verification.

```powershell
.\build-standalone.bat
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\check-repository.ps1
```

The build process automatically:

- downloads exact npm package versions from `dependencies.json`
- embeds `qrcode-generator` and gzip-compressed `jsQR` into the HTML
- records dependency hashes and build metadata
- rejects unresolved build placeholders
- verifies the runtime network-blocking policy
- produces readable and self-extracting standalone HTML artifacts

Do not edit generated files under `dist/` manually.

## Privacy and runtime network protection

Wireless Sensor deliberately uses no signaling, STUN, or TURN infrastructure.

- WebRTC peers are created with `RTCPeerConnection({ iceServers: [] })`.
- Offer/answer metadata is transferred directly by QR code or copy/paste.
- Sensor measurements travel directly to the connected peer over WebRTC DataChannel.
- Raw measurement samples and markers stay in receiver memory until the user explicitly saves CSV, a session JSON, or an HTML report. UI preferences and sensor names/XYZ positions are stored only in this browser’s localStorage.
- The generated HTML keeps a Content Security Policy with `connect-src 'none'` for normal runtime network APIs.
- The QR generator and decoder are embedded; there is no runtime CDN.

The GitHub Pages version still needs the initial HTML request. Open a saved copy of `dist/index.html` to review a session without an internet or local-network connection. Live measurement still needs a working connection between devices (normally the same Wi-Fi/LAN). Some browsers restrict camera or motion access from `file://`; use the manual handoff if only the camera is unavailable, or open the app over HTTPS if motion access is blocked.

## Limitations

- **Same-LAN use is the primary target.** Without STUN/TURN, connections across different networks or NATs are intentionally out of scope.
- Company, school, guest Wi-Fi, VPNs, firewalls, or access points with client isolation can block device-to-device traffic even when both devices appear to be on the same Wi-Fi.
- Offer/reply QR data is generated only after ICE gathering completes. The phone waits to create its answer until the PC reply scanner is already open. If pre-connection phone-side ICE fails, a fresh answer is generated automatically up to three times; if ICE gathering itself does not complete within 15 seconds, that attempt is discarded. On connection failure, use the on-screen ICE diagnostics (candidate counts/classes, ICE state, and candidate-pair status) for troubleshooting.
- Browser sensor values are not a substitute for calibrated scientific instruments. Accuracy, available fields, and sample rates vary by device, OS, and browser.
- `DeviceMotionEvent` axis handling can differ between browser engines. When mixing browser families, verify axis direction first or prefer magnitude-based comparisons such as vibration RMS/peak.
- iPhone/iPad and some browsers require an explicit permission gesture for motion sensors.
- Backgrounding or locking the phone can suspend browser sensor events and stop streaming. This is especially important when screen Wake Lock is disabled for power saving.
- Long recordings remain in receiver memory until saved. Multi-phone sessions accumulate samples faster, so save in segments when needed. Reloading a large saved session also uses receiver memory.
- Clock synchronization is an NTP-like estimate over the WebRTC DataChannel. It favors low-RTT samples and corrects offset and long-run drift, but cannot guarantee asymmetric network delay or OS/browser timer behavior. It is not a replacement for PTP/GNSS-grade scientific synchronization.
- v1.0.0 supports up to four simultaneous phones. GPS, magnetometer, microphone sensing, and camera sensing beyond QR setup remain out of scope.
- Impact timing is a browser-level threshold detector. Sampling frequency, threshold, device mounting, and sensor quality affect the detected arrival time.
- FFT bandwidth is limited by the measured sensor sample rate. Around 30 Hz sampling, useful analysis is limited to roughly 15 Hz and below.

## Dependencies

| Library | Version | License | Purpose |
| --- | ---: | --- | --- |
| qrcode-generator | 1.4.4 | MIT | Generate segmented offer/answer QR codes |
| jsQR | 1.4.0 | Apache-2.0 | Offline QR decoding fallback, especially on desktop |

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard. Review the separate credits and licenses for bundled software or assets.
