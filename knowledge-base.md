# Acme Cloud — Security & Compliance Knowledge Base (sample)

This is example product data so the tool runs out of the box. Replace it with your own.

## Certifications & compliance
- SOC 2 Type II audited annually; report available under NDA.
- ISO 27001 certified.
- GDPR and CCPA compliant; a Data Processing Addendum (DPA) is available.
- HIPAA: a BAA is available on Enterprise plans.
- PCI-DSS: we do not store cardholder data; payments are handled by a PCI-DSS Level 1 processor (Stripe).

## Data protection
- Data encrypted in transit with TLS 1.2+.
- Data encrypted at rest with AES-256.
- Customer data is logically isolated per tenant.
- Data residency: US and EU regions available; data does not leave the selected region.

## Access control & authentication
- SSO via SAML 2.0 and OIDC.
- SCIM provisioning supported.
- Enforced MFA available for all users.
- Role-based access control (RBAC) with granular permissions.
- Audit logs of user and admin activity, exportable via API, retained 12 months.

## Application & infrastructure security
- Hosted on AWS (us-east-1, eu-west-1).
- Annual third-party penetration testing; summary letter available under NDA.
- Static analysis (SAST) and dependency scanning run in CI on every build.
- Secrets managed via a dedicated vault; no secrets in source code.
- Vulnerability remediation SLAs: critical 7 days, high 30 days.

## Operations
- 99.9% uptime SLA on Enterprise.
- Backups taken daily, retained 35 days, restore tested quarterly.
- Incident response plan with customer notification within 72 hours of a confirmed breach.
- Sub-processors are listed publicly and customers are notified of changes.

## Known gaps (intentional, to demonstrate "gap" detection)
- FedRAMP authorization: not currently held.
- On-premises / self-hosted deployment: not offered.
