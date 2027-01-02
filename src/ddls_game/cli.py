"""CLI entrypoint (`game`) launching DEAD LIVES (D.D.L.S. Episodes 01–07) on localhost."""

from __future__ import annotations

import argparse
import asyncio
import socket
import sys
import threading
import time
from typing import Any
import webbrowser

import uvicorn

from ddls_game.sandbox import (
    _SANDBOX,
    build_ep2_code_from_chips,
    build_ep3_code_from_chips,
    build_ep4_code_from_chips,
    build_ep5_code_from_chips,
    build_ep6_code_from_chips,
    build_ep7_code_from_chips,
    build_radar_code_from_chips,
    evaluate_ep2_lockdrive_patch,
    evaluate_ep3_pipeline_patch,
    evaluate_ep4_welch_patch,
    evaluate_ep5_ml_audit_patch,
    evaluate_ep6_rag_patch,
    evaluate_ep7_unblinding_patch,
    evaluate_level1_radar_patch,
    find_repo_root,
)


class _CleanShutdownServer(uvicorn.Server):
    def __init__(self, config: uvicorn.Config) -> None:
        super().__init__(config)
        self._exit_announced = False

    def handle_exit(self, sig: int, frame: Any) -> None:
        if not self._exit_announced:
            self._exit_announced = True
            sys.stderr.write("\n[DEAD LIVES] Shutting down local server...\n")
            sys.stderr.flush()
        super().handle_exit(sig, frame)

    async def _serve(self, sockets: list[socket.socket] | None = None) -> None:
        try:
            await super()._serve(sockets=sockets)
        finally:
            if self.force_exit and hasattr(self, "lifespan") and not self.lifespan.shutdown_event.is_set():
                try:
                    await asyncio.wait_for(self.lifespan.shutdown(), timeout=0.3)
                except BaseException:
                    pass
            self._captured_signals.clear()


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
        description="Launch DEAD LIVES (Data-Driven Life Sciences · Clinical Trial Outbreak, Episodes 01–07)."
    )
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1).")
    parser.add_argument("--port", type=int, default=8420, help="Preferred port (default: 8420).")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open browser tab.")
    parser.add_argument("--self-test", action="store_true", help="Run offline backend self-test across Episodes 01–07 on data/raw/ and exit.")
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

        r5 = evaluate_ep5_ml_audit_patch(
            build_ep5_code_from_chips(
                [
                    "group_shuffle_patient_split",
                    "day0_sealed_stratified_split",
                    "leak_free_logreg_pipeline",
                    "sealed_proba_and_brier_eval",
                ]
            )
        )
        if not r5.get("ok"):
            raise SystemExit(f"Ep05 self-test failed: {r5}")

        r6 = evaluate_ep6_rag_patch(
            build_ep6_code_from_chips(
                [
                    "quarantine_abs008_and_tag",
                    "hybrid_rrf_rank_fusion",
                    "schema_and_citation_guard",
                    "zero_token_abstain_and_alt_cite",
                ]
            )
        )
        if not r6.get("ok"):
            raise SystemExit(f"Ep06 self-test failed: {r6}")

        r7 = evaluate_ep7_unblinding_patch(
            build_ep7_code_from_chips(
                [
                    "forge_240_adsl_table",
                    "predose_ancova_model",
                    "full_itt_sensitivity_suite",
                    "distinct_subject_ae_rates",
                ]
            )
        )
        if not r7.get("ok"):
            raise SystemExit(f"Ep07 self-test failed: {r7}")

        print(f"Self-test OK against {repo_root / 'data/raw'}:")
        print(f"  Ep01: {r1['metrics']}")
        print(f"  Ep02: {r2['metrics']}")
        print(f"  Ep03: {r3['metrics']}")
        print(f"  Ep04: {r4['metrics']}")
        print(f"  Ep05: {r5['metrics']}")
        print(f"  Ep06: {r6['metrics']}")
        print(f"  Ep07: {r7['metrics']}")
        return

    port = pick_free_port(args.host, args.port)
    url = f"http://{args.host}:{port}"

    banner = (
        "\n"
        "╔══════════════════════════════════════════════════════════════════════╗\n"
        f"║  {'DEAD LIVES · D.D.L.S. // CLINICAL TRIAL OUTBREAK (EPISODES 01–07)':<67} ║\n"
        f"║  Local Server: {url:<53} ║\n"
        f"║  {'Controls: WASD Move | Mouse Aim | RMB Zoom | LMB Shoot | F Kick':<67} ║\n"
        f"║  {'          E Interact / Rescue | Q Path | C Files | P/Esc Pause':<67} ║\n"
        "╚══════════════════════════════════════════════════════════════════════╝\n"
    )
    print(banner, flush=True)

    if not args.no_browser:
        def _open() -> None:
            time.sleep(0.75)
            webbrowser.open(url)

        threading.Thread(target=_open, daemon=True).start()

    config = uvicorn.Config(
        "ddls_game.server:app",
        host=args.host,
        port=port,
        log_level="warning",
        timeout_keep_alive=1,
        timeout_graceful_shutdown=1,
    )
    server = _CleanShutdownServer(config)
    try:
        server.run()
    except KeyboardInterrupt:
        pass
    finally:
        _SANDBOX.shutdown()


if __name__ == "__main__":
    main()
