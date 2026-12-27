# Architecture and development roadmap
1. Foundation: FastAPI, SQLAlchemy event store, React dashboard.
2. HE adapter: isolated TenSEAL CKKS implementation; optional dependency and honest unavailable state.
3. ZK: independent Circom source and snarkjs command-line workflow.
4. Wallet/issuer: next step is a signed credential protocol; current circuit only proves arithmetic relation and must not be mistaken for identity attestation.
5. Integrations: connect proof CLI through a hardened worker with strict file isolation and witness deletion.
6. Production hardening: authentication, RBAC, rate limiting, TLS, key custody, audit review and deployment controls.

## Data flow
Browser -> FastAPI validation -> HE service / event database. The ZK circuit toolchain runs locally and independently. The assistant is explanatory only; it cannot verify proofs or authorize access.
