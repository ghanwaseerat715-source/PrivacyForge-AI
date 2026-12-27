# Age threshold Groth16 circuit
This circuit proves a private integer `age` is at least the public `minimumAge` (both 0..255). The witness contains `age` and `delta = age - minimumAge`. It does not establish the truth of the age: a real deployment must bind the witness to an issuer-signed credential using a reviewed signature/hash circuit.

## Build
From this directory:
```bash
circom age_threshold.circom --r1cs --wasm --sym -o build
snarkjs powersoftau new bn128 12 pot12_0000.ptau -v
snarkjs powersoftau contribute pot12_0000.ptau pot12_0001.ptau --name="local dev contribution" -v
snarkjs powersoftau prepare phase2 pot12_0001.ptau pot12_final.ptau -v
snarkjs groth16 setup build/age_threshold.r1cs pot12_final.ptau age_threshold_0000.zkey
snarkjs zkey contribute age_threshold_0000.zkey age_threshold_final.zkey --name="local dev contribution"
snarkjs zkey export verificationkey age_threshold_final.zkey verification_key.json
```
Create `input.json` with e.g. `{"age":21,"minimumAge":18,"delta":3}`. Then:
```bash
node build/age_threshold_js/generate_witness.js build/age_threshold_js/age_threshold.wasm input.json witness.wtns
snarkjs groth16 prove age_threshold_final.zkey witness.wtns proof.json public.json
snarkjs groth16 verify verification_key.json public.json proof.json
```
Never use the sample setup ceremony for production.
