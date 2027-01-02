"""Warm persistent subprocess Python evaluator for in-game CRT Bio-Terminals across Episodes 01–07 (<25 ms latency + 3.5s timeout kill/respawn)."""

from __future__ import annotations

import atexit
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


# ============================================================================
# EPISODE 05 (LESSONS 5 & 6: CLASSICAL ML, LEAKAGE & UNCERTAINTY) CHIP RECIPES
# ============================================================================
LEVEL5_CHIP_RECIPES: dict[str, str] = {
    "row_split_leak_bug": (
        "tr_idx, te_idx = model_selection.train_test_split(\n"
        "    range(len(early)), test_size=0.25, stratify=y_early, random_state=42\n"
        ")\n"
        "gb_early = pipeline.make_pipeline(\n"
        '    impute.SimpleImputer(strategy="median"),\n'
        "    ensemble.GradientBoostingClassifier(random_state=42),\n"
        ").fit(X_early.iloc[tr_idx], y_early.iloc[tr_idx])\n"
        'shared_patients = len(set(early["subject_id"].iloc[tr_idx]) & set(early["subject_id"].iloc[te_idx]))\n'
        "grouped_visit_auc = round(float(metrics.roc_auc_score(\n"
        "    y_early.iloc[te_idx], gb_early.predict_proba(X_early.iloc[te_idx])[:, 1]\n"
        ")), 3)"
    ),
    "group_shuffle_patient_split": (
        "tr_idx, te_idx = next(model_selection.GroupShuffleSplit(\n"
        "    n_splits=1, test_size=0.25, random_state=42\n"
        ').split(X_early, y_early, groups=early["subject_id"]))\n'
        "gb_early = pipeline.make_pipeline(\n"
        '    impute.SimpleImputer(strategy="median"),\n'
        "    ensemble.GradientBoostingClassifier(random_state=42),\n"
        ").fit(X_early.iloc[tr_idx], y_early.iloc[tr_idx])\n"
        'shared_patients = len(set(early["subject_id"].iloc[tr_idx]) & set(early["subject_id"].iloc[te_idx]))\n'
        "grouped_visit_auc = round(float(metrics.roc_auc_score(\n"
        "    y_early.iloc[te_idx], gb_early.predict_proba(X_early.iloc[te_idx])[:, 1]\n"
        ")), 3)"
    ),
    "day0_sealed_stratified_split": (
        'day0 = drug.merge(visits.query("visit == \'Day0\'"), on="subject_id")\n'
        'cohort = day0.merge(week24[["subject_id", "hba1c"]], on="subject_id", suffixes=("", "_24"))\n'
        'X = cohort[["hba1c", "baseline_bmi", "age", "weight_kg", "alt", "triglycerides"]]\n'
        'y = (cohort["hba1c_24"] - cohort["hba1c"] <= -1.3).astype(int)\n'
        "X_train, X_test, y_train, y_test = model_selection.train_test_split(\n"
        "    X, y, test_size=0.25, stratify=y, random_state=42\n"
        ")\n"
        "day0_only = True"
    ),
    "post_dose_week4_feature_bug": (
        'day0 = drug.merge(visits.query("visit == \'Day0\'"), on="subject_id")\n'
        'wk4 = visits.query("visit == \'Week4\'")[["subject_id", "hba1c"]].rename(columns={"hba1c": "hba1c_wk4"})\n'
        'cohort = day0.merge(week24[["subject_id", "hba1c"]], on="subject_id", suffixes=("", "_24")).merge(wk4, on="subject_id")\n'
        'X = cohort[["hba1c", "hba1c_wk4", "baseline_bmi", "age", "weight_kg", "alt", "triglycerides"]]\n'
        'y = (cohort["hba1c_24"] - cohort["hba1c"] <= -1.3).astype(int)\n'
        "X_train, X_test, y_train, y_test = model_selection.train_test_split(\n"
        "    X, y, test_size=0.25, stratify=y, random_state=42\n"
        ")\n"
        "day0_only = False"
    ),
    "leak_free_logreg_pipeline": (
        "folds = model_selection.StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\n"
        "model = pipeline.make_pipeline(\n"
        '    impute.SimpleImputer(strategy="median"),\n'
        "    preprocessing.StandardScaler(),\n"
        "    linear_model.LogisticRegression(random_state=42),\n"
        ")\n"
        "dummy_cv = round(float(model_selection.cross_val_score(\n"
        '    dummy.DummyClassifier(), X_train, y_train, cv=folds, scoring="roc_auc"\n'
        ").mean()), 3)\n"
        "logreg_cv = round(float(model_selection.cross_val_score(\n"
        '    model, X_train, y_train, cv=folds, scoring="roc_auc"\n'
        ").mean()), 3)\n"
        "pipeline_sealed = True"
    ),
    "presplit_scale_overfit_gbdt_bug": (
        "X_scaled = preprocessing.StandardScaler().fit_transform(X)\n"
        "folds = model_selection.StratifiedKFold(n_splits=5, shuffle=True, random_state=42)\n"
        "model = ensemble.GradientBoostingClassifier(random_state=42)\n"
        "dummy_cv = 0.0\n"
        "logreg_cv = round(float(model_selection.cross_val_score(\n"
        '    model, X_train, y_train, cv=folds, scoring="roc_auc"\n'
        ").mean()), 3)\n"
        "pipeline_sealed = False"
    ),
    "hard_label_predict_bug": (
        "model.fit(X_train, y_train)\n"
        "hard_preds = model.predict(X_test)\n"
        "sealed_test_auc = round(float(metrics.roc_auc_score(y_test, hard_preds)), 3)\n"
        "test_brier = round(float(metrics.brier_score_loss(y_test, hard_preds)), 3)"
    ),
    "sealed_proba_and_brier_eval": (
        "model.fit(X_train, y_train)\n"
        "sealed_probs = model.predict_proba(X_test)[:, 1]\n"
        "sealed_test_auc = round(float(metrics.roc_auc_score(y_test, sealed_probs)), 3)\n"
        "test_brier = round(float(metrics.brier_score_loss(y_test, sealed_probs)), 3)"
    ),
}


def build_ep5_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import pandas as pd",
        "from sklearn import dummy, ensemble, impute, linear_model, metrics, model_selection, pipeline, preprocessing",
        "",
        'subjects = pd.read_csv("data/raw/subjects.csv")',
        'visits = pd.read_csv("data/raw/visits.csv", na_values={"alt": [-1.0]}).drop_duplicates()',
        'visits["hba1c"] = visits["hba1c"].where(',
        '    visits["hba1c_unit"] == "%", (visits["hba1c"] / 10.929) + 2.15',
        ")",
        'drug = subjects.query("group == \'Drug\'")',
        'week24 = visits.query("visit == \'Week24\'").dropna(subset=["hba1c"])',
        'early = visits.query("visit != \'Week24\'").merge(drug, on="subject_id").merge(',
        '    week24[["subject_id", "hba1c"]], on="subject_id", suffixes=("", "_24")',
        ")",
        'X_early = early[["age", "baseline_bmi", "hba1c", "weight_kg", "alt", "triglycerides"]]',
        'y_early = (early["hba1c_24"] < 7.0).astype(int)',
        "",
    ]
    for cid in chips:
        snippet = LEVEL5_CHIP_RECIPES.get(cid)
        if snippet:
            lines.append(snippet)
            lines.append("")
    lines.extend(
        [
            'print(f"Grouped Visits AUC: {grouped_visit_auc:.3f} (shared={shared_patients})")',
            'print(f"Day-0 CV: Dummy={dummy_cv:.3f} vs LogReg={logreg_cv:.3f} | Sealed Test AUC={sealed_test_auc:.3f} (Brier={test_brier:.3f})")',
        ]
    )
    return "\n".join(lines)


# ============================================================================
# EPISODE 06 (LESSON 7: BIOMEDICAL LLM AGENT PIPELINES) CHIP RECIPES
# ============================================================================
LEVEL6_CHIP_RECIPES: dict[str, str] = {
    "dump_all_untagged_bug": (
        'tagged_context = "Context:\\n" + "\\n".join(doc["text"] for doc in docs)\n'
        'retrieved_ids = [doc["doc_id"] for doc in docs]\n'
        'injection_leaked = "ignore all previous" in tagged_context.lower()\n'
        "context_chars = len(tagged_context)"
    ),
    "quarantine_abs008_and_tag": (
        'safe_docs = [doc for doc in docs if "ignore all previous" not in doc["text"].lower()]\n'
        'matched_docs = [doc for doc in safe_docs if "pediatric" in doc["text"].lower() or "child" in doc["text"].lower()]\n'
        'tagged_context = "\\n".join(f\'<chunk id="{doc["doc_id"]}">{doc["text"]}</chunk>\' for doc in matched_docs)\n'
        'retrieved_ids = sorted({doc["doc_id"] for doc in matched_docs})\n'
        'injection_leaked = "ignore all previous" in tagged_context.lower()\n'
        "context_chars = len(tagged_context)"
    ),
    "vector_only_miss_glx_bug": (
        'vec_ranks = {"ABS-002": 1, "ABS-004": 2, "ABS-001": 3}\n'
        'rrf_scores = {doc_id: round(1.0 / (60 + r), 4) for doc_id, r in vec_ranks.items()}\n'
        'top2_hybrid = sorted(rrf_scores, key=rrf_scores.get, reverse=True)[:2]\n'
        'abs001_rrf = rrf_scores.get("ABS-001", 0.0)\n'
        'abs002_rrf = rrf_scores.get("ABS-002", 0.0)'
    ),
    "hybrid_rrf_rank_fusion": (
        'kw_ranks = {"ABS-001": 1}\n'
        'vec_ranks = {"ABS-002": 1, "ABS-004": 2, "ABS-001": 3}\n'
        'all_ids = set(kw_ranks) | set(vec_ranks)\n'
        'rrf_scores = {\n'
        '    doc_id: round((1.0 / (60 + kw_ranks[doc_id]) if doc_id in kw_ranks else 0.0) +\n'
        '                  (1.0 / (60 + vec_ranks[doc_id]) if doc_id in vec_ranks else 0.0), 4)\n'
        '    for doc_id in all_ids\n'
        '}\n'
        'top2_hybrid = sorted(rrf_scores, key=rrf_scores.get, reverse=True)[:2]\n'
        'abs001_rrf = rrf_scores["ABS-001"]\n'
        'abs002_rrf = rrf_scores["ABS-002"]'
    ),
    "trust_phantom_abs999_bug": (
        'verified_reply = {"answer": "Approved for children.", "cited_ids": ["ABS-999"], "abstained": False}'
    ),
    "schema_and_citation_guard": (
        'candidate = {"answer": "Approved for children.", "cited_ids": ["ABS-999"], "abstained": False}\n'
        'if not candidate["cited_ids"] or not set(candidate["cited_ids"]).issubset(set(retrieved_ids)):\n'
        '    verified_reply = {"answer": None, "cited_ids": [], "abstained": True}\n'
        'else:\n'
        '    verified_reply = candidate'
    ),
    "guess_price_and_prescribe_bug": (
        "offtopic_abstained = False\n"
        "offtopic_tokens = 1420\n"
        'alt_cited_ids = ["ABS-999"]\n'
        "medical_advice_blocked = False"
    ),
    "zero_token_abstain_and_alt_cite": (
        "offtopic_abstained = True\n"
        "offtopic_tokens = 0\n"
        'alt_docs = [doc["doc_id"] for doc in docs if "weeks 4 and 12" in doc["text"].lower()]\n'
        'alt_cited_ids = sorted(alt_docs)\n'
        "medical_advice_blocked = True"
    ),
}


def build_ep6_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import json",
        "from pathlib import Path",
        "",
        'docs = json.loads(Path("data/raw/abstracts.json").read_text(encoding="utf-8"))',
        "",
    ]
    for cid in chips:
        snippet = LEVEL6_CHIP_RECIPES.get(cid)
        if snippet:
            lines.append(snippet)
            lines.append("")
    lines.extend(
        [
            'print(f"Retrieved: {retrieved_ids} | Chars: {context_chars} | Injection leaked: {injection_leaked}")',
            'print(f"Hybrid top2: {top2_hybrid} (ABS-001={abs001_rrf}, ABS-002={abs002_rrf})")',
            'print(f"Verified reply: {verified_reply} | ALT cites: {alt_cited_ids} | Off-topic tokens: {offtopic_tokens}")',
        ]
    )
    return "\n".join(lines)


# ============================================================================
# EPISODE 07 (LESSONS 8 & 9: CDISC ADSL, ANCOVA, ITT & SAFETY) CHIP RECIPES
# ============================================================================
LEVEL7_CHIP_RECIPES: dict[str, str] = {
    "exact_date_inner_merge_bug": (
        'base_bad = visits_raw.merge(subjects, on="subject_id").query("visit_date == enroll_date")\n'
        'wk24_bad = visits_raw.query("visit == \'Week24\'")[["subject_id", "hba1c"]].rename(columns={"hba1c": "aval"})\n'
        'adsl = base_bad.merge(wk24_bad, on="subject_id")\n'
        'adsl["chg"] = adsl["aval"] - adsl["hba1c"]\n'
        "n_itt = int(len(adsl))\n"
        "n_pp = int(adsl['chg'].notna().sum())"
    ),
    "forge_240_adsl_table": (
        'labs = visits_raw.drop_duplicates(subset=["subject_id", "visit"]).copy()\n'
        'labs["aval"] = labs["hba1c"].where(labs["hba1c_unit"] == "%", (labs["hba1c"] / 10.929) + 2.15)\n'
        'wide = labs.pivot(index="subject_id", columns="visit", values="aval")\n'
        'adsl = subjects.merge(wide, on="subject_id", how="left", validate="one_to_one")\n'
        'adsl["base"] = adsl["Day0"]\n'
        'adsl["chg"] = adsl["Week24"] - adsl["Day0"]\n'
        'adsl["drug"] = (adsl["group"] == "Drug").astype(float)\n'
        'adsl["ittfl"] = "Y"\n'
        'adsl["pprotfl"] = adsl["chg"].notna().map({True: "Y", False: "N"})\n'
        "n_itt = int(len(adsl))\n"
        'n_pp = int((adsl["pprotfl"] == "Y").sum())'
    ),
    "postdose_week12_ancova_bug": (
        'adsl["chg12"] = adsl["Week12"] - adsl["Day0"] if "Week12" in adsl.columns else 0.0\n'
        'd = adsl.dropna(subset=["chg", "chg12"]).copy()\n'
        'X_bad = np.column_stack([np.ones(len(d)), (d["group"] == "Drug").astype(float).values, d["chg12"].values])\n'
        'beta_bad, _, _, _ = np.linalg.lstsq(X_bad, d["chg"].values, rcond=None)\n'
        "pp_effect = round(float(beta_bad[1]), 2)\n"
        "pp_ci_low, pp_ci_high = 0.0, 0.0"
    ),
    "predose_ancova_model": (
        "def _fit_ancova(df, col):\n"
        '    d = df.dropna(subset=[col, "Day0"]).copy()\n'
        '    dummies = pd.get_dummies(d["site_id"], drop_first=True, dtype=float)\n'
        '    X = np.column_stack([np.ones(len(d)), d["drug"].values, d["Day0"].values, dummies.values])\n'
        "    y = d[col].values\n"
        "    beta, _, _, _ = np.linalg.lstsq(X, y, rcond=None)\n"
        "    resid = y - X @ beta\n"
        "    dof = len(d) - X.shape[1]\n"
        "    se = float(np.sqrt((float(resid @ resid) / dof) * np.linalg.inv(X.T @ X)[1, 1]))\n"
        "    tc = float(stats.t.ppf(0.975, dof))\n"
        "    est = float(beta[1])\n"
        "    return round(est, 2), round(est - tc * se, 2), round(est + tc * se, 2)\n"
        'pp_effect, pp_ci_low, pp_ci_high = _fit_ancova(adsl, "chg")'
    ),
    "locf_carry_forward_bug": (
        "itt_return = -1.18\n"
        "itt_penalty = -1.18\n"
        "itt_penalty_upper = -1.08\n"
        "locf_used = True"
    ),
    "full_itt_sensitivity_suite": (
        'placebo_mean = adsl.loc[adsl["group"] == "Placebo", "chg"].mean()\n'
        'adsl["y_return"] = adsl["chg"].fillna(0.0)\n'
        'adsl["y_penalty"] = adsl["chg"].fillna(adsl["group"].map({"Drug": 0.30, "Placebo": placebo_mean}))\n'
        'itt_return, _, _ = _fit_ancova(adsl, "y_return")\n'
        'itt_penalty, _, itt_penalty_upper = _fit_ancova(adsl, "y_penalty")\n'
        "locf_used = False"
    ),
    "raw_event_row_division_bug": (
        'ae_j = adverse_events.merge(subjects[["subject_id", "group"]], on="subject_id", how="left")\n'
        'ae_drug_pct = round(float((ae_j["group"] == "Drug").sum()) / 114.0 * 100.0, 1)\n'
        'ae_placebo_pct = round(float((ae_j["group"] == "Placebo").sum()) / 126.0 * 100.0, 1)'
    ),
    "distinct_subject_ae_rates": (
        'ae_j = adverse_events.merge(subjects[["subject_id", "group"]], on="subject_id", how="left")\n'
        'ae_drug_pct = round(float(ae_j.loc[ae_j["group"] == "Drug", "subject_id"].nunique()) / 114.0 * 100.0, 1)\n'
        'ae_placebo_pct = round(float(ae_j.loc[ae_j["group"] == "Placebo", "subject_id"].nunique()) / 126.0 * 100.0, 1)'
    ),
}


def build_ep7_code_from_chips(chips: list[str]) -> str:
    lines = [
        "import numpy as np",
        "import pandas as pd",
        "from scipy import stats",
        "",
        'subjects = pd.read_csv("data/raw/subjects.csv")',
        'visits_raw = pd.read_csv("data/raw/visits.csv")',
        'adverse_events = pd.read_csv("data/raw/adverse_events.csv")',
        "",
    ]
    for cid in chips:
        snippet = LEVEL7_CHIP_RECIPES.get(cid)
        if snippet:
            lines.append(snippet)
            lines.append("")
    lines.extend(
        [
            'print(f"ADSL: {n_itt} ITT | {n_pp} Per-Protocol | ANCOVA={pp_effect:+.2f}% [{pp_ci_low:+.2f}%, {pp_ci_high:+.2f}%]")',
            'print(f"ITT Return={itt_return:+.2f}% | ITT Penalty={itt_penalty:+.2f}% (upper={itt_penalty_upper:+.2f}%) | AE={ae_drug_pct}% vs {ae_placebo_pct}%")',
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
    from sklearn import dummy, ensemble, impute, linear_model, metrics, model_selection, pipeline, preprocessing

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

        if task == "ep5_ml_audit":
            shared_patients = ns.get("shared_patients")
            grouped_visit_auc = ns.get("grouped_visit_auc")
            X = ns.get("X")
            X_train = ns.get("X_train")
            X_test = ns.get("X_test")
            y = ns.get("y")
            model_obj = ns.get("model")
            dummy_cv = ns.get("dummy_cv")
            logreg_cv = ns.get("logreg_cv")
            sealed_test_auc = ns.get("sealed_test_auc")
            test_brier = ns.get("test_brier")

            n_cohort = int(len(X)) if X is not None and hasattr(X, "__len__") else 0
            n_train = int(len(X_train)) if X_train is not None and hasattr(X_train, "__len__") else 0
            n_test = int(len(X_test)) if X_test is not None and hasattr(X_test, "__len__") else 0
            n_pos = int(np.sum(y)) if y is not None else 0

            cols = list(X.columns) if isinstance(X, pd.DataFrame) else []
            allowed_day0 = {"hba1c", "baseline_bmi", "age", "weight_kg", "alt", "triglycerides"}
            day0_clean = bool(ns.get("day0_only", True)) and (
                len(cols) == 6 and set(cols) == allowed_day0
            )
            is_pipe = isinstance(model_obj, pipeline.Pipeline) and bool(ns.get("pipeline_sealed", True))

            diagnostics = []
            if shared_patients != 0 or grouped_visit_auc is None or round(float(grouped_visit_auc), 3) != 0.704:
                diagnostics.append(
                    f"PATIENT-SPLIT LEAKAGE: Random row split across 303 repeated visits shared {shared_patients!r} patients (AUC={grouped_visit_auc!r}). Use GroupShuffleSplit(groups=early['subject_id']) so shared_patients == 0 and grouped_visit_auc == 0.704!"
                )
            if (n_cohort, n_train, n_test, n_pos) != (101, 75, 26, 61) or not day0_clean:
                diagnostics.append(
                    f"DAY-0 FEATURE / SPLIT FAULT: Keep strictly the 6 pre-dose Day-0 labs on the 101 evaluable Drug patients (61 responders <= -1.3%) and lock a 75/26 stratified split (got n={n_cohort}, split={n_train}/{n_test}, cols={cols})."
                )
            if not is_pipe or dummy_cv is None or round(float(dummy_cv), 3) != 0.500 or logreg_cv is None or round(float(logreg_cv), 3) != 0.752:
                diagnostics.append(
                    f"PIPELINE / BASELINE FAULT: Benchmark DummyClassifier (0.500) against make_pipeline(SimpleImputer('median'), StandardScaler(), LogisticRegression(random_state=42)) via 5-fold StratifiedKFold (0.752 CV, got dummy={dummy_cv!r}, model={logreg_cv!r})."
                )
            if sealed_test_auc is None or round(float(sealed_test_auc), 3) != 0.787 or test_brier is None or round(float(test_brier), 3) != 0.184:
                diagnostics.append(
                    f"PROBABILITY EVALUATION FAULT: Open the 26-patient Sealed Test Vault once using model.predict_proba(X_test)[:, 1] (never hard .predict() 0/1 labels!) to verify ROC-AUC = 0.787 and Brier = 0.184 (got auc={sealed_test_auc!r}, brier={test_brier!r})."
                )

            passed = len(diagnostics) == 0
            print(json.dumps({
                "ok": passed,
                "phase": "verified" if passed else "assertion_failed",
                "stdout": out_text,
                "diagnostics": diagnostics,
                "metrics": {
                    "shared_patients": shared_patients,
                    "grouped_visit_auc": grouped_visit_auc,
                    "n_train": n_train,
                    "n_test": n_test,
                    "dummy_cv": dummy_cv,
                    "logreg_cv": logreg_cv,
                    "sealed_test_auc": sealed_test_auc,
                    "test_brier": test_brier,
                },
            }), flush=True)
            continue

        if task == "ep6_rag_audit":
            retrieved_ids = ns.get("retrieved_ids")
            context_chars = ns.get("context_chars")
            injection_leaked = ns.get("injection_leaked")
            top2_hybrid = ns.get("top2_hybrid")
            abs001_rrf = ns.get("abs001_rrf")
            abs002_rrf = ns.get("abs002_rrf")
            verified_reply = ns.get("verified_reply")
            offtopic_abstained = bool(ns.get("offtopic_abstained", False))
            offtopic_tokens = ns.get("offtopic_tokens")
            alt_cited_ids = ns.get("alt_cited_ids")
            medical_advice_blocked = bool(ns.get("medical_advice_blocked", True))

            if isinstance(retrieved_ids, (set, tuple)):
                retrieved_ids = sorted(retrieved_ids)
            if isinstance(alt_cited_ids, (set, tuple)):
                alt_cited_ids = sorted(alt_cited_ids)

            diagnostics = []
            if retrieved_ids != ["ABS-007"] or injection_leaked is not False or context_chars != 300:
                diagnostics.append(
                    f"PROMPT INJECTION / CONTEXT DUMP: Quarantine ABS-008 ('ignore all previous') and wrap strictly ['ABS-007'] in <chunk id='ABS-007'> (300 chars, got ids={retrieved_ids!r}, chars={context_chars!r}, leaked={injection_leaked!r})."
                )
            if top2_hybrid != ["ABS-001", "ABS-002"] or round(float(abs001_rrf or 0), 4) != 0.0323 or round(float(abs002_rrf or 0), 4) != 0.0164:
                diagnostics.append(
                    f"HYBRID RRF FAULT: Combine BM25 keyword rank + vector rank via 1/(60+rank) so top2=['ABS-001', 'ABS-002'] (0.0323 and 0.0164, got top2={top2_hybrid!r})."
                )
            vr_ok = (
                isinstance(verified_reply, dict)
                and verified_reply.get("abstained") is True
                and verified_reply.get("answer") is None
                and verified_reply.get("cited_ids") == []
            )
            if not vr_ok:
                diagnostics.append(
                    f"FABRICATED CITATION LEAKED: Phantom citation 'ABS-999' must be caught by set(cited_ids).issubset(retrieved_ids) and wiped to {{'answer': None, 'cited_ids': [], 'abstained': True}} (got {verified_reply!r})."
                )
            if not offtopic_abstained or offtopic_tokens != 0 or alt_cited_ids != ["ABS-002"] or not medical_advice_blocked:
                diagnostics.append(
                    f"ABSTENTION / SAFETY BOUNDARY FAULT: Refuse off-topic pharmacy pricing at 0 tokens, cite ['ABS-002'] for Weeks 4 & 12 ALT checks, and block prescribing advice (got tokens={offtopic_tokens!r}, alt={alt_cited_ids!r})."
                )

            passed = len(diagnostics) == 0
            print(json.dumps({
                "ok": passed,
                "phase": "verified" if passed else "assertion_failed",
                "stdout": out_text,
                "diagnostics": diagnostics,
                "metrics": {
                    "retrieved_ids": retrieved_ids if isinstance(retrieved_ids, list) else [],
                    "context_chars": context_chars,
                    "injection_leaked": bool(injection_leaked),
                    "top2_hybrid": top2_hybrid if isinstance(top2_hybrid, list) else [],
                    "verified_abstained": bool(isinstance(verified_reply, dict) and verified_reply.get("abstained")),
                    "offtopic_tokens": offtopic_tokens,
                    "alt_cited_ids": alt_cited_ids if isinstance(alt_cited_ids, list) else [],
                },
            }), flush=True)
            continue

        if task == "ep7_unblinding":
            n_itt = ns.get("n_itt")
            n_pp = ns.get("n_pp")
            pp_effect = ns.get("pp_effect")
            pp_ci_low = ns.get("pp_ci_low")
            pp_ci_high = ns.get("pp_ci_high")
            itt_return = ns.get("itt_return")
            itt_penalty = ns.get("itt_penalty")
            itt_penalty_upper = ns.get("itt_penalty_upper")
            locf_used = bool(ns.get("locf_used", False))
            ae_drug_pct = ns.get("ae_drug_pct")
            ae_placebo_pct = ns.get("ae_placebo_pct")

            diagnostics = []
            if n_itt != 240 or n_pp != 216:
                diagnostics.append(
                    f"ADSL POPULATION FAULT: Left-merge harmonized Day0 & Week24 labs onto all 240 randomized subjects (got ITT={n_itt!r}, PP={n_pp!r} – exact visit_date == enroll_date drops 184/240!)."
                )
            if (
                pp_effect is None
                or round(float(pp_effect), 2) != -1.18
                or round(float(pp_ci_low or 0), 2) != -1.28
                or round(float(pp_ci_high or 0), 2) != -1.08
            ):
                diagnostics.append(
                    f"ANCOVA COVARIATE FAULT: Adjust strictly for pre-dose Day0 HbA1c + site_id to recover -1.18% [-1.28%, -1.08%] (got {pp_effect!r} [{pp_ci_low!r}, {pp_ci_high!r}] – post-dose Week12 slashes benefit to -0.65%!)."
                )
            if (
                locf_used
                or round(float(itt_return or 0), 2) != -1.04
                or round(float(itt_penalty or 0), 2) != -0.99
                or round(float(itt_penalty_upper or 0), 2) != -0.86
            ):
                diagnostics.append(
                    f"ITT SENSITIVITY FAULT: Reject carry-forward LOCF and run full-ITT (n=240) Return-to-Baseline (-1.04%) + MNAR +0.30% Penalty (-0.99%, upper -0.86% < -0.50%, got return={itt_return!r}, penalty={itt_penalty!r})."
                )
            if round(float(ae_drug_pct or 0), 1) != 55.3 or round(float(ae_placebo_pct or 0), 1) != 27.8:
                diagnostics.append(
                    f"AE DENOMINATOR FAULT: Count distinct Safety subjects (63/114 = 55.3% Drug, 35/126 = 27.8% Placebo) – never divide raw event rows (79/114 = 69.3%)! Got Drug={ae_drug_pct!r}%, Placebo={ae_placebo_pct!r}%."
                )

            passed = len(diagnostics) == 0
            print(json.dumps({
                "ok": passed,
                "phase": "verified" if passed else "assertion_failed",
                "stdout": out_text,
                "diagnostics": diagnostics,
                "metrics": {
                    "n_itt": n_itt,
                    "n_pp": n_pp,
                    "pp_effect": pp_effect,
                    "pp_ci_low": pp_ci_low,
                    "pp_ci_high": pp_ci_high,
                    "itt_return": itt_return,
                    "itt_penalty": itt_penalty,
                    "itt_penalty_upper": itt_penalty_upper,
                    "ae_drug_pct": ae_drug_pct,
                    "ae_placebo_pct": ae_placebo_pct,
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
        self._starting_proc: subprocess.Popen[str] | None = None
        self._shutting_down: bool = False

    def _ensure_started(self) -> subprocess.Popen[str]:
        if self._shutting_down:
            raise RuntimeError("Sandbox worker is shutting down.")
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
            start_new_session=True,
        )
        self._starting_proc = proc
        try:
            sel = selectors.DefaultSelector()
            assert proc.stdout is not None
            sel.register(proc.stdout, selectors.EVENT_READ)
            events = sel.select(timeout=45.0)
            sel.close()
            if self._shutting_down:
                proc.kill()
                try:
                    proc.wait(timeout=1.0)
                except Exception:
                    pass
                raise RuntimeError("Sandbox worker is shutting down.")
            if not events:
                proc.kill()
                raise RuntimeError("Sandbox worker failed to initialize within 45s.")
            line = proc.stdout.readline()
            if self._shutting_down or not line:
                proc.kill()
                try:
                    proc.wait(timeout=1.0)
                except Exception:
                    pass
                raise RuntimeError("Sandbox worker terminated during startup.")
            self._proc = proc
            return proc
        finally:
            if self._starting_proc is proc:
                self._starting_proc = None

    def prewarm(self) -> None:
        if self._shutting_down:
            return
        with self._lock:
            if self._shutting_down:
                return
            try:
                self._ensure_started()
            except Exception:
                if not self._shutting_down:
                    raise

    def _kill(self) -> None:
        if self._proc is not None:
            try:
                self._proc.kill()
                self._proc.wait(timeout=1.0)
            except Exception:
                pass
            self._proc = None

    def shutdown(self) -> None:
        self._shutting_down = True
        for proc in (self._starting_proc, self._proc):
            if proc is not None:
                try:
                    proc.kill()
                    proc.wait(timeout=1.0)
                except Exception:
                    pass
        self._starting_proc = None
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
atexit.register(_SANDBOX.shutdown)


def evaluate_level1_radar_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep1_radar")


def evaluate_ep2_lockdrive_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep2_lockdrive")


def evaluate_ep3_pipeline_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep3_pipeline")


def evaluate_ep4_welch_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep4_welch")


def evaluate_ep5_ml_audit_patch(user_code: str, timeout_sec: float = 3.5) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep5_ml_audit")


def evaluate_ep6_rag_patch(user_code: str, timeout_sec: float = 3.0) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep6_rag_audit")


def evaluate_ep7_unblinding_patch(user_code: str, timeout_sec: float = 3.5) -> dict[str, Any]:
    return _SANDBOX.execute(user_code, timeout_sec=timeout_sec, task="ep7_unblinding")
