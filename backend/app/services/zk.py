from pathlib import Path
import os
import shutil
import subprocess


def circuit_status():
    root = (
        Path(__file__).resolve().parents[3]
        / "circuits"
        / "age_verification"
    )

    required_files = {
        "circuit": root / "age_threshold.circom",
        "verification_key": root / "verification_key.json",
        "proof": root / "proof.json",
        "public_signals": root / "public.json",
    }

    missing = [
        name for name, path in required_files.items()
        if not path.is_file()
    ]

    base = {
        "circuit": "age_threshold",
        "source_present": required_files["circuit"].is_file(),
        "proof_system": "Groth16 via Circom/snarkjs",
        "proof_verified": False,
        "ready": False,
    }

    if missing:
        base["message"] = (
            "Required proof artifacts are missing: "
            + ", ".join(missing)
        )
        return base

    snarkjs = (
        shutil.which("snarkjs.cmd")
        or shutil.which("snarkjs")
    )

    if not snarkjs:
        appdata = os.environ.get("APPDATA")

        if appdata:
            candidate = Path(appdata) / "npm" / "snarkjs.cmd"
            if candidate.is_file():
                snarkjs = str(candidate)

    if not snarkjs:
        base["message"] = (
            "snarkjs executable not found. "
            "Install snarkjs or add it to PATH."
        )
        return base

    command = [
        "cmd.exe",
        "/c",
        snarkjs,
        "groth16",
        "verify",
        str(required_files["verification_key"]),
        str(required_files["public_signals"]),
        str(required_files["proof"]),
    ]

    try:
        result = subprocess.run(
            command,
            cwd=str(root),
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )

        output = (result.stdout + "\n" + result.stderr).strip()

        verified = (
            result.returncode == 0
            and "OK!" in output
        )

        base["proof_verified"] = verified
        base["ready"] = verified
        base["message"] = (
            "Groth16 proof successfully verified."
            if verified
            else "Groth16 proof verification failed."
        )
        base["verification_output"] = output[-2000:]

    except subprocess.TimeoutExpired:
        base["message"] = "Groth16 verification timed out."

    except Exception as exc:
        base["message"] = (
            f"Unable to execute Groth16 verification: {exc}"
        )

    return base