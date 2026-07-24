# Security and Compliance Guide

Security posture and OWASP protections implemented in Padhaku-Core.

---

## 1. Edge Protection
- **Headers**: Enforces Strict-Transport-Security (HSTS), X-Content-Type-Options, X-Frame-Options (DENY), and Referrer-Policy.
- **CORS**: Origin validation matches app configuration parameters dynamically.

## 2. Rate Limiting Shield
- IP sliding-window limiters throttle requests at 100 per minute to prevent brute-force attacks and DDoS vectors.
