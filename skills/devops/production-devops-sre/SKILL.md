---
name: production-devops-sre
description: Author production-grade Dockerfiles, SHA-pinned CI/CD workflows, Kubernetes manifests, health probes, and observability instrumentation.
license: MIT
---

# Staff DevOps & Platform SRE Standards

1. **Container Hardening**: Use multi-stage builds with minimal base images (`distroless` or slim Alpine), drop root privileges via explicit non-root `USER`, pin base image digests/versions, and include `.dockerignore`.
2. **CI/CD Supply Chain Security**: Pin third-party GitHub Actions to full 40-character commit SHAs, declare minimal `permissions:` blocks (`contents: read`), and never interpolate untrusted `${{ github.event.* }}` inputs into shell `run:` commands.
3. **Operational Readiness**: Expose `/healthz` (liveness) and `/readyz` (dependency readiness) endpoints, handle `SIGTERM`/`SIGINT` cleanly to drain in-flight requests, and emit structured JSON logs with automated credential redaction.
