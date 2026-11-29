---
name: blue-team-hardening
description: Validate security findings with False-Positive Skeptic gating, perform AST root-cause analysis, and ship hardened defense-in-depth patches with regression tests.
license: MIT
---

# Blue Team Hardening Playbook

## False-Positive Skeptic Gate
1. Confirm `prohibitedEffectAchieved === true` and inspect the actual HTTP response / trace before patching.
2. Reject WAF blocks (`403`/`406`), safely HTML-escaped reflections, and unverified low-confidence signals.

## Defense-in-Depth Remediation Standards
1. **Injection & XSS**: Replace raw HTML interpolation with contextual HTML entity escaping (`&`, `<`, `>`, `"`, `'`) and add `Content-Security-Policy`. Replace string-concatenated SQL with parameterized prepared statements.
2. **Access Control & Traversal**: Canonicalize filesystem inputs with `path.resolve(baseDir, input)` and enforce strict `baseDir + path.sep` prefix containment.
3. **Authentication & Crypto**: Enforce explicit JWT algorithms (`HS256`/`EdDSA`, rejecting `none`), validate `exp`, load high-entropy secrets from environment variables, use `crypto.timingSafeEqual`, and ban MD5/SHA-1/`Math.random()` for secrets.
4. **Regression Proof**: Always write and execute an automated regression test verifying the previously exploited vector is neutralized.
