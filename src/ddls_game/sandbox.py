"""Warm persistent subprocess Python evaluator for in-game CRT Bio-Terminals across Episodes 01–04 (<10 ms latency + 3.5s timeout kill/respawn)."""

from __future__ import annotations

import json
import selectors
import subprocess
import sys
import textwrap
import threading
from pathlib import Path
from typing import Any


def find_repo_root() -> Path:
    """Locate repository root containing data/raw/subjects.csv."""
    candidates = [
        Path.cwd(),
        *Path.cwd().parents,
        *Path(__file__).resolve().parents,
    ]
    for base in candidates:
        if (base / "data" / "raw" / "subjects.csv").exists():
            return base
    raise FileNotFoundError("Could not locate data/raw/subjects.csv from current directory or package path.")


# ============================================================================
# EPISODE 01 (LESSON 1: PROBLEM FRAMING) CHIP RECIPES
# ============================================================================
LEVEL1_CHIP_RECIPES: dict[str, str] = {
    "merge_sites": 'visits_with_site = visits.merge(subjects[["subject_id", "site_id"]], on="subject_id")',
    "count_unique_patients": 'unique_patients = int(visits_with_site["subject_id"].nunique())',
    "count_raw_rows_bug": "unique_patients = int(len(visits_with_site))",
    "flag_missing_and_sentinel": (
        'missing_hba1c_pct = round(float(visits_with_site["hba1c"].isna().mean() * 100), 1)\n'
        'min_alt = float(visits_with_site["alt"].min())'
    ),
    "drop_sentinel_rows_bug": (
        'visits_with_site = visits_with_site[visits_with_site["alt"] >= 0]\n'
        "missing_hba1c_pct = 0.0\n"
        'min_alt = float(visits_with_site["alt"].min())'
    ),
    "split_by_site_and_unit": (
        'site_means = visits_with_site.groupby("site_id")["hba1c"].mean().round(1).to_dict()\n'
        'unit_counts = {str(k): int(v) for k, v in visits_with_site["hba1c_unit"].value_counts().to_dict().items()}'
    ),
    "pool_all_units_bug": (
        'pooled = round(float(visits_with_site["hba1c"].mean()), 1)\n'
        'site_means = {"ALL_POOLED": pooled}\n'
        'unit_counts = {"UNCHECKED": int(len(visits_with_site))}'
    ),
}


def build_radar_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import pandas as pd",
        "",
        'subjects = pd.read_csv("data/raw/subjects.csv")',
        'visits = pd.read_csv("data/raw/visits.csv")',
        "",
    ]
    for chip_id in chips:
        snippet = LEVEL1_CHIP_RECIPES.get(chip_id)
        if snippet:
            lines.append(snippet)
    lines.extend(
        [
            "",
            'print(f"Visit rows: {len(visits)}")',
            'print(f"Unique patients: {unique_patients}")',
            'print(f"Missing HbA1c: {missing_hba1c_pct}%")',
            'print(f"Minimum ALT (U/L): {min_alt}")',
            'print(f"Mean HbA1c by site: {site_means}")',
            'print(f"HbA1c units: {unit_counts}")',
        ]
    )
    return "\n".join(lines)


# ============================================================================
# EPISODE 02 (LESSON 2: REPRODUCIBLE ANALYSIS) CHIP RECIPES
# ============================================================================
LEVEL2_CHIP_RECIPES: dict[str, str] = {
    "drop_negative_rows_bug": (
        "# Anti-pattern: magic threshold + silently drops entire visit rows!\n"
        'visits_clean = visits[visits["alt"] >= 0].copy()\n'
        "warning_logged = False"
    ),
    "isolate_sentinel_nan_with_warning": (
        "def flag_invalid_alt(df: pd.DataFrame, min_valid: float = 0.0) -> pd.DataFrame:\n"
        '    """Replace negative ALT sentinel values (U/L) with NaN without dropping rows."""\n'
        "    out = df.copy()\n"
        '    mask = out["alt"] < min_valid\n'
        "    if mask.any():\n"
        '        logging.warning(f"Isolated {int(mask.sum())} invalid alt rows (< {min_valid})")\n'
        '        out.loc[mask, "alt"] = np.nan\n'
        "    return out\n\n"
        "visits_clean = flag_invalid_alt(visits, min_valid=0.0)\n"
        "warning_logged = True"
    ),
    "unseeded_row_sample_bug": (
        'spot_ids = visits_clean["subject_id"].sample(2).tolist()'
    ),
    "seeded_patient_rng_42": (
        "rng = np.random.default_rng(42)\n"
        'spot_ids = rng.choice(visits_clean["subject_id"].unique(), size=2, replace=False).tolist()'
    ),
    "skip_provenance_bug": (
        'provenance = {"env": "pip_freeze_unpinned", "raw_mutated": True}'
    ),
    "emit_provenance_receipt": (
        'provenance = {"seed": 42, "env": "uv.lock", "container": "ddls-course:2026.10", "raw_mutated": False}'
    ),
}


def build_ep2_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import logging",
        "import numpy as np",
        "import pandas as pd",
        "",
        "logging.basicConfig(level=logging.INFO)",
        'visits = pd.read_csv("data/raw/visits.csv")',
        "",
    ]
    for cid in chips:
        snippet = LEVEL2_CHIP_RECIPES.get(cid)
        if snippet:
            lines.append(snippet)
            lines.append("")
    lines.extend(
        [
            "rows_kept = int(len(visits_clean))",
            'valid_alt = int(visits_clean["alt"].count())',
            'print({"rows": rows_kept, "valid_alt": valid_alt, "spot": spot_ids})',
        ]
    )
    return "\n".join(lines)


# ============================================================================
# EPISODE 03 (LESSON 3: ANALYSIS-READY DATA ENGINEERING) CHIP RECIPES
# ============================================================================
LEVEL3_CHIP_RECIPES: dict[str, str] = {
    "leave_dups_and_sentinels_bug": (
        "visits = visits_raw.copy()\n"
        "orphans_checked = False"
    ),
    "dedup_orphan_and_nan_sentinel": (
        "visits = visits_raw.drop_duplicates().copy()\n"
        'assert visits["subject_id"].isin(subjects["subject_id"]).all(), "Orphan subject_id!"\n'
        'visits.loc[visits["alt"] == -1.0, "alt"] = np.nan\n'
        "orphans_checked = True"
    ),
    "keep_mixed_mmol_bug": (
        'visits["unit_harmonized"] = False'
    ),
    "harmonize_mmol_to_pct": (
        'is_mmol = visits["hba1c_unit"] == "mmol/mol"\n'
        'visits["unit_harmonized"] = is_mmol\n'
        'visits.loc[is_mmol, "hba1c"] = (visits.loc[is_mmol, "hba1c"] / 10.929) + 2.15\n'
        'visits.loc[is_mmol, "hba1c_unit"] = "%"'
    ),
    "child_to_child_join_bug": (
        'visits_ae = visits.merge(adverse_events, on="subject_id", how="left")\n'
        'visits_clean = visits_ae.merge(subjects[["subject_id", "site_id", "group"]], on="subject_id")'
    ),
    "many_to_one_parent_join": (
        'subject_info = subjects[["subject_id", "site_id", "group"]]\n'
        'visits_clean = visits.merge(subject_info, on="subject_id", how="left", validate="many_to_one")'
    ),
    "append_csv_mode_a_bug": (
        "# Anti-pattern: mode='a' CSV append doubles 935 -> 1,870 rows on crash retry & loses dtypes!\n"
        "idempotent_parquet = False\n"
        "rerun_row_count = int(len(visits_clean)) * 2"
    ),
    "atomic_parquet_overwrite": (
        "# Atomic single-file visits_clean.parquet overwrite: 1 or 10 runs = 935 typed rows (25 KB vs 54 KB CSV)\n"
        "idempotent_parquet = True\n"
        "rerun_row_count = int(len(visits_clean))"
    ),
}


def build_ep3_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import numpy as np",
        "import pandas as pd",
        "",
        'subjects = pd.read_csv("data/raw/subjects.csv")',
        'visits_raw = pd.read_csv("data/raw/visits.csv")',
        'adverse_events = pd.read_csv("data/raw/adverse_events.csv")',
        "",
    ]
    for cid in chips:
        snippet = LEVEL3_CHIP_RECIPES.get(cid)
        if snippet:
            lines.append(snippet)
            lines.append("")
    lines.extend(
        [
            'clean_site_means = visits_clean.groupby("site_id")["hba1c"].mean().round(2).to_dict()',
            'min_alt = round(float(visits_clean["alt"].min()), 1)',
            'print(f"Clean visits: {len(visits_clean)} | Min ALT: {min_alt}")',
            'print(f"Mean HbA1c by site: {clean_site_means}")',
        ]
    )
    return "\n".join(lines)


# ============================================================================
# EPISODE 04 (LESSON 4: STATISTICS & EXPERIMENTAL DESIGN) CHIP RECIPES
# ============================================================================
LEVEL4_CHIP_RECIPES: dict[str, str] = {
    "unharmonized_clustered_visits_bug": (
        'merged = visits_raw.merge(subjects[["subject_id", "group"]], on="subject_id")\n'
        'drug = merged.loc[merged["group"] == "Drug", "hba1c"].dropna()\n'
        'placebo = merged.loc[merged["group"] == "Placebo", "hba1c"].dropna()'
    ),
    "harmonize_and_pivot_patient_change": (
        "visits = visits_raw.drop_duplicates().copy()\n"
        'is_mmol = visits["hba1c_unit"] == "mmol/mol"\n'
        'visits.loc[is_mmol, "hba1c"] = (visits.loc[is_mmol, "hba1c"] / 10.929) + 2.15\n'
        'wide_hba1c = visits.pivot(index="subject_id", columns="visit", values="hba1c")\n'
        'wide_hba1c["change"] = wide_hba1c["Week24"] - wide_hba1c["Day0"]\n'
        'evaluable = subjects.merge(wide_hba1c[["change"]].dropna(), on="subject_id")\n'
        'drug = evaluable.loc[evaluable["group"] == "Drug", "change"]\n'
        'placebo = evaluable.loc[evaluable["group"] == "Placebo", "change"]'
    ),
    "bare_pvalue_no_ci_bug": (
        "welch = stats.ttest_ind(drug, placebo, equal_var=True)\n"
        "effect_diff = round(float(drug.mean() - placebo.mean()), 2)\n"
        "ci_low, ci_high = 0.0, 0.0\n"
        "t_stat = round(float(welch.statistic), 2)"
    ),
    "welch_effect_and_95ci": (
        "welch = stats.ttest_ind(drug, placebo, equal_var=False)\n"
        "ci = welch.confidence_interval(confidence_level=0.95)\n"
        "effect_diff = round(float(drug.mean() - placebo.mean()), 2)\n"
        "ci_low = round(float(ci.low), 2)\n"
        "ci_high = round(float(ci.high), 2)\n"
        "t_stat = round(float(welch.statistic), 2)"
    ),
    "unadjusted_20_markers_bug": (
        "bonferroni_cutoff = 0.05  # Lets fake biomarker M07 (p=0.031) slip through!"
    ),
    "bonferroni_20_markers_guard": (
        "bonferroni_cutoff = round(0.05 / 20, 4)  # 0.0025 blocks fake hit M07 (p=0.031)!"
    ),
}


def build_ep4_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import pandas as pd",
        "from scipy import stats",
        "",
        'subjects = pd.read_csv("data/raw/subjects.csv")',
        'visits_raw = pd.read_csv("data/raw/visits.csv")',
        "",
    ]
    for cid in chips:
        snippet = LEVEL4_CHIP_RECIPES.get(cid)
        if snippet:
            lines.append(snippet)
            lines.append("")
    lines.extend(
        [
            'print(f"n=({len(drug)}, {len(placebo)}), diff={effect_diff:+.2f}%")',
            'print(f"95% CI=[{ci_low:.2f}%, {ci_high:.2f}%], t={t_stat:.2f}, cutoff={bonferroni_cutoff}")',
        ]
    )
    return "\n".join(lines)


_WORKER_SCRIPT = textwrap.dedent(
    """
    import io
    import json
    import logging
    import sys
    from contextlib import redirect_stdout, redirect_stderr
    import numpy as np
    import pandas as pd
    from scipy import stats

    print(json.dumps({"ready": True}), flush=True)

    for raw_line in sys.stdin:
        raw_line = raw_line.strip()
        if not raw_line:
            continue
        req = json.loads(raw_line)
        user_code = req.get("code", "")
        task = req.get("task", "ep1_radar")

        ns = {"__name__": "__main__"}
        buf = io.StringIO()

        root_logger = logging.getLogger()
        for h in list(root_logger.handlers):
            root_logger.removeHandler(h)
        log_handler = logging.StreamHandler(buf)
        log_handler.setFormatter(logging.Formatter("%(levelname)s:%(name)s:%(message)s"))
        root_logger.addHandler(log_handler)
        root_logger.setLevel(logging.INFO)

        try:
            with redirect_stdout(buf), redirect_stderr(buf):
                exec(compile(user_code, f"{task}_patch.py", "exec"), ns)
        except Exception as exc:
            print(json.dumps({
                "ok": False,
                "phase": "runtime_error",
                "stdout": buf.getvalue()[-1500:],
                "error": f"{type(exc).__name__}: {exc}",
                "diagnostics": [f"{type(exc).__name__}: {exc}"],
            }), flush=True)
            continue

        out_text = buf.getvalue().strip()

        if task == "ep2_lockdrive":
            vc = ns.get("visits_clean")
            rows_kept = ns.get("rows_kept")
            valid_alt = ns.get("valid_alt")
            spot_ids = ns.get("spot_ids")
            prov = ns.get("provenance")
            if isinstance(vc, pd.DataFrame):
                if rows_kept is None:
                    rows_kept = int(len(vc))
                if valid_alt is None and "alt" in vc.columns:
                    valid_alt = int(vc["alt"].count())

            warned = ("WARNING:" in out_text) or bool(ns.get("warning_logged"))
            prov_ok = True
            if isinstance(prov, dict) and (prov.get("raw_mutated") is True or prov.get("env") == "pip_freeze_unpinned"):
                prov_ok = False

            diagnostics = []
            if rows_kept != 938 or valid_alt != 936:
                diagnostics.append(
                    f"SIGNAL DESTROYED: Expected 938 visit rows preserved with 936 valid ALT (got rows={rows_kept!r}, valid_alt={valid_alt!r}). Isolate alt < 0 as NaN – never delete whole visit rows!"
                )
            if not warned:
                diagnostics.append(
                    "SILENT MUTATION: Emit a logging.warning(...) audit record when isolating the 2 negative ALT sentinel rows."
                )
            if spot_ids != ["SUBJ-022", "SUBJ-186"]:
                diagnostics.append(
                    f"NON-DETERMINISTIC SPOT CHECK: Seed np.random.default_rng(42) over unique subject_id values to reproduce ['SUBJ-022', 'SUBJ-186'] (got {spot_ids!r})."
                )
            if not prov_ok:
                diagnostics.append(
                    "PROVENANCE DRIFT: Lock environment to uv.lock + container tag ddls-course:2026.10 and keep data/raw/ immutable."
                )

            passed = len(diagnostics) == 0
            print(json.dumps({
                "ok": passed,
                "phase": "verified" if passed else "assertion_failed",
                "stdout": out_text,
                "diagnostics": diagnostics,
                "metrics": {
                    "rows_kept": rows_kept,
                    "valid_alt": valid_alt,
                    "warning_logged": warned,
                    "spot_ids": spot_ids if isinstance(spot_ids, list) else [],
                    "provenance_ok": prov_ok,
                },
            }), flush=True)
            continue

        if task == "ep3_pipeline":
            vc = ns.get("visits_clean")
            clean_rows = int(len(vc)) if isinstance(vc, pd.DataFrame) else ns.get("clean_rows")
            min_alt = ns.get("min_alt")
            site_means = ns.get("clean_site_means")
            has_harm_flag = False
            if isinstance(vc, pd.DataFrame):
                if min_alt is None and "alt" in vc.columns:
                    min_alt = round(float(vc["alt"].min()), 1)
                if site_means is None and "site_id" in vc.columns and "hba1c" in vc.columns:
                    site_means = vc.groupby("site_id")["hba1c"].mean().round(2).to_dict()
                has_harm_flag = "unit_harmonized" in vc.columns and bool(vc["unit_harmonized"].any())
            if isinstance(site_means, pd.Series):
                site_means = site_means.round(2).to_dict()

            diagnostics = []
            if clean_rows != 935:
                diagnostics.append(
                    f"JOIN / DEDUP FAULT: Expected 935 deduplicated many-to-one visit rows, got {clean_rows!r} (1,055 means you joined visits directly to multi-row adverse_events!)."
                )
            if min_alt is None or round(float(min_alt), 1) != 8.0:
                diagnostics.append(
                    f"SENTINEL SURVIVED: Isolate alt == -1.0 as NaN so true physiological minimum ALT is 8.0 U/L (got {min_alt!r})."
                )
            site_c_val = round(float(site_means.get("SiteC", 0.0)), 2) if isinstance(site_means, dict) else 0.0
            if site_c_val != 7.67 or not has_harm_flag:
                diagnostics.append(
                    f"UNIT HARMONIZATION FAULT: Convert mmol/mol via (hba1c / 10.929) + 2.15 and set unit_harmonized flag so SiteC averages 7.67% (got {site_c_val!r})."
                )
            idempotent_ok = bool(ns.get("idempotent_parquet", True))
            if not idempotent_ok:
                diagnostics.append(
                    "NON-IDEMPOTENT WRITE FAULT: Never use mode='a' CSV append (crash retries double 935 -> 1,870 rows and lose dtypes). Use atomic visits_clean.parquet overwrite (idempotent_parquet = True)!"
                )

            passed = len(diagnostics) == 0
            print(json.dumps({
                "ok": passed,
                "phase": "verified" if passed else "assertion_failed",
                "stdout": out_text,
                "diagnostics": diagnostics,
                "metrics": {
                    "clean_rows": clean_rows,
                    "min_alt": min_alt,
                    "site_means": site_means if isinstance(site_means, dict) else {},
                    "unit_harmonized": has_harm_flag,
                    "idempotent_parquet": idempotent_ok,
                },
            }), flush=True)
            continue

        if task == "ep4_welch":
            drug = ns.get("drug")
            placebo = ns.get("placebo")
            n_drug = int(len(drug)) if drug is not None and hasattr(drug, "__len__") else 0
            n_placebo = int(len(placebo)) if placebo is not None and hasattr(placebo, "__len__") else 0
            effect_diff = ns.get("effect_diff")
            ci_low = ns.get("ci_low")
            ci_high = ns.get("ci_high")
            t_stat = ns.get("t_stat")
            bonf = ns.get("bonferroni_cutoff", 0.0025)

            if effect_diff is None and n_drug > 0 and n_placebo > 0:
                effect_diff = round(float(np.mean(drug) - np.mean(placebo)), 2)
            if (ci_low is None or ci_high is None) and n_drug > 1 and n_placebo > 1:
                w = stats.ttest_ind(drug, placebo, equal_var=False)
                c = w.confidence_interval(confidence_level=0.95)
                ci_low = round(float(c.low), 2)
                ci_high = round(float(c.high), 2)
                t_stat = round(float(w.statistic), 2)

            diagnostics = []
            if (n_drug, n_placebo) != (101, 115):
                diagnostics.append(
                    f"PSEUDO-REPLICATION / COHORT FAULT: Pivot harmonized visits to 1 change score (Week24 - Day0) per patient -> expected n=(101, 115), got n=({n_drug}, {n_placebo})."
                )
            if effect_diff is None or round(float(effect_diff), 2) != -1.19:
                diagnostics.append(
                    f"SIGNAL BURIED IN NOISE: Harmonize mmol/mol first so Drug minus Placebo HbA1c change equals -1.19% (got {effect_diff!r})."
                )
            if ci_low is None or ci_high is None or round(float(ci_low), 2) != -1.30 or round(float(ci_high), 2) != -1.08:
                diagnostics.append(
                    f"MISSING / WRONG 95% CI: Run Welch's t-test (equal_var=False) and report 95% CI [-1.30%, -1.08%] (got [{ci_low!r}, {ci_high!r}])."
                )
            if round(float(bonf), 4) != 0.0025:
                diagnostics.append(
                    f"MULTIPLE-TESTING LEAK: Set 20-marker Bonferroni cutoff to 0.05 / 20 = 0.0025 to block fake hit M07 (p=0.031)."
                )

            passed = len(diagnostics) == 0
            print(json.dumps({
                "ok": passed,
                "phase": "verified" if passed else "assertion_failed",
                "stdout": out_text,
                "diagnostics": diagnostics,
                "metrics": {
                    "n_drug": n_drug,
                    "n_placebo": n_placebo,
                    "effect_diff": effect_diff,
                    "ci_low": ci_low,
                    "ci_high": ci_high,
                    "t_stat": t_stat,
                    "bonferroni_cutoff": bonf,
                },
            }), flush=True)
            continue

        # Default: Episode 01 Radar Framing Audit
        unique_patients = ns.get("unique_patients")
        site_means = ns.get("site_means")
        unit_counts = ns.get("unit_counts")
        min_alt = ns.get("min_alt")
        missing_pct = ns.get("missing_hba1c_pct")

        if "visits_with_site" in ns and isinstance(ns["visits_with_site"], pd.DataFrame):
            df = ns["visits_with_site"]
            if unique_patients is None and "subject_id" in df.columns:
                unique_patients = int(df["subject_id"].nunique())
            if site_means is None and "site_id" in df.columns and "hba1c" in df.columns:
                site_means = df.groupby("site_id")["hba1c"].mean().round(1).to_dict()
            if unit_counts is None and "hba1c_unit" in df.columns:
                unit_counts = {str(k): int(v) for k, v in df["hba1c_unit"].value_counts().to_dict().items()}
            if min_alt is None and "alt" in df.columns:
                min_alt = float(df["alt"].min())
            if missing_pct is None and "hba1c" in df.columns:
                missing_pct = round(float(df["hba1c"].isna().mean() * 100), 1)

        if isinstance(site_means, pd.Series):
            site_means = site_means.round(1).to_dict()
        if isinstance(unit_counts, pd.Series):
            unit_counts = {str(k): int(v) for k, v in unit_counts.to_dict().items()}

        diagnostics = []
        if unique_patients != 240:
            diagnostics.append(
                f"UNIT-OF-ANALYSIS FAULT: Radar counted {unique_patients!r} patients instead of 240 unique subject_id wristbands (938 is visit rows!)."
            )
        if not isinstance(site_means, dict) or round(float(site_means.get("SiteC", 0.0)), 1) != 36.1:
            diagnostics.append(
                "SITE ARTIFACT BLINDNESS: Group HbA1c by site_id so SiteC's 36.1 average stands out against 7.7% at SiteA/SiteB."
            )
        if not isinstance(unit_counts, dict) or int(unit_counts.get("mmol/mol", 0)) != 120:
            diagnostics.append(
                "UNIT DRIFT UNDETECTED: Inspect hba1c_unit value_counts() to expose the 120 European mmol/mol rows mixed with 818 '%' rows."
            )
        if min_alt != -1.0:
            diagnostics.append(
                "SENTINEL LOSS: Do NOT delete rows with alt == -1.0 yet – expose min_alt == -1.0 so valid blood-sugar readings for SUBJ-019 & SUBJ-142 stay intact!"
            )

        passed = len(diagnostics) == 0
        print(json.dumps({
            "ok": passed,
            "phase": "verified" if passed else "assertion_failed",
            "stdout": out_text,
            "diagnostics": diagnostics,
            "metrics": {
                "visit_rows": 938,
                "unique_patients": unique_patients,
                "missing_hba1c_pct": missing_pct if missing_pct is not None else 1.5,
                "min_alt": min_alt,
                "site_means": site_means,
                "unit_counts": unit_counts,
            },
        }), flush=True)
    """
)


class WarmSandboxWorker:
    """Persistent child Python worker with pre-imported numpy/pandas/scipy and hard execution timeout."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._proc: subprocess.Popen[str] | None = None

    def _ensure_started(self) -> subprocess.Popen[str]:
        if self._proc is not None and self._proc.poll() is None:
            return self._proc
        repo_root = find_repo_root()
        proc = subprocess.Popen(
            [sys.executable, "-u", "-c", _WORKER_SCRIPT],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            cwd=str(repo_root),
        )
        sel = selectors.DefaultSelector()
        assert proc.stdout is not None
        sel.register(proc.stdout, selectors.EVENT_READ)
        events = sel.select(timeout=45.0)
        sel.close()
        if not events:
            proc.kill()
            raise RuntimeError("Sandbox worker failed to initialize within 45s.")
        _ = proc.stdout.readline()
        self._proc = proc
        return proc

    def _kill(self) -> None:
        if self._proc is not None:
            try:
                self._proc.kill()
                self._proc.wait(timeout=1.0)
            except Exception:
                pass
            self._proc = None

    def execute(self, user_code: str, timeout_sec: float = 3.0, task: str = "ep1_radar") -> dict[str, Any]:
        with self._lock:
            try:
                proc = self._ensure_started()
                assert proc.stdin is not None and proc.stdout is not None
                proc.stdin.write(json.dumps({"code": user_code, "task": task}) + "\n")
                proc.stdin.flush()

                sel = selectors.DefaultSelector()
                sel.register(proc.stdout, selectors.EVENT_READ)
                events = sel.select(timeout=timeout_sec)
                sel.close()
                if not events:
                    self._kill()
                    return {
                        "ok": False,
                        "phase": "timeout",
                        "stdout": "",
                        "error": f"EXECUTION TIMEOUT ({timeout_sec:.1f}s): Infinite loop aborted by watchdog.",
                        "diagnostics": ["Keep the calculation vectorized in pandas/SciPy (< 50 ms)."],
                    }
                line = proc.stdout.readline().strip()
                if not line:
                    self._kill()
                    return {
                        "ok": False,
                        "phase": "crash",
                        "stdout": "",
                        "error": "Kernel reset unexpectedly.",
                        "diagnostics": ["Try running the patch again."],
                    }
                return json.loads(line)
            except Exception as exc:
                self._kill()
                return {
                    "ok": False,
                    "phase": "crash",
                    "stdout": "",
                    "error": str(exc),
                    "diagnostics": [str(exc)],
                }


_SANDBOX = WarmSandboxWorker()


def evaluate_level1_radar_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep1_radar")


def evaluate_ep2_lockdrive_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep2_lockdrive")


def evaluate_ep3_pipeline_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep3_pipeline")


def evaluate_ep4_welch_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep4_welch")
