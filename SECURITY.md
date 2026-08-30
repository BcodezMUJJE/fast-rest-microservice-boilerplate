# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | ✅        |

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly.

**Do not open a public GitHub issue.**

Instead, email the maintainers with:

1. A description of the vulnerability
2. Steps to reproduce
3. The potential impact
4. Any suggested fixes

We will acknowledge receipt within 48 hours and aim to provide a resolution timeline within 5 business days.

## What to Report

- Authentication or authorization bypass
- SQL injection or other injection vulnerabilities
- Sensitive data exposure
- Insecure default configuration
- Dependencies with known vulnerabilities
- Token handling issues

## What Not to Report Publicly

- Security vulnerabilities (use private reporting)
- Credentials, API keys, or secrets found in any fork or deployment
- Automated scan results without a confirmed vulnerability

## Security Measures in This Project

This project implements the following security controls:

- Argon2id password hashing
- Short-lived JWT access tokens with refresh token rotation
- Refresh token reuse detection
- Role-based access control (RBAC)
- Request validation with Zod
- Rate limiting on authentication endpoints
- Security headers via Helmet
- Structured logging with sensitive field redaction
- Audit logging for security-relevant events
- API key hashing (secrets are never stored in plaintext)

These controls reduce common attack surfaces but do not guarantee complete security. Production deployments should include additional measures such as TLS termination, WAF, and regular dependency audits.
