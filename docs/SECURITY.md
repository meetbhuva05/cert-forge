# Security notes

`scripts/postbuild.ts` writes `out/_headers` to match the configured services.

- `script-src` includes `'unsafe-inline'` because the static export relies on inline bootstrap scripts whose contents differ per page, and a static host cannot issue nonces.
- Enabling AdSense widens the policy to `https:` and `'unsafe-eval'`, because ad serving uses changing hosts. Without ads the policy is same-origin (plus Google Analytics hosts if enabled). Test in the browser console after enabling.
- No user-supplied HTML is rendered. JSON-LD output escapes `<`. Imported progress files are size-limited and schema-validated.
- External links use `rel="noopener noreferrer"`.
- There are no secrets in this project.
