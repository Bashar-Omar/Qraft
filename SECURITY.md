# Security policy

Security fixes target the current 1.0.x line and `main`. Use the latest deployment when reproducing an issue.

## Report a vulnerability

Use **Report a vulnerability** on the [Security tab](https://github.com/Bashar-Omar/Qraft/security) if available. If private reports are unavailable, open a public issue requesting a private contact channel. Keep the request free of vulnerability details, files and exploit steps.

In the private report, include the affected version, browser, impact and minimal reproduction using synthetic data. Remove personal information from screenshots, project files, CSVs, scanned images and archives.

## Trust boundaries

- Treat imported projects, CSV fields, logos and camera results as untrusted. Keep format and size checks at the input boundary.
- Review destinations before opening them. A successful decode identifies the encoded text and says nothing about the safety of a destination.
- Keep payloads and camera frames out of logs and analytics. Start the camera only on request and stop its tracks when scanning ends.
- Review exported markup and filenames. Generated artifacts can disclose sensitive content such as Wi-Fi credentials.

## Hosting

The [Vercel configuration](vercel.json) restricts camera access to the same origin, disables microphone and geolocation access, and sets framing, referrer and content-type policies. Other static hosts must configure their own response headers. Verify them on the deployed origin and recheck image, blob and camera behavior after a policy change.

[Application privacy notice](https://qraft-jade.vercel.app/privacy) · [Release checks](docs/40-RELEASE-READINESS.md)
