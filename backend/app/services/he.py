
import time


class HEUnavailable(RuntimeError):
    pass


def ckks_sum(values: list[float]) -> dict:
    if not values or len(values) > 4096:
        raise ValueError("Provide between 1 and 4096 numeric values.")

    try:
      import tenseal as ts
    except ImportError as exc:
        raise HEUnavailable(
            "TenSEAL is not installed. Install it to run real CKKS encryption."
        ) from exc

    started = time.perf_counter()

    # Create CKKS context
    ctx = ts.context(
        ts.SCHEME_TYPE.CKKS,
        poly_modulus_degree=8192,
        coeff_mod_bit_sizes=[60, 40, 40, 60]
    )

    ctx.global_scale = 2**40

    # Generate evaluation keys required for encrypted summation
    ctx.generate_galois_keys()
    ctx.generate_relin_keys()

    # Encrypt input values
    enc_start = time.perf_counter()

    encrypted = ts.ckks_vector(
        ctx,
        [float(x) for x in values]
    )

    enc_ms = (time.perf_counter() - enc_start) * 1000

    # Perform addition while values remain encrypted
    op_start = time.perf_counter()

    encrypted_total = encrypted.sum()

    op_ms = (time.perf_counter() - op_start) * 1000

    # Decrypt only the final result
    dec_start = time.perf_counter()

    result = encrypted_total.decrypt()[0]

    dec_ms = (time.perf_counter() - dec_start) * 1000

    plaintext_result = float(sum(values))

    return {
        "scheme": "CKKS",
        "operation": "sum",
        "result": float(result),
        "plaintext_result": plaintext_result,
        "input_count": len(values),
        "encryption_ms": enc_ms,
        "operation_ms": op_ms,
        "decryption_ms": dec_ms,
        "total_ms": (time.perf_counter() - started) * 1000,
        "precision_error": abs(float(result) - plaintext_result),
        "note": (
            "Measured locally. Educational configuration; "
            "not production parameter advice."
        )
    }
