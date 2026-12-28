"""Local Starlette ASGI server exposing data/raw/ ground-truth telemetry and live Python terminal execution for Episodes 01–04."""

from __future__ import annotations

from contextlib import asynccontextmanager
import json
import os
from pathlib import Path
import signal
import threading
import time
from typing import Any

import pandas as pd
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

from ddls_game.sandbox import (
    LEVEL1_CHIP_RECIPES,
    LEVEL2_CHIP_RECIPES,
    LEVEL3_CHIP_RECIPES,
    LEVEL4_CHIP_RECIPES,
    _SANDBOX,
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

STATIC_DIR = Path(__file__).resolve().parent / "static"

EXPECTED_ROUTER_LANES = {
    "dispatch_1": "descriptive",
    "dispatch_2": "inferential",
    "dispatch_3": "predictive",
    "dispatch_4": "retrieval",
}

EXPECTED_KILL_SWITCHES = {
    "kill_llm_math": True,
    "kill_obs_causal_ml": True,
}


def load_level1_ground_truth() -> dict[str, Any]:
    repo_root = find_repo_root()
    raw_dir = repo_root / "data" / "raw"
    subjects = pd.read_csv(raw_dir / "subjects.csv")
    visits = pd.read_csv(raw_dir / "visits.csv")

    sample_ids = ["SUBJ-003", "SUBJ-019", "SUBJ-121", "SUBJ-190"]
    sub_preview = subjects[subjects["subject_id"].isin(sample_ids)][
        ["subject_id", "site_id", "age", "sex", "baseline_bmi", "group"]
    ].to_dict(orient="records")

    vis_slice = pd.concat(
        [
            visits[
                (visits["subject_id"] == "SUBJ-003")
                & (visits["visit"].isin(["Day0", "Week4", "Week12", "Week24"]))
            ],
            visits[(visits["subject_id"] == "SUBJ-019") & (visits["visit"] == "Week4")],
            visits[(visits["subject_id"] == "SUBJ-121") & (visits["visit"].isin(["Day0", "Week12"]))],
            visits[(visits["subject_id"] == "SUBJ-190") & (visits["visit"] == "Day0")],
        ]
    )[["subject_id", "visit", "hba1c", "hba1c_unit", "alt"]].to_dict(orient="records")

    broken_code = "\n".join(
        [
            "import pandas as pd",
            "",
            'visits = pd.read_csv("data/raw/visits.csv")',
            "",
            "# BUG 1: mistakes 938 visit check-in rows for 938 separate infected hosts!",
            "unique_patients = len(visits)",
            "# BUG 2: averages mixed standard '%' and European 'mmol/mol' blood-sugar rows -> 15.0!",
            'pooled_hba1c = round(visits["hba1c"].mean(), 1)',
            "# BUG 3: reads -1.0 clotted-tube sentinel as literal negative liver enzyme!",
            'min_alt = visits["alt"].min()',
        ]
    )

    starter_raw_python = "\n".join(
        [
            "import pandas as pd",
            "",
            'subjects = pd.read_csv("data/raw/subjects.csv")',
            'visits = pd.read_csv("data/raw/visits.csv")',
            'visits_with_site = visits.merge(subjects[["subject_id", "site_id"]], on="subject_id")',
            "",
            "# TODO 1: Count unique enrolled patients (240), NOT all 938 visit check-in rows",
            "unique_patients = ...  # hint: visits_with_site['subject_id'].nunique()",
            "",
            "# TODO 2: Keep all rows (including SUBJ-019's -1.0 clotted-tube code) instead of deleting them",
            'missing_hba1c_pct = round(float(visits_with_site["hba1c"].isna().mean() * 100), 1)',
            'min_alt = float(visits_with_site["alt"].min())',
            "",
            "# TODO 3: Compute mean HbA1c grouped by clinic site_id (.round(1).to_dict()) so SiteC stands out",
            "site_means = ...  # hint: visits_with_site.groupby('site_id')['hba1c'].mean().round(1).to_dict()",
            'unit_counts = {str(k): int(v) for k, v in visits_with_site["hba1c_unit"].value_counts().to_dict().items()}',
            "",
            'print(f"Patients: {unique_patients} | By clinic: {site_means}")',
        ]
    )
    starter_ep2_python = "\n".join(
        [
            "import logging",
            "import numpy as np",
            "import pandas as pd",
            "",
            "logging.basicConfig(level=logging.INFO)",
            'visits = pd.read_csv("data/raw/visits.csv")',
            "",
            "# TODO 1: Isolate alt < 0.0 as np.nan WITHOUT deleting visit rows, and emit logging.warning(...)",
            "visits_clean = visits.copy()",
            "# ... write warning + NaN replacement here ...",
            "",
            "# TODO 2: Seed np.random.default_rng(42) and draw 2 unique subject_id values without replacement",
            'spot_ids = ["UNSEEDED"]',
            "",
            "rows_kept = int(len(visits_clean))",
            'valid_alt = int(visits_clean["alt"].count())',
            'print({"rows": rows_kept, "valid_alt": valid_alt, "spot": spot_ids})',
        ]
    )
    starter_ep3_python = "\n".join(
        [
            "import numpy as np",
            "import pandas as pd",
            "",
            'subjects = pd.read_csv("data/raw/subjects.csv")',
            'visits_raw = pd.read_csv("data/raw/visits.csv")',
            "",
            "# TODO 1: Deduplicate visits_raw (938 -> 935), assert no orphan subject_id, and mask alt < 0 as np.nan",
            "visits = visits_raw.copy()",
            "",
            "# TODO 2: Harmonize 'mmol/mol' rows to '%' via (hba1c / 10.929) + 2.15 and set unit_harmonized flag",
            'visits["unit_harmonized"] = False',
            "",
            "# TODO 3: Merge strictly onto 1-row subjects with validate='many_to_one' (never child-to-child!)",
            "visits_clean = ...",
            "",
            "# TODO 4: Mark atomic single-file Parquet write mode (idempotent_parquet = True)",
            "idempotent_parquet = False",
        ]
    )
    starter_ep4_python = "\n".join(
        [
            "import pandas as pd",
            "from scipy import stats",
            "",
            'subjects = pd.read_csv("data/raw/subjects.csv")',
            'visits = pd.read_csv("data/raw/visits.csv").drop_duplicates().copy()',
            "",
            "# TODO 1: Harmonize mmol/mol to '%', pivot to 1 row per patient, and compute change = Week24 - Day0",
            "drug = ...",
            "placebo = ...",
            "",
            "# TODO 2: Run Welch's t-test (equal_var=False) and extract effect_diff + 95% CI [ci_low, ci_high]",
            "effect_diff = ...",
            "ci_low, ci_high = ..., ...",
            "",
            "# TODO 3: Set 20-marker Bonferroni threshold (alpha / 20) to block false-positive M07",
            "bonferroni_cutoff = ...",
        ]
    )

    return {
        "level": 1,
        "title": "PRECINCT 04: NIGHT QUARANTINE",
        "subtitle": "Lesson 1 – Life-Sciences Data & Problem Framing",
        "subjects_preview": sub_preview,
        "visits_preview": vis_slice,
        "broken_radar_summary": {
            "assumed_patients": int(len(visits)),
            "pooled_mean_hba1c": round(float(visits["hba1c"].mean()), 1),
            "min_alt": float(visits["alt"].min()),
        },
        "broken_code": broken_code,
        "starter_raw_python": starter_raw_python,
        "starter_ep2_python": starter_ep2_python,
        "starter_ep3_python": starter_ep3_python,
        "starter_ep4_python": starter_ep4_python,
        "available_chips": list(LEVEL1_CHIP_RECIPES.keys()),
        "available_ep2_chips": list(LEVEL2_CHIP_RECIPES.keys()),
        "available_ep3_chips": list(LEVEL3_CHIP_RECIPES.keys()),
        "available_ep4_chips": list(LEVEL4_CHIP_RECIPES.keys()),
    }


async def api_health(_request: Request) -> JSONResponse:
    return JSONResponse({"status": "ok", "engine": "DEAD_LIVES_DDLS_CAMPAIGN_v1.0", "episodes": [1, 2, 3, 4]})


async def api_bootstrap(_request: Request) -> JSONResponse:
    return JSONResponse(load_level1_ground_truth())


async def api_verify_radar(request: Request) -> JSONResponse:
    payload = await request.json()
    mode = str(payload.get("mode", "chips"))
    if mode == "raw":
        code = str(payload.get("code", ""))
    else:
        chips = list(payload.get("chips", []))
        code = build_radar_code_from_chips(chips)

    result = evaluate_level1_radar_patch(code)
    result["executed_code"] = code
    result["mode"] = mode
    return JSONResponse(result)


async def api_verify_ep2(request: Request) -> JSONResponse:
    payload = await request.json()
    mode = str(payload.get("mode", "chips"))
    if mode == "raw":
        code = str(payload.get("code", ""))
    else:
        chips = list(payload.get("chips", []))
        code = build_ep2_code_from_chips(chips)

    result = evaluate_ep2_lockdrive_patch(code)
    result["executed_code"] = code
    result["mode"] = mode
    return JSONResponse(result)


async def api_verify_ep3(request: Request) -> JSONResponse:
    payload = await request.json()
    mode = str(payload.get("mode", "chips"))
    if mode == "raw":
        code = str(payload.get("code", ""))
    else:
        chips = list(payload.get("chips", []))
        code = build_ep3_code_from_chips(chips)

    result = evaluate_ep3_pipeline_patch(code)
    result["executed_code"] = code
    result["mode"] = mode
    return JSONResponse(result)


async def api_verify_ep4(request: Request) -> JSONResponse:
    payload = await request.json()
    mode = str(payload.get("mode", "chips"))
    if mode == "raw":
        code = str(payload.get("code", ""))
    else:
        chips = list(payload.get("chips", []))
        code = build_ep4_code_from_chips(chips)

    result = evaluate_ep4_welch_patch(code)
    result["executed_code"] = code
    result["mode"] = mode
    return JSONResponse(result)


async def api_verify_router(request: Request) -> JSONResponse:
    payload = await request.json()
    lanes: dict[str, str] = payload.get("lanes", {})
    switches: dict[str, bool] = payload.get("switches", {})

    diagnostics: list[str] = []
    lane_labels = {
        "dispatch_1": "Dispatch #1 (Mean Week-24 HbA1c by clinic table summary)",
        "dispatch_2": "Dispatch #2 (Causal Drug vs. Placebo effect size & 95% CI)",
        "dispatch_3": "Dispatch #3 (Day-0 responder forecast for a new individual)",
        "dispatch_4": "Dispatch #4 (Verified protocol guidance with cited abstract IDs)",
    }
    for key, expected in EXPECTED_ROUTER_LANES.items():
        got = str(lanes.get(key, "")).strip().lower()
        if got != expected:
            diagnostics.append(f"LANE MISROUTE on {lane_labels[key]}: assigned '{got or 'none'}', expected '{expected}'.")

    if not bool(switches.get("kill_llm_math", False)):
        diagnostics.append(
            "OVERKILL AI HAZARD: Disconnect the text-generating LLM from CSV arithmetic and -1.0 sentinel checks (use deterministic Python/Pandera!)."
        )
    if not bool(switches.get("kill_obs_causal_ml", False)):
        diagnostics.append(
            "CONFOUNDING HAZARD: Block unrandomized hospital chart ML feature-importance from claiming causal drug efficacy!"
        )

    ok = len(diagnostics) == 0
    return JSONResponse(
        {
            "ok": ok,
            "diagnostics": diagnostics,
            "message": (
                "MORGUE BULKHEAD UNSEALED – SUB-LEVEL B2 FREIGHT ELEVATOR POWERED!"
                if ok
                else "TRIAGE ROUTER INTERLOCK REJECTED – CHECK DIAGNOSTIC STRIP."
            ),
        }
    )


CAMPAIGN_SAVE_PATH = Path.home() / ".cache" / "ddls_game" / "campaign_save.json"
RANK_ORDER = {"S": 3, "A": 2, "B": 1, "C": 0}


def _read_campaign_save() -> dict[str, Any]:
    try:
        if CAMPAIGN_SAVE_PATH.is_file():
            data = json.loads(CAMPAIGN_SAVE_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                data.setdefault("episodes", {})
                return data
    except Exception:
        pass
    return {"episodes": {}, "lastEpisode": 1}


def _merge_and_write_campaign_save(payload: dict[str, Any]) -> dict[str, Any]:
    state = _read_campaign_save()
    episodes = state.setdefault("episodes", {})

    incoming_eps = payload.get("episodes")
    if isinstance(incoming_eps, dict):
        for ep_key, rec in incoming_eps.items():
            if not isinstance(rec, dict) or str(ep_key) not in {"1", "2", "3", "4"}:
                continue
            prev = episodes.get(str(ep_key), {})
            prev_rank = str(prev.get("bestRank", ""))
            new_rank = str(rec.get("bestRank", prev_rank or "B"))
            best_rank = (
                new_rank
                if RANK_ORDER.get(new_rank, 0) >= RANK_ORDER.get(prev_rank, -1)
                else prev_rank
            )
            best_score = max(int(prev.get("bestScore", 0)), int(rec.get("bestScore", 0)))
            prev_t = int(prev.get("bestTimeSec", 0))
            new_t = int(rec.get("bestTimeSec", 0))
            best_time = (
                min(prev_t, new_t)
                if (prev_t > 0 and new_t > 0)
                else (new_t or prev_t)
            )
            episodes[str(ep_key)] = {
                "cleared": bool(rec.get("cleared", True) or prev.get("cleared", False)),
                "bestRank": best_rank,
                "bestScore": best_score,
                "bestTimeSec": best_time,
            }

    if "episode" in payload and str(payload["episode"]) in {"1", "2", "3", "4"}:
        ep_k = str(payload["episode"])
        prev = episodes.get(ep_k, {})
        prev_rank = str(prev.get("bestRank", ""))
        new_rank = str(payload.get("grade", prev_rank or "B"))
        best_rank = (
            new_rank
            if RANK_ORDER.get(new_rank, 0) >= RANK_ORDER.get(prev_rank, -1)
            else prev_rank
        )
        best_score = max(int(prev.get("bestScore", 0)), int(payload.get("score", 0)))
        prev_t = int(prev.get("bestTimeSec", 0))
        new_t = int(payload.get("elapsedSec", 0))
        best_time = (
            min(prev_t, new_t)
            if (prev_t > 0 and new_t > 0)
            else (new_t or prev_t)
        )
        episodes[ep_k] = {
            "cleared": True,
            "bestRank": best_rank,
            "bestScore": best_score,
            "bestTimeSec": best_time,
        }
        state["lastEpisode"] = min(4, int(ep_k) + 1) if int(ep_k) < 4 else 4

    if "lastEpisode" in payload and int(payload.get("lastEpisode") or 1) in {1, 2, 3, 4}:
        state["lastEpisode"] = int(payload["lastEpisode"])

    state["updatedAt"] = int(time.time())
    try:
        CAMPAIGN_SAVE_PATH.parent.mkdir(parents=True, exist_ok=True)
        CAMPAIGN_SAVE_PATH.write_text(json.dumps(state, indent=2), encoding="utf-8")
    except Exception:
        pass
    return state


async def api_campaign_progress(_request: Request) -> JSONResponse:
    return JSONResponse(_read_campaign_save())


async def api_campaign_save(request: Request) -> JSONResponse:
    try:
        payload = await request.json()
    except Exception:
        payload = {}
    saved = _merge_and_write_campaign_save(payload if isinstance(payload, dict) else {})
    return JSONResponse({"ok": True, "campaign": saved})


async def api_session_quit(request: Request) -> JSONResponse:
    try:
        payload = await request.json()
    except Exception:
        payload = {}
    if isinstance(payload, dict) and (payload.get("episodes") or payload.get("episode")):
        _merge_and_write_campaign_save(payload)
    shutdown_server = bool(isinstance(payload, dict) and payload.get("shutdownServer"))
    if shutdown_server:
        threading.Timer(0.35, lambda: os.kill(os.getpid(), signal.SIGTERM)).start()
    return JSONResponse({"ok": True, "shuttingDown": shutdown_server})


def _prewarm_worker() -> None:
    import threading
    threading.Thread(target=_SANDBOX._ensure_started, daemon=True).start()


@asynccontextmanager
async def _lifespan(_app: Starlette):
    _prewarm_worker()
    yield


class _NoCacheMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        req_headers = [
            (k, v)
            for (k, v) in scope.get("headers", [])
            if k.lower() not in (b"if-none-match", b"if-modified-since")
        ]
        clean_scope = {**scope, "headers": req_headers}

        async def _send_no_cache(message):
            if message["type"] == "http.response.start":
                headers = [
                    (k, v)
                    for (k, v) in message.get("headers", [])
                    if k.lower() not in (b"cache-control", b"etag", b"last-modified", b"expires", b"pragma")
                ]
                headers.extend(
                    [
                        (b"cache-control", b"no-store, no-cache, must-revalidate, max-age=0"),
                        (b"pragma", b"no-cache"),
                        (b"expires", b"0"),
                    ]
                )
                message = {**message, "headers": headers}
            await send(message)

        await self.app(clean_scope, receive, _send_no_cache)


def create_app() -> Starlette:
    from starlette.middleware import Middleware

    routes = [
        Route("/api/health", api_health, methods=["GET"]),
        Route("/api/level1/bootstrap", api_bootstrap, methods=["GET"]),
        Route("/api/terminal/verify-radar", api_verify_radar, methods=["POST"]),
        Route("/api/terminal/verify-router", api_verify_router, methods=["POST"]),
        Route("/api/terminal/verify-ep2", api_verify_ep2, methods=["POST"]),
        Route("/api/terminal/verify-ep3", api_verify_ep3, methods=["POST"]),
        Route("/api/terminal/verify-ep4", api_verify_ep4, methods=["POST"]),
        Route("/api/campaign/progress", api_campaign_progress, methods=["GET"]),
        Route("/api/campaign/save", api_campaign_save, methods=["POST"]),
        Route("/api/session/quit", api_session_quit, methods=["POST"]),
        Mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static"),
    ]
    return Starlette(
        debug=False,
        routes=routes,
        lifespan=_lifespan,
        middleware=[Middleware(_NoCacheMiddleware)],
    )


app = create_app()
