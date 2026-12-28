# Security

## Reporting a problem

Please do not describe a security problem in a public issue.

If the [Security tab](https://github.com/hyunjin-kor/C-Quant/security) offers **Report a
vulnerability**, use that. Otherwise open an issue that only asks for a private contact, without any
details of the problem.

Helpful details are the version, your system, the steps, and what an attacker could do with it.

Only the [latest release](https://github.com/hyunjin-kor/C-Quant/releases/latest) receives fixes.

## Privacy

C-Quant collects nothing about you: no account, no usage statistics, no crash reports.

- It contacts the data sources listed on its **Sources** screen, and GitHub to look for updates. These
  services see your IP address, as with any website.
- Settings, alert rules, saved views and logs stay in the
  [data folder](../docs/USAGE.md#6-settings-and-files) on your computer. After a crash, a memory dump may be
  written there as well. Nothing is uploaded.
- A key for the KRX Open API, if you use one, is read from an environment variable and sent only to the
  Korea Exchange. The app does not store it.

## How the app is protected

- The window runs without access to Node.js, in Chromium's sandbox and isolated from the preload
  script. It can call only the functions listed in `electron/preload.js`.
- The content security policy blocks scripts from other places and all network requests of the window.
  The main process loads the data.
- The main process answers only its own page. The development server is trusted only in development.
- Links open in your browser, and only `http` and `https` addresses.

## Known limits

- The files are **not code-signed** on any system. Download them only from the
  [releases page](https://github.com/hyunjin-kor/C-Quant/releases). An update is checked against the
  checksum in the release, but not against a publisher's signature. Whoever can publish a release can
  therefore deliver an update.
- On Linux, the AppImage runs **without Chromium's sandbox** where the system restricts user
  namespaces, as Ubuntu does since 24.04, and also when you start it from a menu entry that a tool
  such as AppImageLauncher has made. The deb file keeps the sandbox.
- The app shows what the sources deliver. It cannot notice when a source publishes wrong numbers.
