# Security

## Reporting a vulnerability

Please report security problems privately, not in a public issue.

Use [Report a vulnerability](https://github.com/faizhussain7/GQR-GlobalQR/security/advisories/new) on the Security tab. Include what you found, how to reproduce it and which version you tested. You will get a reply within a few days.

## Supported versions

Only the [latest release](https://github.com/faizhussain7/GQR-GlobalQR/releases/latest) receives security fixes.

## Checking a download

Every release lists a SHA-256 checksum in `SHA256SUMS.txt`. After downloading, compare it with your file:

```bash
shasum -a 256 GlobalQR.apk
```

Releases are signed with the same key every time, so Android only installs an update that comes from the same developer.

## What the app does with your data

Codes are decoded and checked on your device. See Privacy in the [README](README.md#privacy).
