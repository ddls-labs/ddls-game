"""CLI entrypoint (`game`) launching DEAD LIVES (D.D.L.S. Episodes 01–04) on localhost."""

from __future__ import annotations

import argparse
import socket
import threading
import time
import webbrowser

import uvicorn

from ddls_game.sandbox import (
    build_ep2_code_from_chips,
    build_ep3_code_from_chips,
    build_ep4_code_from_chips,
    build_radar_code_from_chips,
    evaluate_ep2_lockdrive_patch,
    evaluate_ep3_pipeline_patch,
    evaluate_ep4_welch_patch,
    evaluate_level1_radar_patch,
    find_repo_root,
)


def pick_free_port(host: str, preferred: int = 8420) -> int:
    for port in range(preferred, preferred + 30):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            if sock.connect_ex((host, port)) != 0:
                return port
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind((host, 0))
        return int(sock.getsockname()[1])


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Launch DEAD LIVES (Data-Driven Life Sciences · Clinical Trial Outbreak, Episodes 01–04)."
    )
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1).")
    parser.add_argument("--port", type=int, default=8420, help="Preferred port (default: 8420).")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open browser tab.")
    parser.add_argument("--self-test", action="store_true", help="Run offline backend self-test across Episodes 01–04 on data/raw/ and exit.")
    args = parser.parse_args()

    repo_root = find_repo_root()
    if args.self_test:
        r1 = evaluate_level1_radar_patch(
            build_radar_code_from_chips(
                ["merge_sites", "count_unique_patients", "flag_missing_and_sentinel", "split_by_site_and_unit"]
            )
        )
        if not r1.get("ok"):
            raise SystemExit(f"Ep01 self-test failed: {r1}")

        r2 = evaluate_ep2_lockdrive_patch(
            build_ep2_code_from_chips(
                ["isolate_sentinel_nan_with_warning", "seeded_patient_rng_42", "emit_provenance_receipt"]
            )
        )
        if not r2.get("ok"):
            raise SystemExit(f"Ep02 self-test failed: {r2}")

        r3 = evaluate_ep3_pipeline_patch(
            build_ep3_code_from_chips(
                [
                    "dedup_orphan_and_nan_sentinel",
                    "harmonize_mmol_to_pct",
                    "many_to_one_parent_join",
                    "atomic_parquet_overwrite",
                ]
            )
        )
        if not r3.get("ok"):
            raise SystemExit(f"Ep03 self-test failed: {r3}")

        r4 = evaluate_ep4_welch_patch(
            build_ep4_code_from_chips(
                ["harmonize_and_pivot_patient_change", "welch_effect_and_95ci", "bonferroni_20_markers_guard"]
            )
        )
        if not r4.get("ok"):
            raise SystemExit(f"Ep04 self-test failed: {r4}")

        print(f"Self-test OK against {repo_root / 'data/raw'}:")
        print(f"  Ep01: {r1['metrics']}")
        print(f"  Ep02: {r2['metrics']}")
        print(f"  Ep03: {r3['metrics']}")
        print(f"  Ep04: {r4['metrics']}")
        return

    port = pick_free_port(args.host, args.port)
    url = f"http://{args.host}:{port}"

    banner = (
        "\n"
        "╔══════════════════════════════════════════════════════════════════════╗\n"
        f"║  {'DEAD LIVES · D.D.L.S. // CLINICAL TRIAL OUTBREAK (EPISODES 01–04)':<67} ║\n"
        f"║  Local Server: {url:<53} ║\n"
        f"║  {'Controls: WASD Move | Mouse/Arrows Aim | LMB Shoot | F/Space Kick':<67} ║\n"
        f"║  {'          E Interact / Rescue | C Case Files | P/Esc Pause':<67} ║\n"
        "╚══════════════════════════════════════════════════════════════════════╝\n"
    )
    print(banner, flush=True)

    if not args.no_browser:
        def _open() -> None:
            time.sleep(0.75)
            webbrowser.open(url)

        threading.Thread(target=_open, daemon=True).start()

    uvicorn.run("ddls_game.server:app", host=args.host, port=port, log_level="warning")


if __name__ == "__main__":
    main()
