# PRIVACYFORGE AI
**Compute Without Revealing. Verify Without Disclosing.**

A research-oriented privacy engineering platform combining a FastAPI backend, React/TypeScript dashboard, optional TenSEAL CKKS experiments, and Circom/snarkjs Groth16 proof workflows.

## Important implementation status
This repository contains working application scaffolding and explicitly separated cryptographic adapters. Homomorphic operations run only when TenSEAL is installed and a compatible context is configured. The included Circom age-threshold circuit is a real constraint circuit; generating Groth16 artifacts requires Circom, snarkjs and a local Powers of Tau setup. The app does not claim production identity assurance, audited cryptography, or secure multi-party computation.

## Features
- Dashboard metrics from SQLite experiment/event records (not hardcoded counters).
- HE API adapter using TenSEAL CKKS when available; reports unavailable rather than faking ciphertext operations.
- ZK age threshold Circom circuit plus scripts for compile/setup/prove/verify.
- Privacy playground with actual API calls, result charts, and benchmark history view.
- CSV dataset preview/column selection endpoint with size/type validation.
- Rule-based cryptography assistant grounded in supplied experiment data.
- Risk checklist scoring labeled educational, not a certification.
- PDF/CSV report export endpoints.
- Pytest backend tests and frontend TypeScript/Vite setup.

## Architecture
`frontend` calls `backend/app` REST endpoints. HE and ZK are independent services. Circom circuits and snarkjs scripts live under `circuits/`. SQLite is the development store; configure `DATABASE_URL` for PostgreSQL.

## Windows PowerShell quick start
```powershell
# 1. Backend
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload

# 2. Frontend (new terminal)
cd ..\frontend
npm install
npm run dev
```
Backend API docs: http://127.0.0.1:8000/docs

## Optional Homomorphic Encryption
Install TenSEAL in a compatible Python environment:
```powershell
pip install tenseal
```
The `/api/he/demo` endpoint uses CKKS when available. TenSEAL wheels/platform support can vary. No secret context is returned to the browser.

## Zero-knowledge age proof
Install Node.js, Circom 2.x, and snarkjs:
```powershell
npm install -g snarkjs
circom --version
snarkjs --version
```
From repository root, follow `circuits/age_verification/README.md`. The circuit proves `age >= minimumAge` using private `age` and public `minimumAge`. This example is an educational arithmetic circuit, not a signed identity credential system: a production issuer signature and anti-forgery credential protocol are still required.

## Tests
```powershell
cd backend
pytest -q
```
```powershell
cd frontend
npm test
npm run build
```

## Security notes
- Demo credentials and sample data are synthetic.
- Do not use this application to make real admission, financial, employment, or age-gating decisions.
- Configure HTTPS, strong secret management, production database, backups, monitoring, CSRF protections and audited authentication before deployment.
- The risk score is a checklist heuristic, not a formal security assessment.
- HE schemes have strict supported-operation, precision, noise and parameter constraints.
- ZK proof soundness depends on correct circuits, trusted setup assumptions and secure witness handling.
