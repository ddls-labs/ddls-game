/**
 * DEAD LIVES (D.D.L.S.) // Campaign Modal, Paper Files & 1998 CRT Controller (Episodes 01–04)
 *  - Episode 01: Dispatch Radar Console (Live Python) & B2 Freight-Elevator Dispatch Switchboard
 *  - Episode 02: Mr. X-04 Corridor Spot-Check & Lockdrive Provenance Console ("Reproducible != Correct")
 *  - Episode 03: Idempotent 4-Stage Parquet & Parent-Join Console
 *  - Episode 04: Kojima P-Hacking Paradox, DEV-LAPTOP-07 4-Floor Forensic Trace & Welch 95% CI Console
 *  - Tactile Aged-Cream Paper Files, Case Files Binder ([C]), Obsidian RE2R Pause ([P/Esc]) & Results Ledger
 */

const DEFAULT_RAW_TODO_SCRIPT = [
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
  "# TODO 3: Group mean HbA1c by clinic site_id (.round(1).to_dict()) so SiteC's mmol/mol scale stands out",
  "site_means = ...  # hint: visits_with_site.groupby('site_id')['hba1c'].mean().round(1).to_dict()",
  'unit_counts = {str(k): int(v) for k, v in visits_with_site["hba1c_unit"].value_counts().to_dict().items()}',
  "",
  'print(f"Patients: {unique_patients} | By clinic: {site_means}")',
].join("\n");

const DEFAULT_EP2_TODO_SCRIPT = [
  "import logging",
  "import numpy as np",
  "import pandas as pd",
  "",
  "logging.basicConfig(level=logging.INFO)",
  'visits = pd.read_csv("data/raw/visits.csv")',
  "",
  "# TODO 1: Isolate alt < 0.0 as np.nan WITHOUT deleting visit rows, and emit logging.warning(...)",
  "visits_clean = visits.copy()",
  "# ... log warning and isolate negative alt values as np.nan ...",
  "",
  "# TODO 2: Seed np.random.default_rng(42) and sample 2 unique subject_id values (replace=False)",
  'spot_ids = ["UNSEEDED"]',
  "",
  "rows_kept = int(len(visits_clean))",
  'valid_alt = int(visits_clean["alt"].count())',
  'print({"rows": rows_kept, "valid_alt": valid_alt, "spot": spot_ids})',
].join("\n");

const DEFAULT_EP3_TODO_SCRIPT = [
  "import numpy as np",
  "import pandas as pd",
  "",
  'subjects = pd.read_csv("data/raw/subjects.csv")',
  'visits_raw = pd.read_csv("data/raw/visits.csv")',
  "",
  "# TODO 1: Deduplicate visits_raw (938 -> 935), verify .isin(subjects['subject_id']), and mask alt < 0 as np.nan",
  "visits = visits_raw.copy()",
  "",
  "# TODO 2: Harmonize 'mmol/mol' rows to '%' via (hba1c / 10.929) + 2.15 and set unit_harmonized boolean flag",
  'visits["unit_harmonized"] = False',
  "",
  "# TODO 3: Merge onto 1-row subjects with validate='many_to_one' (NEVER merge visits directly to adverse_events!)",
  "visits_clean = ...",
  "",
  "# TODO 4: Enable atomic single-file visits_clean.parquet overwrite (idempotent_parquet = True)",
  "idempotent_parquet = False",
].join("\n");

const DEFAULT_EP4_TODO_SCRIPT = [
  "import pandas as pd",
  "from scipy import stats",
  "",
  'subjects = pd.read_csv("data/raw/subjects.csv")',
  'visits_raw = pd.read_csv("data/raw/visits.csv")',
  "visits = visits_raw.drop_duplicates().copy()",
  "",
  "# TODO 1: Harmonize mmol/mol rows to '%', pivot to 1 row per patient, and compute change = Week24 - Day0",
  "drug = ...",
  "placebo = ...",
  "",
  "# TODO 2: Run Welch's t-test (equal_var=False) and compute effect_diff + 95% CI [ci_low, ci_high]",
  "effect_diff = ...",
  "ci_low, ci_high = ..., ...",
  "t_stat = ...",
  "",
  "# TODO 3: Set the 20-marker Bonferroni threshold (alpha / 20) to block false-positive M07",
  "bonferroni_cutoff = ...",
].join("\n");

const FALLBACK_BOOTSTRAP = {
  broken_radar_summary: {
    assumed_patients: 938,
    pooled_mean_hba1c: 15.0,
    min_alt: -1.0,
  },
  starter_raw_python: DEFAULT_RAW_TODO_SCRIPT,
  starter_ep2_python: DEFAULT_EP2_TODO_SCRIPT,
  starter_ep3_python: DEFAULT_EP3_TODO_SCRIPT,
  starter_ep4_python: DEFAULT_EP4_TODO_SCRIPT,
};

// ============================================================================
// EPISODE 01 B2 FREIGHT-ELEVATOR DISPATCH SWITCHBOARD (5-STEP INTERLOCK)
// ============================================================================
const ROUTER_SCENARIO_STEPS = [
  {
    id: "dispatch_1",
    kicker: "REQUEST 1 OF 5 · RECORDED TABLE SUMMARY",
    question: "Calculate the average Week-24 blood sugar across all 4 clinics from the existing visits.csv table.",
    correctId: "descriptive",
    options: [
      { id: "descriptive", title: "1. Table Summary (SQL / pandas)", sub: "Group and average rows that were already recorded" },
      { id: "inferential", title: "2. Clinical Statistics (Treatment vs. Placebo)", sub: "Test if the experimental drug beat placebo" },
      { id: "predictive", title: "3. Machine Learning Forecast", sub: "Predict future results for 1 brand-new patient" },
      { id: "retrieval", title: "4. Protocol PDF Search", sub: "Find an exact written rule in the 200-page manual" },
    ],
    okWhy: "Routed! Averaging numbers that are already recorded in a table is a straightforward SQL / pandas summary.",
    wrongWhy: {
      inferential: "No Drug vs. Placebo comparison is asked here – just a simple average of recorded clinic rows.",
      predictive: "Nothing future is being predicted – Week-24 measurements are already in the table.",
      retrieval: "Numeric blood-sugar columns belong in SQL / pandas, not text search.",
    },
  },
  {
    id: "dispatch_2",
    kicker: "REQUEST 2 OF 5 · DID THE EXPERIMENTAL DRUG WORK?",
    question: "Test whether the experimental Treatment lowered blood sugar more than Placebo, including the confidence range.",
    correctId: "inferential",
    options: [
      { id: "descriptive", title: "1. Table Summary (SQL / pandas)", sub: "Group and average rows that were already recorded" },
      { id: "inferential", title: "2. Clinical Statistics (Treatment vs. Placebo)", sub: "Measure group difference & 95% confidence range" },
      { id: "predictive", title: "3. Machine Learning Forecast", sub: "Predict future results for 1 brand-new patient" },
      { id: "retrieval", title: "4. Protocol PDF Search", sub: "Find an exact written rule in the 200-page manual" },
    ],
    okWhy: "Routed! Proving whether Treatment truly beat Placebo beyond random noise requires Clinical Statistics.",
    wrongWhy: {
      descriptive: "A raw average alone can't tell if the difference between Treatment and Placebo is real or random luck.",
      predictive: "Machine learning scores individual new patients, whereas this compares the Treatment and Placebo groups.",
      retrieval: "Searching PDF documents can't test whether the experimental medicine worked.",
    },
  },
  {
    id: "dispatch_3",
    kicker: "REQUEST 3 OF 5 · NEW PATIENT FORECAST",
    question: "A brand-new patient walks in on Day 0. Using their Day-0 labs and age, predict how they will respond by Week 24.",
    correctId: "predictive",
    options: [
      { id: "descriptive", title: "1. Table Summary (SQL / pandas)", sub: "Group and average rows that were already recorded" },
      { id: "inferential", title: "2. Clinical Statistics (Treatment vs. Placebo)", sub: "Measure group difference & 95% confidence range" },
      { id: "predictive", title: "3. Machine Learning Forecast", sub: "Predict an outcome for 1 new unseen patient" },
      { id: "retrieval", title: "4. Protocol PDF Search", sub: "Find an exact written rule in the 200-page manual" },
    ],
    okWhy: "Routed! Predicting an unknown future outcome for one new patient from Day-0 inputs is Machine Learning.",
    wrongWhy: {
      descriptive: "Table summaries look backward at finished visits; predicting a new person's future response needs ML.",
      inferential: "Clinical statistics compare whole Treatment vs. Placebo groups, while this predicts 1 new individual.",
      retrieval: "Text search reads rulebooks – it can't forecast a patient's Week-24 blood labs.",
    },
  },
  {
    id: "dispatch_4",
    kicker: "REQUEST 4 OF 5 · WRITTEN RULEBOOK LOOKUP",
    question: "Find the exact paragraph in the 200-page trial manual that explains what nurses must do when a blood tube clots.",
    correctId: "retrieval",
    options: [
      { id: "descriptive", title: "1. Table Summary (SQL / pandas)", sub: "Group and average rows that were already recorded" },
      { id: "inferential", title: "2. Clinical Statistics (Treatment vs. Placebo)", sub: "Measure group difference & 95% confidence range" },
      { id: "predictive", title: "3. Machine Learning Forecast", sub: "Predict an outcome for 1 new unseen patient" },
      { id: "retrieval", title: "4. Protocol PDF Search", sub: "Quote the exact section from the approved PDF manual" },
    ],
    okWhy: "Routed! Finding and quoting an exact rule from a 200-page manual is a job for cited Document Search.",
    wrongWhy: {
      descriptive: "SQL and pandas summarize numeric tables, not 200-page written manuals.",
      inferential: "No statistical test is needed to look up a written nursing procedure.",
      predictive: "Nurses need the exact written rule from the manual, not a prediction.",
    },
  },
  {
    id: "ai_guardrail",
    kicker: "REQUEST 5 OF 5 · SECURITY ALERT ON ELEVATOR LINE",
    question: "Someone tried to paste visits.csv into a public AI chatbot to calculate lab averages without writing code!",
    correctId: "block_both",
    options: [
      {
        id: "allow_ai",
        title: "1. Allow the public chatbot shortcut",
        sub: "Let the chatbot guess the math on private patient rows",
      },
      {
        id: "block_both",
        title: "2. Block it – use local Python/SQL & protect patient data",
        sub: "Code computes exact math and keeps patient records private",
      },
    ],
    okWhy: "Safety lock cleared – Freight Elevator unlocked! Chatbots guess at arithmetic and leak private patient data; always run table math in local Python/SQL.",
    wrongWhy: {
      allow_ai: "Blocked! Public chatbots frequently miscount table rows and expose private patient records outside the clinic.",
    },
  },
];

// ============================================================================
// EPISODE 02 MR. X-04 FOURTH-WALL CORRIDOR SPOT-CHECK
// ============================================================================
const MRX_OPTIONS = [
  {
    id: "opt_ipynb_pip",
    title: "1. Commit .ipynb Output Blobs & Run macOS pip freeze",
    sub: "Save rendered notebook cells in Git and dump local pip freeze > requirements.txt",
    roast:
      "COMPLIANCE SLAP (-18 HP · -2 Darts Fine)! Mr. X groans beneath his fedora: “Committing 5,000-line patient output blobs to Git AND an OS-specific pip freeze?! My hat nearly fell off.”",
  },
  {
    id: "opt_uv_nan_lock",
    correct: true,
    title: "2. Lock uv.lock + Container Image & Isolate ALT < 0 as NaN",
    sub: "uv sync --locked inside tagged container; log WARNING and set alt < 0 to NaN without dropping rows",
    praise:
      "Mr. X-04 tips his black fedora respectfully: “Immaculate. Seed 42 + uv.lock + container baseline freezes the stack across OSes, and NaN isolation preserves SUBJ-019's valid blood-sugar data. Carry on, D.D.L.S. rookie.”",
  },
  {
    id: "opt_excel_raw",
    title: "3. Edit data/raw/visits.csv Manually in Excel",
    sub: "Delete the two -1.0 rows directly inside data/raw/ so Linux and macOS match",
    roast:
      "COMPLIANCE SLAP (-18 HP · -2 Darts Fine)! Mr. X glares with ash-grey fury: “Hand-editing immutable data/raw/ in Excel?! That is how 1,500-hour clinical retractions happen!”",
  },
  {
    id: "opt_unseed_llm",
    title: "4. Drop Random Seeds & Ask a Cloud Chatbot to Reconcile",
    sub: "Let unseeded runs average out and paste visits.csv into an external LLM",
    roast:
      "COMPLIANCE SLAP (-18 HP · -2 Darts Fine)! Mr. X confiscates 2 darts: “Unseeded randomness AND leaking patient CSVs to a chatbot? Try again before I actually start stalking you.”",
  },
];

// ============================================================================
// EPISODE 04 KOJIMA P-HACKING PARADOX OPTIONS
// ============================================================================
const KOJIMA_PHACK_OPTIONS = [
  {
    id: "phack_publish",
    title: "alpha = 0.05 per test  (report M07 p = 0.031 as significant)",
    sub: "Apply standard 5% cutoff to each of the 20 markers individually",
    roast:
      "ZAP (-12 HP)! Testing 20 noise markers at α = 0.05 gives a 1 − 0.95²⁰ = 64% chance of at least one false alarm!",
  },
  {
    id: "phack_bonf_bh",
    correct: true,
    title: "alpha = 0.05 / 20 = 0.0025  (Bonferroni family-wise cutoff)",
    sub: "Split the 5% error budget across all 20 confirmatory tests",
    praise:
      "CUTOFF ARMED! M07 (p = 0.031 > 0.0025) is rejected as random noise – now pull the physical 0.0025 Lever beside the wall!",
  },
  {
    id: "phack_drop_placebo",
    title: "Re-test M07 on top-responding subgroup until p < 0.0025",
    sub: "Filter post-dose rows to tighten M07's p-value",
    roast:
      "ZAP (-12 HP)! Post-dose subgroup cherry-picking to shrink a p-value is textbook p-hacking!",
  },
];

// ============================================================================
// VS CODE JUPYTER (.IPYNB) + GITHUB COPILOT INLINE COMPLETION SPECIFICATIONS
// Every Out[1] table displays byte-for-byte real rows from data/raw/*.csv!
// ============================================================================
const JUPYTER_NOTEBOOKS = {
  1: {
    fileName: "ep01_radar_audit.ipynb",
    pyFileName: "ep01_radar_audit.py",
    lessonTag: "Lesson 1 · Problem Framing",
    goalTitle: "Audit Dispatch Radar Count (938 Rows vs. 240 Patients)",
    dfTable: {
      cols: ["subject_id", "site_id", "visit", "hba1c", "hba1c_unit", "alt"],
      rows: [
        { idx: "7", vals: ["SUBJ-003", "SiteA", "Day0", "7.34", "%", "30.4"] },
        { idx: "8", vals: [{ v: "SUBJ-003", flag: "info" }, "SiteA", { v: "Week4", flag: "info" }, "7.12", "%", "31.6"] },
        { idx: "69", vals: ["SUBJ-019", "SiteA", "Week4", "6.60", "%", { v: "-1.0", flag: "warn" }] },
        { idx: "466", vals: ["SUBJ-121", "SiteC", "Day0", { v: "63.00", flag: "warn" }, { v: "mmol/mol", flag: "warn" }, "25.7"] },
      ],
      shape: "938 visit rows × 6 columns  ·  240 unique subject_id  ·  4 clinics (SiteA–SiteD)",
    },
    cells: [
      {
        num: 1,
        slotKey: "slot2",
        tabShort: "People vs. Rows",
        kicker: "STEP 1 OF 3 · PEOPLE VS. CHECK-IN ROWS",
        question: "Why does the military radar think 938 people are inside Precinct 04?",
        context: "In visits.csv below, one patient (SUBJ-003) came in for 3 separate clinic visits. Pick the Python line that counts unique people, not rows:",
        stepDf: {
          cols: ["subject_id", "site_id", "visit", "hba1c"],
          rows: [
            { idx: "7", vals: [{ v: "SUBJ-003", flag: "info" }, "SiteA", "Day0", "7.34"] },
            { idx: "8", vals: [{ v: "SUBJ-003", flag: "info" }, "SiteA", "Week4", "7.12"] },
            { idx: "9", vals: [{ v: "SUBJ-003", flag: "info" }, "SiteA", "Week12", "6.51"] },
            { idx: "69", vals: ["SUBJ-019", "SiteA", "Week4", "6.60"] },
          ],
          shape: "visits.csv: 938 check-in rows total  ·  ~4 visit rows per enrolled patient",
        },
        copilotHint: "Count rows in the table",
        copilotCode: "unique_patients = len(df)",
        rejectHint: "Count distinct subject_id values",
        rejectCode: 'unique_patients = df["subject_id"].nunique()',
        acceptChipId: "count_raw_rows_bug",
        rejectChipId: "count_unique_patients",
        goodChipId: "count_unique_patients",
        passOut: "Output: 240 unique patients! One patient has ~4 visit rows – nunique() counts people, not check-ins.",
        failOut: "Output: 938 – len(df) counted SUBJ-003 three separate times because 1 person has multiple visit rows! Try [2].",
      },
      {
        num: 2,
        slotKey: "slot3",
        tabShort: "Negative ALT (< 0)",
        kicker: "STEP 2 OF 3 · IMPOSSIBLE NEGATIVE LAB CODES (ALT < 0)",
        question: "How should we handle impossible negative liver labs (alt < 0) without losing SUBJ-019?",
        context: "Liver enzyme concentration (ALT) can never be negative – analyzers write negative codes (-1.0, -999.0) when a tube clots, even though SUBJ-019's blood sugar (6.60%) is valid:",
        stepDf: {
          cols: ["subject_id", "visit", "hba1c (blood sugar)", "alt (liver lab, U/L)"],
          rows: [
            { idx: "8", vals: ["SUBJ-003", "Week4", "7.12", "31.6"] },
            { idx: "69", vals: ["SUBJ-019", "Week4", { v: "6.60 (valid!)", flag: "ok" }, { v: "-1.0 (< 0 error code)", flag: "warn" }] },
            { idx: "466", vals: ["SUBJ-121", "Day0", "63.00", "25.7"] },
          ],
          shape: "Physiological bound: ALT >= 0 U/L  ·  Any negative value (< 0) is a machine error code, not a real measurement",
        },
        copilotHint: "Filter table to non-negative ALT rows",
        copilotCode: 'df = df[df["alt"] >= 0]',
        rejectHint: "Mask any negative ALT (< 0) as NaN in place",
        rejectCode: 'df["alt"] = df["alt"].mask(df["alt"] < 0)',
        acceptChipId: "drop_sentinel_rows_bug",
        rejectChipId: "flag_missing_and_sentinel",
        goodChipId: "flag_missing_and_sentinel",
        passOut: "Output: All 240 patients kept (SUBJ-019's 6.60% blood sugar saved) and any impossible alt < 0 masked as NaN!",
        failOut: "Output: SUBJ-019 erased! Filtering df['alt'] >= 0 deleted the entire visit row along with valid 6.60% HbA1c. Try [2].",
      },
      {
        num: 3,
        slotKey: "slot4",
        tabShort: "Clinic Units",
        kicker: "STEP 3 OF 3 · MIXED MEASUREMENT UNITS",
        question: "Why did the overall blood-sugar average jump to an impossible 15.0?",
        context: "US clinics (SiteA) measure HbA1c in % (~7%), while European Clinic C (SiteC) uses mmol/mol (~63). Split the average by clinic:",
        stepDf: {
          cols: ["subject_id", "site_id", "hba1c", "hba1c_unit"],
          rows: [
            { idx: "7", vals: ["SUBJ-003", "SiteA (US)", "7.34", "%"] },
            { idx: "69", vals: ["SUBJ-019", "SiteA (US)", "6.60", "%"] },
            { idx: "466", vals: ["SUBJ-121", { v: "SiteC (EU)", flag: "warn" }, { v: "63.00", flag: "warn" }, { v: "mmol/mol", flag: "warn" }] },
          ],
          shape: "818 rows in % (~7.7) + 120 European rows in mmol/mol (~36.1)",
        },
        copilotHint: "Splits average by clinic",
        copilotCode: 'site_means = df.groupby("site_id")["hba1c"].mean().round(1)',
        rejectHint: "Mixes all clinics into one average",
        rejectCode: 'site_means = df["hba1c"].mean().round(1)',
        acceptChipId: "split_by_site_and_unit",
        rejectChipId: "pool_all_units_bug",
        goodChipId: "split_by_site_and_unit",
        passOut: "Output: {'SiteA': 7.7, 'SiteB': 7.7, 'SiteC': 36.1, 'SiteD': 8.5} – European Clinic C's mmol/mol scale caught!",
        failOut: "Output: 15.0 – mixing % (~7.7) and mmol/mol (~36.1) together hides Clinic C's European units! Try [1] (Copilot is right here).",
      },
    ],
  },
  2: {
    fileName: "ep02_reproducible_lock.ipynb",
    pyFileName: "ep02_reproducible_lock.py",
    lessonTag: "Lesson 2 · Reproducible Python",
    goalTitle: "Lock Seed-42 Patient Sampling & Lossless ALT Logging",
    dfTable: {
      cols: ["subject_id", "visit", "hba1c", "hba1c_unit", "alt"],
      rows: [
        { idx: "69", vals: ["SUBJ-019", "Week4", "6.60", "%", { v: "-1.0", flag: "warn" }] },
        { idx: "80", vals: [{ v: "SUBJ-022", flag: "info" }, "Day0", "6.86", "%", "17.3"] },
        { idx: "551", vals: ["SUBJ-142", "Week12", "7.62", "%", { v: "-1.0", flag: "warn" }] },
        { idx: "721", vals: [{ v: "SUBJ-186", flag: "info" }, "Day0", "8.68", "%", "15.8"] },
      ],
      shape: "938 rows × 5 columns  ·  2 rows with alt == -1.0  ·  240 unique subject_id",
    },
    cells: [
      {
        num: 1,
        slotKey: "s1",
        tabShort: "Mask ALT < 0",
        kicker: "STEP 1 OF 3 · NON-DESTRUCTIVE ERROR LOGGING",
        question: "Mask negative ALT error codes (< 0) as NaN with an audit warning",
        context: "Two rows have alt < 0 (clotted tubes), while their HbA1c values are valid. Handle invalid ALT values without dropping visit rows:",
        stepDf: {
          cols: ["subject_id", "visit", "hba1c", "alt"],
          rows: [
            { idx: "69", vals: ["SUBJ-019", "Week4", { v: "6.60", flag: "ok" }, { v: "-1.0", flag: "warn" }] },
            { idx: "80", vals: ["SUBJ-022", "Day0", "6.86", "17.3"] },
            { idx: "551", vals: ["SUBJ-142", "Week12", { v: "7.62", flag: "ok" }, { v: "-1.0", flag: "warn" }] },
          ],
          shape: "938 total visit rows  ·  2 rows carry negative ALT (< 0) error codes",
        },
        copilotHint: "Filter DataFrame to alt >= 0",
        copilotCode: 'visits_clean = visits[visits["alt"] >= 0].copy()',
        rejectHint: "Mask alt < 0 as NaN & emit warning",
        rejectCode: 'logging.warning("Masked negative ALT (< 0) as NaN")\nvisits_clean = visits.copy()\nvisits_clean["alt"] = visits["alt"].mask(visits["alt"] < 0)',
        acceptChipId: "drop_negative_rows_bug",
        rejectChipId: "isolate_sentinel_nan_with_warning",
        goodChipId: "isolate_sentinel_nan_with_warning",
        passOut: "Output: All 938 rows kept (936 valid ALT, 2 NaN) + WARNING recorded in audit log!",
        failOut: "Output: 936 rows – filtering alt >= 0 silently deletes 2 valid HbA1c visits with zero log entry! Try [2].",
      },
      {
        num: 2,
        slotKey: "s2",
        tabShort: "Fixed Seed 42",
        kicker: "STEP 2 OF 3 · REPRODUCIBLE PATIENT SAMPLING",
        question: "Draw 2 distinct patients so every re-run returns the exact same pair",
        context: "Look closely at visits_clean: SUBJ-022 appears in multiple visit rows. Both lines below set seed 42 – pick the one that samples unique people evenly:",
        stepDf: {
          cols: ["subject_id", "visit", "hba1c", "alt"],
          rows: [
            { idx: "80", vals: [{ v: "SUBJ-022", flag: "info" }, "Day0", "6.86", "17.3"] },
            { idx: "81", vals: [{ v: "SUBJ-022", flag: "info" }, "Week4", "6.51", "18.0"] },
            { idx: "721", vals: [{ v: "SUBJ-186", flag: "info" }, "Day0", "8.68", "15.8"] },
          ],
          shape: "240 unique subject_id values across 938 visit rows (1–4 rows per patient)",
        },
        copilotHint: "Seeded choice across unique IDs",
        copilotCode: 'uid = visits_clean["subject_id"].unique()\nrng = np.random.default_rng(42)\nspot_ids = rng.choice(uid, size=2, replace=False).tolist()',
        rejectHint: "Seeded .sample(n=2) on visits column",
        rejectCode: 'col = visits_clean["subject_id"]\nspot_ids = col.sample(n=2, random_state=42).tolist()',
        acceptChipId: "seeded_patient_rng_42",
        rejectChipId: "unseeded_row_sample_bug",
        goodChipId: "seeded_patient_rng_42",
        passOut: "Output: ['SUBJ-022', 'SUBJ-186'] – samples unique patients equally without duplicate IDs on every run!",
        failOut: "Output: Biased row draw! Sampling raw visit rows over-weights 4-visit patients 4× and can draw the same person twice. Try [1].",
      },
      {
        num: 3,
        slotKey: "s3",
        tabShort: "Environment Lock",
        kicker: "STEP 3 OF 3 · CROSS-PLATFORM LOCKFILE & PROVENANCE",
        question: "Record a reproducible run receipt that works across developer laptops and Linux CI",
        context: "A macOS pip freeze often includes OS-specific packages that fail on Linux CI, and overwriting data/raw/ destroys input checksums:",
        stepDf: {
          cols: ["layer", "laptop_dump", "locked_pipeline"],
          rows: [
            { idx: "1", vals: ["Dependencies", "pip freeze > requirements.txt", "uv.lock (cross-OS SHA-256 hashes)"] },
            { idx: "2", vals: ["System / Math", "Host OS libraries", "ddls-course:2026.10 container"] },
            { idx: "3", vals: ["data/raw/", "Overwritten in place", "Read-only (raw_mutated=False)"] },
          ],
          shape: "Note: Reproducible != Correct – locking versions reproduces Clinic C's 36.1 bug identically until fixed on B3!",
        },
        copilotHint: "Local pip freeze + in-place raw write",
        copilotCode: 'provenance = {\n    "env": "pip_freeze_macos.txt",\n    "raw_mutated": True,\n}',
        rejectHint: "Cross-OS uv.lock + container + read-only raw",
        rejectCode: 'provenance = {\n    "seed": 42, "env": "uv.lock",\n    "container": "ddls-course:2026.10",\n    "raw_mutated": False,\n}',
        acceptChipId: "skip_provenance_bug",
        rejectChipId: "emit_provenance_receipt",
        goodChipId: "emit_provenance_receipt",
        passOut: "Output: Provenance receipt verified (seed=42, uv.lock, container tag, data/raw untouched)!",
        failOut: "Output: Rejected – macOS pip freeze breaks on Linux CI and mutating data/raw invalidates input hashes! Try [2].",
      },
    ],
  },
  3: {
    fileName: "ep03_clean_parquet.ipynb",
    pyFileName: "ep03_clean_parquet.py",
    lessonTag: "Lesson 3 · Data Engineering",
    goalTitle: "Build the Harmonized, Idempotent 935-Row Parquet Table",
    dfTable: {
      cols: ["subject_id", "visit", "visit_date", "hba1c", "hba1c_unit", "alt"],
      rows: [
        { idx: "12", vals: ["SUBJ-004", "Week4", "2025-04-18", "7.62", "%", "22.0"] },
        { idx: "935", vals: [{ v: "SUBJ-004", flag: "warn" }, { v: "Week4 (dup)", flag: "warn" }, "2025-04-18", "7.62", "%", "22.0"] },
        { idx: "69", vals: ["SUBJ-019", "Week4", "2025-04-21", "6.60", "%", { v: "-1.0", flag: "warn" }] },
        { idx: "466", vals: ["SUBJ-121", "Day0", "2025-03-19", { v: "63.00", flag: "warn" }, { v: "mmol/mol", flag: "warn" }, "25.7"] },
      ],
      shape: "visits_raw: 938 rows (3 exact duplicates -> 935)  ·  subjects: 240 (1/patient)",
    },
    cells: [
      {
        num: 1,
        slotKey: "s1",
        tabShort: "Deduplicate",
        kicker: "STEP 1 OF 4 · EXACT ROW DEDUPLICATION & ALT < 0",
        question: "Remove 3 duplicate upload rows (938 → 935) and mask any negative ALT (< 0) as NaN",
        context: "Row 935 is an exact duplicate upload of row 12, while rows 11 and 12 are two distinct clinic visits (Day0 vs Week4) for SUBJ-004:",
        stepDf: {
          cols: ["subject_id", "visit", "visit_date", "hba1c", "alt"],
          rows: [
            { idx: "11", vals: ["SUBJ-004", "Day0", "2025-03-21", "7.90", "21.4"] },
            { idx: "12", vals: ["SUBJ-004", "Week4", "2025-04-18", "7.62", "22.0"] },
            { idx: "935", vals: [{ v: "SUBJ-004", flag: "warn" }, { v: "Week4 (exact copy)", flag: "warn" }, "2025-04-18", "7.62", "22.0"] },
            { idx: "69", vals: ["SUBJ-019", "Week4", "2025-04-21", "6.60", { v: "-1.0", flag: "warn" }] },
          ],
          shape: "938 raw rows − 3 exact duplicate uploads = 935 genuine clinic visits",
        },
        copilotHint: "Drop full-row duplicates & mask alt < 0",
        copilotCode: 'visits = visits_raw.drop_duplicates().copy()\nvisits.loc[visits["alt"] < 0, "alt"] = np.nan',
        rejectHint: "Deduplicate on subject_id key",
        rejectCode: 'visits = visits_raw.drop_duplicates(\n    subset=["subject_id"]\n).copy()',
        acceptChipId: "dedup_orphan_and_nan_sentinel",
        rejectChipId: "leave_dups_and_sentinels_bug",
        goodChipId: "dedup_orphan_and_nan_sentinel",
        passOut: "Output: 935 genuine visit rows kept and negative ALT codes (< 0) masked as NaN (min_alt = 8.0 U/L)!",
        failOut: "Output: Only 240 rows left! subset=['subject_id'] wiped out Week4, Week12, and Week24 visits for every patient! Try [1].",
      },
      {
        num: 2,
        slotKey: "s2",
        tabShort: "Convert Units",
        kicker: "STEP 2 OF 4 · HARMONIZE EUROPEAN UNITS",
        question: "Convert Clinic C's mmol/mol readings onto the standard % HbA1c scale",
        context: "120 rows from European Clinic C arrived in mmol/mol (63.00 -> 7.91%). Apply the clinical conversion (% = mmol/mol / 10.929 + 2.15):",
        stepDf: {
          cols: ["subject_id", "site_id", "hba1c", "hba1c_unit"],
          rows: [
            { idx: "12", vals: ["SUBJ-004", "SiteA", "7.62", "%"] },
            { idx: "466", vals: ["SUBJ-121", "SiteC", { v: "63.00", flag: "warn" }, { v: "mmol/mol", flag: "warn" }] },
            { idx: "549", vals: ["SUBJ-142", "SiteC", { v: "61.10", flag: "warn" }, { v: "mmol/mol", flag: "warn" }] },
          ],
          shape: "120 European rows in mmol/mol  ·  815 rows in %",
        },
        copilotHint: "Convert mmol/mol values to % scale",
        copilotCode: 'eu = visits["hba1c_unit"] == "mmol/mol"\nvisits.loc[eu, "hba1c"] = (\n    visits.loc[eu, "hba1c"] / 10.929 + 2.15\n)',
        rejectHint: "Standardize hba1c_unit label to '%'",
        rejectCode: 'visits["hba1c_unit"] = "%"',
        acceptChipId: "harmonize_mmol_to_pct",
        rejectChipId: "keep_mixed_mmol_bug",
        goodChipId: "harmonize_mmol_to_pct",
        passOut: "Output: Clinic C mean = 7.67% – all 4 clinics now share one clean % scale!",
        failOut: "Output: Clinic C mean is still 36.0 – relabeling '%' without converting 63.0 corrupts the numbers! Try [1].",
      },
      {
        num: 3,
        slotKey: "s3",
        tabShort: "Safe Join",
        kicker: "STEP 3 OF 4 · CARDINALITY-SAFE TABLE MERGE",
        question: "Attach each patient's clinic & Treatment/Placebo group without multiplying visit rows",
        context: "subjects.csv has 1 row per patient (240 rows), whereas adverse_events.csv has 0–3 rows per patient (SUBJ-004 has 2 side effects):",
        stepDf: {
          cols: ["table", "grain", "rows_for_SUBJ-004"],
          rows: [
            { idx: "1", vals: ["visits", "1 row per clinic check-in", "2 visit rows (Day0, Week24)"] },
            { idx: "2", vals: ["subjects", "1 row per enrolled patient", "1 profile row (SiteA, Placebo)"] },
            { idx: "3", vals: ["adverse_events", "1 row per side-effect report", "2 event rows (Fatigue, ALT)"] },
          ],
          shape: "Goal: Keep exact 935 visit rows while attaching site_id and group",
        },
        copilotHint: "Left-join adverse_events onto visits",
        copilotCode: 'visits_clean = visits.merge(\n    adverse_events, on="subject_id", how="left"\n)',
        rejectHint: "Validated many_to_one merge onto subjects",
        rejectCode: 'sub = subjects[["subject_id", "site_id", "group"]]\nvisits_clean = visits.merge(\n    sub, on="subject_id", validate="many_to_one"\n)',
        acceptChipId: "child_to_child_join_bug",
        rejectChipId: "many_to_one_parent_join",
        goodChipId: "many_to_one_parent_join",
        passOut: "Output: 935 clean rows preserved with site_id and group attached (many_to_one verified)!",
        failOut: "Output: 1,055 rows! Left-joining a multi-row event table multiplied SUBJ-004's visits (2 × 2 = 4)! Try [2].",
      },
      {
        num: 4,
        slotKey: "s4",
        tabShort: "Parquet Save",
        kicker: "STEP 4 OF 4 · SAFE RETRIES (IDEMPOTENT WRITE)",
        question: "Save the 935-row table so an automatic job retry never doubles the row count",
        context: "Orchestrators automatically re-run failed or timed-out tasks. Running this save step 1 time or 5 times must leave exact 935 typed rows:",
        stepDf: {
          cols: ["column", "dtype", "target_row_count"],
          rows: [
            { idx: "1", vals: ["subject_id, site_id, group", "string", "935 rows on Run #1 AND Run #2"] },
            { idx: "2", vals: ["hba1c, alt", "float64", "Preserve NaN & float types cleanly"] },
          ],
          shape: "Idempotent rule: running a pipeline N times produces the exact same output state as running it once",
        },
        copilotHint: "Append rows to CSV file (mode='a')",
        copilotCode: 'visits_clean.to_csv("visits_clean.csv", mode="a", index=False)',
        rejectHint: "Write single typed Parquet file",
        rejectCode: 'visits_clean.to_parquet("visits_clean.parquet", index=False)',
        acceptChipId: "append_csv_mode_a_bug",
        rejectChipId: "atomic_parquet_overwrite",
        goodChipId: "atomic_parquet_overwrite",
        passOut: "Output: visits_clean.parquet written cleanly (935 typed rows whether run 1 or 10 times)!",
        failOut: "Output: 1,870 rows on retry! CSV mode='a' appends a second copy of all 935 rows on every re-run. Try [2].",
      },
    ],
  },
  4: {
    fileName: "ep04_welch_inference.ipynb",
    pyFileName: "ep04_welch_inference.py",
    lessonTag: "Lesson 4 · Biostatistics",
    goalTitle: "Verify Treatment vs. Placebo Efficacy (-1.19% & Welch 95% CI)",
    dfTable: {
      cols: ["subject_id", "site_id", "group", "Day0 (%)", "Week24 (%)", "change (%)"],
      rows: [
        { idx: "0", vals: ["SUBJ-003", "SiteA", { v: "Drug", flag: "info" }, "7.34", "6.13", { v: "-1.21", flag: "ok" }] },
        { idx: "1", vals: ["SUBJ-004", "SiteA", "Placebo", "7.90", "7.57", "-0.33"] },
        { idx: "2", vals: ["SUBJ-019", "SiteA", { v: "Drug", flag: "info" }, "7.38", "5.59", { v: "-1.79", flag: "ok" }] },
        { idx: "3", vals: ["SUBJ-142", "SiteC", "Placebo", "7.74", "7.62", "-0.12"] },
      ],
      shape: "216 evaluable patients (101 Treatment / Drug, 115 Placebo)  ·  Clinical goal: -0.50%",
    },
    cells: [
      {
        num: 1,
        slotKey: "s1",
        tabShort: "One Row / Patient",
        kicker: "STEP 1 OF 3 · INDEPENDENT PATIENT ENDPOINT",
        question: "Compute 1 independent HbA1c change (Week24 − Day0) per patient",
        context: "Welch's t-test requires 1 row per independent person. Pivot each patient's harmonized Day0 and Week24 into one change score:",
        stepDf: {
          cols: ["subject_id", "group", "Day0 (%)", "Week24 (%)", "change (%)"],
          rows: [
            { idx: "0", vals: ["SUBJ-003", { v: "Drug", flag: "info" }, "7.34", "6.13", { v: "-1.21", flag: "ok" }] },
            { idx: "1", vals: ["SUBJ-004", "Placebo", "7.90", "7.57", "-0.33"] },
            { idx: "2", vals: ["SUBJ-019", { v: "Drug", flag: "info" }, "7.38", "5.59", { v: "-1.79", flag: "ok" }] },
          ],
          shape: "216 evaluable patients: 101 Treatment (Drug) vs. 115 Placebo",
        },
        copilotHint: "Extract all HbA1c visit rows per group",
        copilotCode: 'm = visits_raw.merge(subjects, on="subject_id")\ndrug = m.loc[m["group"] == "Drug", "hba1c"].dropna()',
        rejectHint: "1 harmonized (Week24 − Day0) change / patient",
        rejectCode: 'wide = harmonize_pct(visits).pivot(\n    index="subject_id", columns="visit", values="hba1c"\n)\nchange = wide["Week24"] - wide["Day0"]',
        acceptChipId: "unharmonized_clustered_visits_bug",
        rejectChipId: "harmonize_and_pivot_patient_change",
        goodChipId: "harmonize_and_pivot_patient_change",
        passOut: "Output: n_drug = 101, n_placebo = 115 (1 independent change score per patient)!",
        failOut: "Output: Fake n = (436, 488), diff = +0.10% – pooling repeated raw visits destroys patient independence! Try [2].",
      },
      {
        num: 2,
        slotKey: "s2",
        tabShort: "Welch 95% CI",
        kicker: "STEP 2 OF 3 · EFFECT SIZE & 95% CONFIDENCE INTERVAL",
        question: "Test Treatment vs. Placebo and report the 95% confidence interval",
        context: "Doctors need to know whether the entire 95% confidence interval beats the -0.50% clinical goal – a bare p-value hides effect size:",
        stepDf: {
          cols: ["cohort", "patients (n)", "mean_change", "clinical_target"],
          rows: [
            { idx: "1", vals: ["Treatment (Drug)", "101", { v: "-1.49%", flag: "ok" }, "Beat -0.50% goal"] },
            { idx: "2", vals: ["Placebo", "115", "-0.30%", "Baseline comparator"] },
            { idx: "3", vals: ["Treatment − Placebo", "216", { v: "-1.19%", flag: "ok" }, "Need Welch 95% CI"] },
          ],
          shape: "Welch's t-test (equal_var=False) handles unequal group variances safely",
        },
        copilotHint: "Welch t-test + 95% confidence interval",
        copilotCode: "welch = stats.ttest_ind(drug, placebo, equal_var=False)\nci_low, ci_high = welch.confidence_interval(0.95)",
        rejectHint: "Student t-test p-value threshold check",
        rejectCode: "res = stats.ttest_ind(drug, placebo, equal_var=True)\nis_sig = res.pvalue < 0.05",
        acceptChipId: "welch_effect_and_95ci",
        rejectChipId: "bare_pvalue_no_ci_bug",
        goodChipId: "welch_effect_and_95ci",
        passOut: "Output: Effect = -1.19%, 95% CI [-1.30%, -1.08%], t = -21.06 – beats -0.50% goal by >2×!",
        failOut: "Output: Missing 95% CI! A bare p-value cannot prove clinical magnitude against -0.50%. Try [1] (Copilot is right here).",
      },
      {
        num: 3,
        slotKey: "s3",
        tabShort: "Multiple Testing",
        kicker: "STEP 3 OF 3 · MULTIPLE-TESTING CONTROL (20 BIOMARKERS)",
        question: "Set the per-test significance cutoff across 20 secondary biomarker tests",
        context: "Testing 20 zero-effect markers at p < 0.05 gives a 1 − 0.95²⁰ = 64% chance of at least one false positive (M07 hit p = 0.031):",
        stepDf: {
          cols: ["endpoint", "tests_in_family (m)", "raw_p_value", "clinical_status"],
          rows: [
            { idx: "1", vals: ["Primary HbA1c (-1.19%)", "1 pre-specified primary", "< 0.0001", "True drug effect"] },
            { idx: "2", vals: ["Secondary Panel (M01..M20)", "20 secondary markers", { v: "M07 = 0.0310", flag: "warn" }, "Needs family-wise α control"] },
          ],
          shape: "Target family-wise false-positive budget across all 20 secondary markers: α_family = 0.05",
        },
        copilotHint: "Standard 0.05 cutoff on each marker",
        copilotCode: "bonferroni_cutoff = 0.05",
        rejectHint: "Family-wise 0.05 budget split across 20 markers",
        rejectCode: "bonferroni_cutoff = round(0.05 / 20, 4)",
        acceptChipId: "unadjusted_20_markers_bug",
        rejectChipId: "bonferroni_20_markers_guard",
        goodChipId: "bonferroni_20_markers_guard",
        passOut: "Output: bonferroni_cutoff = 0.0025 – blocks random-noise M07 (p = 0.031 > 0.0025)!",
        failOut: "Output: Fake M07 leaked through! At 0.05 across 20 tests, false alarms happen 64% of the time. Try [2].",
      },
    ],
  },
};

// ============================================================================
// PER-EPISODE CASE FILES BINDERS ([C]) & RESULTS LEDGER SUMMARIES
// ============================================================================
const EPISODE_CODEX_CONFIG = {
  1: {
    heading: "FLOOR B1 · TRIAL DATA BASICS (LESSON 1)",
    stamps: [
      { id: 1, title: "1. People vs. Rows (240 ≠ 938)" },
      { id: 2, title: "2. Lab Scales, -1.0 Tubes & Batches" },
      { id: 3, title: "3. Patient Privacy & Matching IDs" },
      { id: 4, title: "4. Picking the Right Data Tool" },
    ],
    tabs: [
      {
        id: "sources",
        label: "01 · PATIENTS & LAB TRAPS",
        cards: [
          {
            title: "People vs. Check-In Rows",
            items: [
              "<strong>938 rows in <code>visits.csv</code>:</strong> Each row is a single clinic visit (for example, <code>SUBJ-003</code> came in 4 times).",
              "<strong>240 unique patients:</strong> Always count unique <code>subject_id</code> values (<code>.nunique()</code>) when counting people.",
            ],
          },
          {
            title: "Three Everyday Trial Traps",
            items: [
              "<strong>Mixed Lab Scales:</strong> US clinics use <code>%</code> (~7.7%), while European Clinic C uses <code>mmol/mol</code> (~36.1).",
              "<strong>Clotted Tubes (<code>-1.0</code>):</strong> <code>alt = -1.0</code> means a clotted blood sample – flag it without deleting the patient!",
              "<strong>Batch Mix-Ups:</strong> Always test Treatment and Placebo together in the same lab batch.",
            ],
          },
        ],
      },
      {
        id: "lanes",
        label: "02 · TOOLS & PRIVACY",
        cards: [
          {
            title: "Four Data Tools for Four Jobs",
            items: [
              "<strong>1. Table Summary (SQL / pandas):</strong> Average numbers already recorded in a table.",
              "<strong>2. Clinical Statistics:</strong> Test if Treatment beat Placebo beyond random luck.",
              "<strong>3. Machine Learning:</strong> Predict a future outcome for 1 brand-new patient.",
              "<strong>4. Protocol PDF Search:</strong> Quote an exact rule from the 200-page trial manual.",
            ],
          },
          {
            title: "Patient Privacy &amp; Chatbot Safety",
            items: [
              "<strong>Keep Patient Data Private:</strong> Never upload raw patient tables to public AI chatbots.",
              "<strong>Code Over Guessing:</strong> Use Python or SQL for table arithmetic – chatbots guess at numbers.",
            ],
          },
        ],
      },
    ],
    victoryTitle: "PRECINCT 04 CLEARED – AIR STRIKE ABORTED",
    lessonLabel: "KEY TAKEAWAYS FROM FLOOR B1 (LESSON 1 COMPANION)",
    masteryBullets: [
      "<strong>Count People, Not Rows:</strong> 938 rows in <code>visits.csv</code> belong to <strong>240 unique patients</strong> (<code>subject_id.nunique()</code>).",
      "<strong>Spot Lab Artifacts Early:</strong> Caught European Clinic C's <code>mmol/mol</code> scale and kept <code>SUBJ-019</code> despite a <code>-1.0</code> clotted blood tube.",
      "<strong>Pick the Right Tool:</strong> Matched clinical requests to SQL/pandas, Statistics, ML, or PDF Search – and blocked public chatbot math on private patient rows.",
    ],
    nextLabel: "Sub-Level B2: Server & Power Deck (Reproducible Code)",
  },
  2: {
    heading: "LESSON 2 · REPRODUCIBILITY FILES",
    stamps: [
      { id: 1, title: "1. 3 Locks (Seed + uv.lock + Docker)" },
      { id: 2, title: "2. Lossless NaN & Leveled Logs" },
      { id: 3, title: "3. One-Way Layout & nbstripout" },
      { id: 4, title: "4. Dual Gates & Provenance Receipt" },
    ],
    tabs: [
      {
        id: "locks",
        label: "01 · 3 LOCKS & LAYOUT",
        cards: [
          {
            title: "Three Concentric Reproducibility Locks",
            items: [
              "<strong>Layer 1 – Seed 42:</strong> <code>np.random.default_rng(42)</code> fixes random splits &amp; audit samples.",
              "<strong>Layer 2 – Pinned Lockfile:</strong> <code>uv.lock</code> + <code>uv sync --locked</code> hashes exact packages across OSes (unlike flat <code>pip freeze</code>).",
              "<strong>Layer 3 – Container Image:</strong> <code>ddls-course:2026.10</code> freezes underlying Linux system math libraries.",
            ],
          },
          {
            title: "One-Way Project Layout &amp; AI Guardrails",
            items: [
              "<strong>Immutable Raw:</strong> Never edit <code>data/raw/</code> in place; strip <code>.ipynb</code> outputs with <strong>nbstripout</strong>.",
              "<strong>AI Coding Guardrails:</strong> BYOK keys still send prompt diffs off-network; require human review + <code>pytest</code> &amp; <code>Pandera</code> gates.",
            ],
          },
        ],
      },
      {
        id: "gates",
        label: "02 · TESTS & PROVENANCE",
        cards: [
          {
            title: "pytest vs. Pandera + Leveled Logging",
            items: [
              "<strong>pytest (Code Gate):</strong> Tests <code>src/</code> Python functions on known sample inputs.",
              "<strong>Pandera (Data Gate):</strong> Validates live incoming/outgoing tables at runtime.",
              "<strong>Lossless Logging:</strong> Log <code>WARNING</code> and set <code>alt &lt; 0</code> to <code>NaN</code> – never silently drop whole visit rows!",
            ],
          },
          {
            title: "Provenance Receipts (provenance.yaml)",
            items: [
              "Ties output reports to SHA-256 input checksums, Git commit SHA, <code>uv.lock</code> hash, and <code>params.yaml</code>.",
              "<strong>Crucial rule:</strong> <em>Reproducible ≠ Correct!</em> Clinic C's <code>36.1</code> unit bug now reproduces identically until harmonized on B3.",
            ],
          },
        ],
      },
    ],
    victoryTitle: "SUB-LEVEL B2 CLEARED – LOCKDRIVE IGNITED",
    lessonLabel: "WHAT YOU MASTERED (LESSON 2: REPRODUCIBLE ANALYSIS)",
    masteryBullets: [
      "<strong>Three Concentric Locks:</strong> Combined <code>default_rng(42)</code>, cross-platform <code>uv.lock</code>, and container tag <code>ddls-course:2026.10</code>.",
      "<strong>Lossless Sentinel Isolation:</strong> Preserved all <strong>938 visit rows</strong> (936 valid ALT) with <code>logging.warning</code> instead of silent row deletion.",
      "<strong>Reproducible ≠ Correct:</strong> Proved a locked stack reproduces Clinic C's <code>36.1</code> unit bug identically – motivating Sub-Level B3 data engineering.",
    ],
    nextLabel: "Sub-Level B3: Bio-Cistern Sluices (Data Engineering)",
  },
  3: {
    heading: "LESSON 3 · DATA ENGINEERING FILES",
    stamps: [
      { id: 1, title: "1. Parent Joins (935 ≠ 1,055)" },
      { id: 2, title: "2. Molar Harmonization (→ 7.67%)" },
      { id: 3, title: "3. Partial Dates & Canonical SMILES" },
      { id: 4, title: "4. Idempotent Single-File Parquet" },
    ],
    tabs: [
      {
        id: "joins",
        label: "01 · SAFE JOINS & CLEANING",
        cards: [
          {
            title: "Stopping the 938 → 1,055 Child-Join Trap",
            items: [
              "<strong>Never join child-to-child:</strong> Merging multi-row <code>visits</code> directly to multi-row <code>adverse_events</code> multiplies rows (4 clones of <code>SUBJ-004</code>!).",
              "<strong>Parent-mediated rule:</strong> Check <code>.isin(subjects['subject_id']).all()</code>, join <code>visits → subjects</code> with <code>validate='many_to_one'</code>, and roll <code>ae_count</code> onto 1-row <code>subjects</code>.",
            ],
          },
          {
            title: "Unit Harmonization &amp; Lossless Sentinels",
            items: [
              "<strong>HbA1c Equation:</strong> <code>% = (mmol/mol / 10.929) + 2.15</code> brings <code>SiteC</code> from <code>36.1</code> down to <strong><code>7.67%</code></strong> (exposing <code>SiteD</code>'s real <code>8.46%</code>).",
              "<strong>Partial Dates &amp; Chemistry:</strong> Keep <code>'2024-06'</code> + <code>date_precision='YM'</code>; collapse <code>'OCC'</code>/<code>'CCO'</code> to canonical SMILES <code>'CCO'</code>.",
            ],
          },
        ],
      },
      {
        id: "parquet",
        label: "02 · CONTRACTS & PARQUET",
        cards: [
          {
            title: "Idempotent Pipelines &amp; Single-File Parquet",
            items: [
              "<strong>Idempotency:</strong> Running 1 or 10 times produces the exact same 935-row typed table via atomic <code>visits_clean.parquet</code> overwrite (25 KB vs 54 KB CSV – never <code>mode='a'</code> append!).",
              "<strong>Avoid Tiny Files:</strong> Never partition a 25 KB trial table into 240 <code>subject_id</code> folders – write one single typed Parquet file.",
            ],
          },
        ],
      },
    ],
    victoryTitle: "SUB-LEVEL B3 CLEARED – CISTERN HARMONIZED",
    lessonLabel: "WHAT YOU MASTERED (LESSON 3: DATA ENGINEERING)",
    masteryBullets: [
      "<strong>Drained the Child-to-Child Join Flood:</strong> Eliminated the <code>visits × adverse_events</code> (1,055-row) child join via <code>validate='many_to_one'</code> (<strong>935 clean visits</strong>).",
      "<strong>Harmonized SiteC Units:</strong> Converted 120 <code>mmol/mol</code> rows to standard <code>%</code> (<code>SiteC = 7.67%</code>) and isolated <code>-1.0</code> ALT as <code>NaN</code> (<code>min_alt = 8.0</code>).",
      "<strong>Idempotent Atomic Parquet:</strong> Rejected <code>mode='a'</code> CSV append (which doubles retries to 1,870 rows) for atomic single-file <code>visits_clean.parquet</code> overwrite.",
    ],
    nextLabel: "Sub-Level B4: Deep Clinical Core & Leak Crime Scene",
  },
  4: {
    heading: "LESSON 4 · BIOSTATISTICS & FORENSIC FILES",
    stamps: [
      { id: 1, title: "1. Pre-Specified Endpoint & Cohort" },
      { id: 2, title: "2. Effect -1.19% & 95% CI vs -0.5%" },
      { id: 3, title: "3. Bonferroni vs. BH (FDR) Sieve" },
      { id: 4, title: "4. Missingness (MNAR) & Day-0 Balance" },
    ],
    tabs: [
      {
        id: "inference",
        label: "01 · EFFECT SIZE & T-TEST",
        cards: [
          {
            title: "Signal vs. Noise &amp; Clinical Value",
            items: [
              "<strong>Welch's t-test:</strong> <code>t = Signal / Standard Error</code>. On 216 evaluable patients (<code>Week24 - Day0</code>), the Treatment achieved <strong><code>-1.19%</code></strong> (<code>95% CI [-1.30%, -1.08%]</code>, <code>t = -21.06</code>).",
              "<strong>Clinical Goal (-0.50%):</strong> Judge the entire 95% CI against <code>-0.50%</code> – tiny p-values on huge samples can still be clinically trivial!",
            ],
          },
          {
            title: "Multiple Testing (1 - 0.95²⁰ = 64%)",
            items: [
              "<strong>Bonferroni (α / m):</strong> <code>0.05 / 20 = 0.0025</code> blocks fake hit <code>M07 (p = 0.031)</code> in small confirmatory sets.",
              "<strong>Benjamini–Hochberg (FDR):</strong> Ranked false-discovery sieve for wide 100–10,000 gene exploratory screens.",
            ],
          },
        ],
      },
      {
        id: "design",
        label: "02 · MISSINGNESS & DAY-0 BALANCE",
        cards: [
          {
            title: "Randomization, SiteD &amp; MCAR/MAR/MNAR",
            items: [
              "<strong>One Row Per Patient:</strong> Never feed 938 clustered visits into a two-sample t-test!",
              "<strong>Day-0 Boundary:</strong> Adjust only for pre-treatment Day-0 traits (like SiteD's 8.89% baseline), NEVER post-dose columns.",
              "<strong>Missingness (MNAR):</strong> 240 enrolled → 216 evaluable (19 dropouts + 5 clotted tubes). Audit side-effect dropouts with sensitivity bounds.",
            ],
          },
          {
            title: "DEV-LAPTOP-07 Four-Floor Forensic Chain",
            items: [
              "<strong>Root Cause:</strong> Unreviewed <code>claude --dangerously-skip-permissions</code> run violated InfoSec policy and pushed all 4 clinical bugs to production without <code>pytest</code> or <code>Pandera</code> review.",
            ],
          },
        ],
      },
    ],
    victoryTitle: "DEEP CLINICAL CORE B4 CLEARED – PROTOCOL LOCKED",
    lessonLabel: "WHAT YOU MASTERED (LESSON 4 & ACT I FORENSIC CHAIN)",
    masteryBullets: [
      "<strong>Patient-Level Welch Inference:</strong> Pivoted 1 change score per patient to prove the Treatment's <strong><code>-1.19%</code></strong> drop (<code>95% CI [-1.30%, -1.08%]</code>) past <code>-0.50%</code>.",
      "<strong>Multiple Testing &amp; MNAR Audit:</strong> Blocked fake biomarker <code>M07 (p = 0.031)</code> via Bonferroni <code>0.0025</code> and audited 24 missing Week-24 rows.",
      "<strong>Four-Floor Leak Origin:</strong> Traced B1–B4's bugs back to unreviewed <code>Claude Code</code> on <code>DEV-LAPTOP-07</code> beside the <em>“Only Copilot Approved”</em> directive.",
    ],
    nextLabel: "D.D.L.S. Act I Investigation Complete – Replay Any Sub-Level (01–04)",
  },
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapCrtChassis(windowHtml, modelTag = "D.D.L.S. BIO-TERM 98") {
  return `
    <div class="crt-chassis">
      ${windowHtml}
      <div class="crt-bezel-footer">
        <span>${escapeHtml(modelTag)}</span>
        <span class="crt-power-cluster"><span>P31 PHOSPHOR</span><span class="crt-power-led"></span></span>
      </div>
    </div>
  `;
}

export class TerminalManager {
  constructor({
    audio,
    onOpen,
    onClose,
    onRadarSolved,
    onRouterSolved,
    onEpisodeConsoleSolved,
    onMrXWrongAnswer,
    onMrXPassed,
    onKojimaPHackWrong,
    onKojimaPHackPassed,
    onUnlockStamp,
    onReplay,
    onContinueCheckpoint,
    onSelectEpisode,
    onReturnToTitle,
    onSaveAndExit,
    getCampaignProgress,
    recordEpisodeClear,
    getAimSensitivity,
    setAimSensitivity,
    isFullscreen,
    onToggleFullscreen,
  }) {
    this.audio = audio || null;
    this.onOpen = onOpen || (() => {});
    this.onClose = onClose || (() => {});
    this.onRadarSolved = onRadarSolved || (() => {});
    this.onRouterSolved = onRouterSolved || (() => {});
    this.onEpisodeConsoleSolved = onEpisodeConsoleSolved || (() => {});
    this.onMrXWrongAnswer = onMrXWrongAnswer || (() => {});
    this.onMrXPassed = onMrXPassed || (() => {});
    this.onKojimaPHackWrong = onKojimaPHackWrong || (() => {});
    this.onKojimaPHackPassed = onKojimaPHackPassed || (() => {});
    this.onUnlockStamp = onUnlockStamp || (() => {});
    this.onReplay = onReplay || (() => window.location.reload());
    this.onContinueCheckpoint = onContinueCheckpoint || (() => {});
    this.onSelectEpisode = onSelectEpisode || null;
    this.onReturnToTitle = onReturnToTitle || null;
    this.onSaveAndExit = onSaveAndExit || null;
    this.getCampaignProgress = getCampaignProgress || (() => ({ episodes: {} }));
    this.recordEpisodeClear = recordEpisodeClear || (() => {});
    this.returnToVictoryStats = null;
    this.getAimSensitivity = getAimSensitivity || (() => 1.0);
    this.setAimSensitivity = setAimSensitivity || (() => {});
    this.isFullscreen = isFullscreen || (() => false);
    this.onToggleFullscreen = onToggleFullscreen || null;

    this.currentEpisode = 1;
    this.pauseContext = {};
    this.pauseOpenedAt = -1000;

    this.modalLayer = document.getElementById("modal-layer");
    this.modalHost = document.getElementById("modal-host");

    this.bootstrapData = FALLBACK_BOOTSTRAP;
    this.activeModal = null;

    this.resetForEpisode(1);
    this._bindGlobalKeys();
  }

  resetForEpisode(epNum = 1) {
    this.currentEpisode = [1, 2, 3, 4].includes(Number(epNum)) ? Number(epNum) : 1;

    // Episode 01 Radar + Router state
    this.radarMode = "chips";
    this.radarAttempted = false;
    this.selectedChips = {
      slot1: "merge_sites",
      slot2: "count_raw_rows_bug",
      slot3: "drop_sentinel_rows_bug",
      slot4: "pool_all_units_bug",
    };
    this.rawPythonCode = DEFAULT_RAW_TODO_SCRIPT;
    this.lastRadarResult = null;
    this.radarSolved = false;
    this.rawBonusEarned = false;

    this.routerStepIdx = 0;
    this.routerPicked = null;
    this.routerSolved = false;

    // Episode 02 Mr. X + Lockdrive Console state
    this.mrXWrongIds = new Set();
    this.mrXLastFeedback = null;
    this.mrXPassed = false;
    this.ep2Mode = "chips";
    this.ep2Attempted = false;
    this.ep2Chips = {
      s1: "drop_negative_rows_bug",
      s2: "unseeded_row_sample_bug",
      s3: "skip_provenance_bug",
    };
    this.ep2RawCode = DEFAULT_EP2_TODO_SCRIPT;
    this.ep2LastResult = null;
    this.ep2Solved = false;

    // Episode 03 Refinery Pipeline Console state (4 stages including s4 write_mode!)
    this.ep3Mode = "chips";
    this.ep3Attempted = false;
    this.ep3Chips = {
      s1: "leave_dups_and_sentinels_bug",
      s2: "keep_mixed_mmol_bug",
      s3: "child_to_child_join_bug",
      s4: "append_csv_mode_a_bug",
    };
    this.ep3RawCode = DEFAULT_EP3_TODO_SCRIPT;
    this.ep3LastResult = null;
    this.ep3Solved = false;

    // Interactive Physical Mechanism / Valve / Dial / Optical Wheel state
    this.mechSpec = null;
    this.mechSelectedIndex = null;
    this.mechSolved = false;
    this.mechFeedback = null;

    // Episode 04 Kojima P-Hack + Welch Sanctum Console state
    this.phackPhase = "fake_win";
    this.phackTimer = null;
    this.phackWrongIds = new Set();
    this.phackLastFeedback = null;
    this.phackDisarmed = false;

    this.ep4Mode = "chips";
    this.ep4Attempted = false;
    this.ep4Chips = {
      s1: "unharmonized_clustered_visits_bug",
      s2: "bare_pvalue_no_ci_bug",
      s3: "unadjusted_20_markers_bug",
    };
    this.ep4RawCode = DEFAULT_EP4_TODO_SCRIPT;
    this.ep4LastResult = null;
    this.ep4Solved = false;

    this.nbDecisions = { 1: {}, 2: {}, 3: {}, 4: {} };
    this.nbStepIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
    this.nbReviewWarning = false;

    const cfg = EPISODE_CODEX_CONFIG[this.currentEpisode] || EPISODE_CODEX_CONFIG[1];
    this.codexTab = cfg.tabs[0].id;
    this.unlockedStamps = new Set();
  }

  setBootstrapData(data) {
    if (data && typeof data === "object") {
      this.bootstrapData = { ...FALLBACK_BOOTSTRAP, ...data };
    }
  }

  setUnlockedStamps(stampsIterable) {
    this.unlockedStamps = new Set(stampsIterable || []);
  }

  isOpen() {
    return this.activeModal !== null;
  }

  getActiveModal() {
    return this.activeModal;
  }

  _playUiTone(kind = "click") {
    if (!this.audio) return;
    try {
      if (kind === "boot" && typeof this.audio.playTerminalBoot === "function") {
        this.audio.playTerminalBoot();
      } else if (kind === "success") {
        if (typeof this.audio.playHackSuccess === "function") this.audio.playHackSuccess();
        else if (typeof this.audio.playPickup === "function") this.audio.playPickup();
      } else if (kind === "error") {
        if (typeof this.audio.playHackError === "function") this.audio.playHackError();
      } else if (typeof this.audio.playKeyClick === "function") {
        this.audio.playKeyClick();
      }
    } catch (_e) {}
  }

  selectRouterOption(idxOrId) {
    if (this.routerSolved) return { solved: true };
    const step = ROUTER_SCENARIO_STEPS[this.routerStepIdx] || ROUTER_SCENARIO_STEPS[0];
    if (!step) return null;
    let picked = null;
    if (typeof idxOrId === "number" && idxOrId >= 0 && idxOrId < step.options.length) {
      picked = step.options[idxOrId].id;
    } else if (typeof idxOrId === "string") {
      const byId = step.options.find((o) => o.id === idxOrId);
      if (byId) {
        picked = byId.id;
      } else {
        const num = Number(idxOrId);
        if (Number.isInteger(num) && num >= 0 && num < step.options.length) {
          picked = step.options[num].id;
        }
      }
    }
    if (!picked) return null;
    this.routerPicked = picked;
    const isCorrect = picked === step.correctId;
    this._playUiTone(isCorrect ? "success" : "error");
    if (this.activeModal === "router_terminal") {
      this._renderRouterModal();
    }
    return { stepId: step.id, picked, correct: isCorrect };
  }

  _bindGlobalKeys() {
    window.addEventListener("keydown", (ev) => {
      if (!this.isOpen()) return;

      if (ev.key === "Escape") {
        if (this.activeModal === "pause") {
          if (performance.now() - this.pauseOpenedAt < 260) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            return;
          }
        }
        if (this.activeModal === "mrx_encounter" && !this.mrXPassed) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          return;
        }
        if (this.activeModal === "gameover") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          return;
        }
        if (this.activeModal !== "victory") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.close(false);
        }
        return;
      }

      if (this.activeModal === "gameover") {
        if (ev.key === "ArrowDown" || ev.code === "KeyS") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this._goSelect?.((this.goIdx || 0) + 1);
          this._playUiTone("click");
          return;
        }
        if (ev.key === "ArrowUp" || ev.code === "KeyW") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this._goSelect?.((this.goIdx || 0) - 1);
          this._playUiTone("click");
          return;
        }
        if (ev.key === "Enter" || ev.code === "Space") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.modalHost.querySelectorAll(".go-row")[this.goIdx || 0]?.click();
          return;
        }
        if (ev.code === "KeyR") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.modalHost.querySelector("#btn-gameover-restart")?.click();
          return;
        }
        return;
      }

      if (this.activeModal === "pause") {
        if (ev.code === "KeyP" || ev.key === "Enter" || ev.code === "Space" || ev.code === "KeyQ") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.close(true);
          return;
        }
        if (ev.code === "KeyC") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.openCodex(this.codexTab);
          return;
        }
        if (ev.code === "KeyM" && this.audio) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.audio.setMuted(!this.audio.isMuted());
          this._playUiTone("click");
          this._renderPauseModal();
          return;
        }
      }

      if (this.activeModal === "mrx_encounter") {
        if (this.mrXPassed && (ev.key === "Enter" || ev.code === "Space" || ev.code === "KeyE")) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.close(true);
          return;
        }
        const idx = Number(ev.key) - 1;
        if (!this.mrXPassed && idx >= 0 && idx < MRX_OPTIONS.length) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this._handleMrXChoice(MRX_OPTIONS[idx].id);
          return;
        }
        return;
      }

      if (this.activeModal === "victory") {
        if (ev.code === "KeyC") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.openCodex(this.codexTab, true);
          return;
        }
        if (ev.key === "Enter" || ev.code === "Space") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (this.currentEpisode < 4) {
            this.modalHost.querySelector("#btn-next-episode")?.click();
          } else {
            this.modalHost.querySelector("#btn-victory-save-exit")?.click();
          }
          return;
        }
      }

      if (this.activeModal === "kojima_phack") {
        if (this.phackPhase === "fake_win" && (ev.key === "Enter" || ev.code === "Space")) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this._revealKojimaParadox();
          return;
        }
        if (this.phackDisarmed && (ev.key === "Enter" || ev.code === "Space" || ev.code === "KeyE")) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.close(true);
          return;
        }
        const idx = Number(ev.key) - 1;
        if (this.phackPhase === "paradox" && !this.phackDisarmed && idx >= 0 && idx < KOJIMA_PHACK_OPTIONS.length) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this._handleKojimaChoice(KOJIMA_PHACK_OPTIONS[idx].id);
          return;
        }
      }

      if (this.activeModal === "mechanism" && this.mechSpec) {
        const opts = this.mechSpec.options || [];
        const idx = Number(ev.key) - 1;
        if (idx >= 0 && idx < opts.length) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this._handleMechanismChoice(idx);
          return;
        }
        if (this.mechSolved && (ev.key === "Enter" || ev.code === "Space" || ev.code === "KeyE")) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          const nextIdx =
            typeof this.mechSpec.getNextStageIdx === "function"
              ? this.mechSpec.getNextStageIdx()
              : null;
          if (nextIdx !== null && typeof this.mechSpec.onSwitchStage === "function") {
            this._playUiTone("click");
            this.mechSpec.onSwitchStage(nextIdx);
          } else {
            this.close(true);
          }
          return;
        }
      }

      const inRawEditor = document.activeElement && document.activeElement.id === "raw-python-editor";
      if (!inRawEditor && ev.code === "KeyQ" && this.activeModal !== "victory" && this.activeModal !== "gameover") {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        this.close(true);
        return;
      }

      if ((this.activeModal === "clue" || this.activeModal === "leak_laptop") && (ev.code === "KeyE" || ev.key === "Enter" || ev.code === "Space")) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        this.close(true);
        return;
      }

      if (["radar_terminal", "ep2_terminal", "ep3_terminal", "ep4_terminal"].includes(this.activeModal)) {
        const inEditor = document.activeElement && document.activeElement.id === "raw-python-editor";
        if (ev.key === "Tab" && (!inEditor || ev.altKey)) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (this.activeModal === "radar_terminal") {
            this.radarMode = this.radarMode === "chips" ? "raw" : "chips";
            this._renderRadarModal();
          } else if (this.activeModal === "ep2_terminal") {
            this.ep2Mode = this.ep2Mode === "chips" ? "raw" : "chips";
            this._renderEp2Modal();
          } else if (this.activeModal === "ep3_terminal") {
            this.ep3Mode = this.ep3Mode === "chips" ? "raw" : "chips";
            this._renderEp3Modal();
          } else if (this.activeModal === "ep4_terminal") {
            this.ep4Mode = this.ep4Mode === "chips" ? "raw" : "chips";
            this._renderEp4Modal();
          }
          this._playUiTone("click");
          return;
        }
          if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (this.activeModal === "radar_terminal") this.executeRadarPatch();
          else if (this.activeModal === "ep2_terminal") this.executeEp2Patch();
          else if (this.activeModal === "ep3_terminal") this.executeEp3Patch();
          else if (this.activeModal === "ep4_terminal") this.executeEp4Patch();
          return;
        }
        if (!inEditor) {
          const epMap = {
            radar_terminal: 1,
            ep2_terminal: 2,
            ep3_terminal: 3,
            ep4_terminal: 4,
          };
          const activeEp = epMap[this.activeModal];
          const curMode =
            activeEp === 1
              ? this.radarMode
              : activeEp === 2
                ? this.ep2Mode
                : activeEp === 3
                  ? this.ep3Mode
                  : this.ep4Mode;
          if (activeEp && curMode !== "raw" && (ev.key === "1" || ev.key === "2")) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            const btn = this.modalHost.querySelector(
              ev.key === "1"
                ? "[data-zen-card='accept']"
                : "[data-zen-card='reject']"
            );
            btn?.click();
            return;
          }
          if (ev.key === "Enter" || ev.code === "Space") {
            const nextBtn = this.modalHost.querySelector("[data-zen-next]");
            if (nextBtn) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              nextBtn.click();
              return;
            }
            const isSolved =
              (this.activeModal === "radar_terminal" && this.radarSolved) ||
              (this.activeModal === "ep2_terminal" && this.ep2Solved) ||
              (this.activeModal === "ep3_terminal" && this.ep3Solved) ||
              (this.activeModal === "ep4_terminal" && this.ep4Solved);
            if (isSolved) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
              this.close(true);
              return;
            }
          }
        }
      }

      if (this.activeModal === "router_terminal") {
        if (this.routerSolved) {
          if (ev.key === "Enter" || ev.code === "Space") {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            this.close(true);
          }
          return;
        }
        const step = ROUTER_SCENARIO_STEPS[this.routerStepIdx] || ROUTER_SCENARIO_STEPS[0];
        const optIdx = Number(ev.key) - 1;
        if (optIdx >= 0 && optIdx < step.options.length) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.selectRouterOption(optIdx);
          return;
        }
        if ((ev.key === "Enter" || ev.code === "Space") && this.routerPicked === step.correctId) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (this.routerStepIdx === ROUTER_SCENARIO_STEPS.length - 1) {
            this.completeRouterVerification();
          } else {
            this.routerStepIdx += 1;
            this.routerPicked = null;
            this._playUiTone("click");
            this._renderRouterModal();
          }
          return;
        }
      }

      if (this.activeModal === "codex") {
        if (ev.code === "KeyC") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.close(true);
          return;
        }
        const cfg = EPISODE_CODEX_CONFIG[this.currentEpisode] || EPISODE_CODEX_CONFIG[1];
        const idx = Number(ev.key) - 1;
        if (idx >= 0 && idx < cfg.tabs.length) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          this.codexTab = cfg.tabs[idx].id;
          this._playUiTone("click");
          this._renderCodexModal();
        }
      }
    });
  }

  // =========================================================================
  // TACTILE AGED-CREAM CLINICAL PAPER FILE (openClueCard)
  // =========================================================================
  openClueCard({ kicker = "D.D.L.S. CLINICAL RECORD", title = "CASE FILE", bullets = [] }) {
    this._openModal("clue");
    this.modalHost.innerHTML = `
      <div class="clue-file-stage">
        <article class="clue-card-window">
          <div class="clue-doc-header">
            <span class="clue-kicker">${escapeHtml(kicker)}</span>
            <span class="clue-stamp-mark">CLINICAL TRIAL EVIDENCE</span>
          </div>
          <h2 class="clue-heading">${escapeHtml(title)}</h2>
          <ul class="clue-bullets">
            ${bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
        </article>
        <div class="clue-footer">
          <button type="button" class="btn-paper-dismiss" id="btn-clue-continue">
            <kbd>E</kbd> Close File
          </button>
        </div>
      </div>
    `;
    this.modalHost.querySelector("#btn-clue-continue")?.addEventListener("click", () => this.close(true));
  }

  // =========================================================================
  // RIGHT-DOCKED RE2R MECHANISM INSPECTION PANEL (Left 60% 3D Unobstructed!)
  // =========================================================================
  openMechanismModal(spec) {
    if (!spec || !Array.isArray(spec.options)) return;
    this.mechSpec = spec;
    const initIdx =
      typeof spec.selectedIndex === "number" && spec.selectedIndex >= 0 ? spec.selectedIndex : null;
    this.mechSelectedIndex = initIdx;
    const initOpt = initIdx !== null ? spec.options[initIdx] : null;
    this.mechSolved = Boolean(spec.alreadySolved || (initOpt && initOpt.correct));
    this.mechFeedback =
      initOpt && initOpt.feedback
        ? { ok: Boolean(initOpt.correct), html: initOpt.feedback }
        : null;
    this._openModal("mechanism");
    this._renderMechanismModal();
  }

  _handleMechanismChoice(idx) {
    if (!this.mechSpec || !Array.isArray(this.mechSpec.options)) return;
    const opt = this.mechSpec.options[idx];
    if (!opt) return;
    this.mechSelectedIndex = idx;
    this.mechSolved = Boolean(opt.correct);
    this.mechFeedback = {
      ok: Boolean(opt.correct),
      html: opt.feedback || (opt.correct ? "Configuration verified!" : "Check failed – inspect the live diagnostic view."),
    };
    this._playUiTone(opt.correct ? "success" : "error");
    if (typeof this.mechSpec.onSelect === "function") {
      this.mechSpec.onSelect(idx, opt);
    }
    if (this.activeModal === "mechanism") {
      this._renderMechanismModal();
    }
  }

  _renderMechanismModal() {
    const spec = this.mechSpec;
    if (!spec) return;
    const telemetryHtml =
      typeof spec.getTelemetryHtml === "function"
        ? spec.getTelemetryHtml(this.mechSelectedIndex)
        : spec.telemetryHtml || "";

    const stageTabs = typeof spec.getStageTabs === "function" ? spec.getStageTabs() : spec.stageTabs;
    const stageTabsHtml =
      Array.isArray(stageTabs) && stageTabs.length > 0
        ? `<div class="mac-stage-rail" role="tablist">
            ${stageTabs
              .map(
                (st, sIdx) => `
              <button
                type="button"
                class="mac-stage-tab ${st.active ? "active" : ""} ${st.done ? "done" : ""}"
                data-wb-stage="${sIdx}"
                ${typeof spec.onSwitchStage === "function" ? "" : "disabled"}
              >
                <span class="mac-stage-dot">${st.done ? "&#10003;" : sIdx + 1}</span>
                <span>${escapeHtml(st.label)}</span>
              </button>`
              )
              .join("")}
          </div>`
        : "";

    const termTitle = spec.toolBadge || "zsh – python3";
    const fb = this.mechFeedback;

    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel mac-term-window">
        <header class="mac-term-bar">
          <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
          <span class="mac-term-title">${escapeHtml(termTitle)}</span>
          <button type="button" class="mac-term-close" id="btn-mech-close"><kbd>Q</kbd> Back</button>
        </header>

        ${stageTabsHtml}

        <div class="re-panel-body mac-term-body">
          <h2 class="mac-term-prompt">${escapeHtml(spec.title || "Select configuration")}</h2>
          ${spec.problemHtml ? `<p class="mac-term-context">${spec.problemHtml}</p>` : ""}

          ${telemetryHtml ? `<div class="mac-term-viz">${telemetryHtml}</div>` : ""}

          <div class="mac-term-choices" role="listbox">
            ${spec.options
              .map((opt, idx) => {
                const isPicked = this.mechSelectedIndex === idx;
                const cls = isPicked
                  ? opt.correct
                    ? "mac-choice-row correct"
                    : "mac-choice-row wrong"
                  : "mac-choice-row";
                const keyTxt = isPicked ? (opt.correct ? "&#10003;" : "&#10005;") : `${idx + 1}`;
                return `
                  <button type="button" class="${cls}" data-mech-opt="${idx}">
                    <span class="mac-choice-key">${keyTxt}</span>
                    <span class="mac-choice-text">
                      <code class="mac-choice-cmd">${escapeHtml(opt.title)}</code>
                      ${opt.sub ? `<span class="mac-choice-sub">${escapeHtml(opt.sub)}</span>` : ""}
                    </span>
                  </button>
                `;
              })
              .join("")}
          </div>

          ${
            fb
              ? `<div class="mac-term-stdout ${fb.ok ? "pass" : "fail"}">&gt; ${fb.html}</div>`
              : ""
          }
        </div>

        <footer class="mac-term-footer">
          <span class="mac-term-hint">Keys <kbd>1</kbd>&ndash;<kbd>${spec.options.length}</kbd> or click</span>
          <div class="wb-footer-actions">
            ${
              typeof spec.getNextStageIdx === "function" && spec.getNextStageIdx() !== null && this.mechSolved
                ? `<button type="button" class="wb-btn secondary" id="btn-mech-next-stage">Next Stage &rarr;</button>`
                : ""
            }
            ${
              this.mechSolved
                ? `<button type="button" class="wb-btn primary" id="btn-mech-confirm">${escapeHtml(spec.confirmLabel || "Continue [E]")}</button>`
                : `<button type="button" class="wb-btn" id="btn-mech-cancel">Back [Q]</button>`
            }
          </div>
        </footer>
      </div>
    `;

    this.modalHost.querySelector("#btn-mech-close")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-mech-cancel")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-mech-confirm")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-mech-next-stage")?.addEventListener("click", () => {
      const nextIdx = typeof spec.getNextStageIdx === "function" ? spec.getNextStageIdx() : null;
      if (nextIdx !== null && typeof spec.onSwitchStage === "function") {
        this._playUiTone("click");
        spec.onSwitchStage(nextIdx);
      }
    });
    this.modalHost.querySelectorAll("[data-wb-stage]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const sIdx = Number(tabBtn.getAttribute("data-wb-stage"));
        if (Number.isInteger(sIdx) && typeof spec.onSwitchStage === "function") {
          this._playUiTone("click");
          spec.onSwitchStage(sIdx);
        }
      });
    });
    this.modalHost.querySelectorAll("[data-mech-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-mech-opt"));
        if (Number.isInteger(idx)) this._handleMechanismChoice(idx);
      });
    });
  }

  openTerminal(id) {
    const norm = String(id || "").toLowerCase();
    if (norm === "radar" || norm === "radar_terminal" || norm === "crt1") {
      this._openModal("radar_terminal");
      this._renderRadarModal();
    } else if (norm === "router" || norm === "router_terminal" || norm === "crt2") {
      this._openModal("router_terminal");
      this._renderRouterModal();
    } else if (norm === "mrx_encounter" || norm === "mrx") {
      this._openModal("mrx_encounter");
      this._renderMrXModal();
    } else if (norm === "ep2_terminal") {
      this._openModal("ep2_terminal");
      this._renderEp2Modal();
    } else if (norm === "ep3_terminal") {
      this._openModal("ep3_terminal");
      this._renderEp3Modal();
    } else if (norm === "kojima_phack") {
      this._openKojimaPHackModal();
    } else if (norm === "leak_laptop") {
      this._openModal("leak_laptop");
      this._renderLeakLaptopModal();
    } else if (norm === "ep4_terminal") {
      this._openModal("ep4_terminal");
      this._renderEp4Modal();
    } else if (norm === "codex") {
      this.openCodex(this.codexTab);
    } else if (norm === "pause") {
      this.openPauseMenu(this.pauseContext);
    }
  }

  openPauseMenu(ctx = {}) {
    this.pauseContext = ctx || {};
    this.pauseOpenedAt = performance.now();
    this._openModal("pause");
    this._renderPauseModal();
  }

  openCodex(tabId, fromVictory = false) {
    if (!fromVictory && this.activeModal !== "victory") {
      this.returnToVictoryStats = null;
    }
    const cfg = EPISODE_CODEX_CONFIG[this.currentEpisode] || EPISODE_CODEX_CONFIG[1];
    if (tabId && cfg.tabs.some((t) => t.id === tabId)) {
      this.codexTab = tabId;
    } else if (!cfg.tabs.some((t) => t.id === this.codexTab)) {
      this.codexTab = cfg.tabs[0].id;
    }
    this._openModal("codex");
    this._renderCodexModal();
  }

  openVictoryDossier(stats) {
    this.returnToVictoryStats = stats || {};
    this._openModal("victory");
    this._renderVictoryModal(this.returnToVictoryStats);
  }

  openGameOverModal(ctx = {}) {
    this.gameOverCtx = ctx || {};
    this._openModal("gameover");
    this._renderGameOverModal();
  }

  _renderGameOverModal() {
    const ep = this.gameOverCtx?.episode || this.currentEpisode || 1;
    const deaths = this.gameOverCtx?.deathsCount || 1;
    const medGels = this.gameOverCtx?.medGels || 0;
    const hint =
      medGels > 0
        ? `You still carried <b>${medGels}</b> Med-Gel &ndash; press <kbd>H</kbd> as soon as the ECG turns amber.`
        : "Aim for headshots, shoot Cryo Tanks to freeze crowds, and press H to inject green Med-Gels.";
    const rows = [
      { id: "btn-gameover-checkpoint", label: "Continue", sub: "puzzles stay solved", key: "Enter" },
      { id: "btn-gameover-restart", label: "Restart floor", sub: `Episode 0${ep}`, key: "R" },
      { id: "btn-gameover-menu", label: "Main menu", sub: "", key: "" },
    ];
    this.goIdx = 0;
    this.modalHost.innerHTML = `
      <div class="go-stage">
        <div class="go-kicker">EPISODE 0${ep} &middot; INTERN KEON LENNEDY</div>
        <h2 class="go-title">VITALS LOST</h2>
        <div class="go-rule"></div>
        <p class="go-hint">${hint}</p>
        <nav class="go-menu" aria-label="Game over menu">
          ${rows
            .map(
              (r, i) => `
            <button type="button" class="go-row ${i === 0 ? "selected" : ""}" id="${r.id}" data-go-idx="${i}">
              <span class="go-arrow">&#9656;</span>
              <span class="go-label">${r.label}</span>
              <span class="go-sub">${r.sub}</span>
              <span class="go-key">${r.key}</span>
            </button>`
            )
            .join("")}
        </nav>
        <div class="go-foot">Retry ${deaths} on this floor &middot; <span>&minus;180 PTS</span></div>
      </div>
    `;

    const rowEls = Array.from(this.modalHost.querySelectorAll(".go-row"));
    const select = (i) => {
      this.goIdx = (i + rowEls.length) % rowEls.length;
      rowEls.forEach((el, k) => el.classList.toggle("selected", k === this.goIdx));
    };
    this._goSelect = select;
    rowEls.forEach((el, i) => el.addEventListener("mouseenter", () => select(i)));

    this.modalHost.querySelector("#btn-gameover-checkpoint")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.close(true);
      this.onContinueCheckpoint();
    });
    this.modalHost.querySelector("#btn-gameover-restart")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.close(true);
      if (typeof this.onSelectEpisode === "function") {
        this.onSelectEpisode(ep, true);
      } else {
        this.onReplay();
      }
    });
    this.modalHost.querySelector("#btn-gameover-menu")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.close(false);
      this.onReturnToTitle?.();
    });
  }

  _openModal(kind) {
    this._ideSidebarScroll = 0;
    if (this.phackTimer) {
      clearTimeout(this.phackTimer);
      this.phackTimer = null;
    }
    const wasOpen = this.isOpen();
    this.activeModal = kind;
    this.modalLayer.setAttribute("data-modal-kind", kind);
    this.modalLayer.classList.remove("hidden");
    this._playUiTone(
      ["radar_terminal", "router_terminal", "ep2_terminal", "ep3_terminal", "ep4_terminal"].includes(kind)
        ? "boot"
        : "click"
    );
    if (!wasOpen) {
      this.onOpen(kind);
    }
  }

  close(fromTrustedGesture = false) {
    if (!this.isOpen()) return;
    this._ideSidebarScroll = 0;
    if (this.phackTimer) {
      clearTimeout(this.phackTimer);
      this.phackTimer = null;
    }
    const closedKind = this.activeModal;
    if (closedKind === "codex" && this.returnToVictoryStats) {
      const savedStats = this.returnToVictoryStats;
      this._playUiTone("click");
      this.openVictoryDossier(savedStats);
      return;
    }
    this.returnToVictoryStats = null;
    this.activeModal = null;
    this.modalLayer.removeAttribute("data-modal-kind");
    this.modalLayer.classList.add("hidden");
    this.modalHost.innerHTML = "";
    this._playUiTone("click");
    this.onClose(closedKind, Boolean(fromTrustedGesture));
  }

  // =========================================================================
  // SIDE-DOCKED CORRIDOR ENCOUNTER #1: AUDITOR MR. X-04 (EP 02)
  // =========================================================================
  _handleMrXChoice(optId) {
    if (this.mrXPassed) return;
    const opt = MRX_OPTIONS.find((o) => o.id === optId);
    if (!opt || this.mrXWrongIds.has(optId)) return;

    if (opt.correct) {
      const flawless = this.mrXWrongIds.size === 0;
      this.mrXPassed = true;
      this.mrXLastFeedback = { ok: true, text: opt.praise, flawless };
      this._playUiTone("success");
      this.onMrXPassed({ flawless });
      this._renderMrXModal();
    } else {
      this.mrXWrongIds.add(optId);
      this.mrXLastFeedback = { ok: false, text: opt.roast };
      this._playUiTone("error");
      this.onMrXWrongAnswer({ penaltyHp: 18, penaltyDarts: 2, wrongCount: this.mrXWrongIds.size });
      this._renderMrXModal();
    }
  }

  _renderMrXModal() {
    const fb = this.mrXLastFeedback;
    const merged = this.mrXPassed;
    const cmds = {
      opt_ipynb_pip: "git add executed.ipynb && pip freeze > requirements.txt",
      opt_uv_nan_lock: "uv sync --locked  # + container + seed 42 + alt<0 -> NaN",
      opt_excel_raw: "open -a 'Microsoft Excel' data/raw/visits.csv",
      opt_unseed_llm: "curl https://public-llm.chat -d @data/raw/visits.csv",
    };

    const traceHtml = merged
      ? `<pre class="term-viz-pre"><span class="tv-dim">$ uv run --locked pytest -q  # ddls-course:2026.10</span>
ubuntu-latest : <span class="tv-ok">938 rows · seed=42 ['SUBJ-022','SUBJ-186'] ✓</span>
macos-arm64   : <span class="tv-ok">2 alt &lt; 0 masked as NaN + WARNING logged ✓</span></pre>`
      : `<pre class="term-viz-pre"><span class="tv-dim">$ pytest -q tests/test_repro.py  (@mrx-04)</span>
ubuntu-latest : <span class="tv-bad">FAIL – macOS pip freeze broke on Linux</span>
data-gate     : <span class="tv-bad">FAIL – unseeded draw &amp; 2 rows dropped!</span></pre>`;

    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel mac-term-window">
        <header class="mac-term-bar">
          <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
          <span class="mac-term-title">zsh &ndash; ci-audit &middot; @mrx-04</span>
          <span class="mac-status-tag ${merged ? "ok" : "bad"}">${merged ? "CI GREEN" : "CI FAILED"}</span>
        </header>

        <div class="re-panel-body mac-term-body">
          <div class="mac-quip">
            <strong>&ldquo;Relax, Keon &ndash; Mr. X won't chase you down hallways.&rdquo;</strong>
            <span>He's from Software QA, and your Linux build is red (wrong patch = <b>&minus;18 HP, &minus;2 Darts</b>):</span>
          </div>

          <div class="mac-term-viz">${traceHtml}</div>

          <div class="mac-term-choices">
            ${MRX_OPTIONS.map((opt, idx) => {
              const isWrong = this.mrXWrongIds.has(opt.id);
              const isRight = this.mrXPassed && opt.correct;
              const cls = `mac-choice-row ${isRight ? "correct" : isWrong ? "wrong" : ""}`;
              return `
                <button type="button" class="${cls}" data-mrx-choice="${opt.id}" ${
                isWrong || this.mrXPassed ? "disabled" : ""
              }>
                  <span class="mac-choice-key">${isRight ? "&#10003;" : isWrong ? "&#10005;" : idx + 1}</span>
                  <span class="mac-choice-text">
                    <code class="mac-choice-cmd">${escapeHtml(cmds[opt.id] || opt.title)}</code>
                    <span class="mac-choice-sub">${escapeHtml(opt.sub)}</span>
                  </span>
                </button>
              `;
            }).join("")}
          </div>

          ${
            fb
              ? `<div class="mac-term-stdout ${fb.ok ? "pass" : "fail"}">
                  &gt; ${escapeHtml(fb.text)}
                  ${fb.ok && fb.flawless ? ' <strong class="tv-gold">[+4 DARTS &amp; +300 PTS]</strong>' : ""}
                </div>`
              : ""
          }
        </div>

        <footer class="mac-term-footer">
          <span class="mac-term-hint">${this.mrXPassed ? "&#10003; Mr. X-04 stepped aside" : "Keys 1–4 or click"}</span>
          <div class="wb-footer-actions">
            ${
              this.mrXPassed
                ? `<button type="button" class="wb-btn primary" id="btn-mrx-continue">Enter Vault [Enter]</button>`
                : ""
            }
          </div>
        </footer>
      </div>
    `;

    this.modalHost.querySelectorAll("[data-mrx-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-mrx-choice");
        if (id) this._handleMrXChoice(id);
      });
    });
    this.modalHost.querySelector("#btn-mrx-continue")?.addEventListener("click", () => this.close(true));
  }

  // =========================================================================
  // SIDE-DOCKED ENCOUNTER #2: KOJIMA P-HACKING PARADOX (EP 04)
  // =========================================================================
  _openKojimaPHackModal() {
    this._openModal("kojima_phack");
    if (this.phackDisarmed) {
      this.phackPhase = "paradox";
      this._renderKojimaPHackModal();
      return;
    }
    this.phackPhase = "fake_win";
    this._renderKojimaPHackModal();
    this.phackTimer = setTimeout(() => {
      if (this.activeModal === "kojima_phack" && this.phackPhase === "fake_win") {
        this._revealKojimaParadox();
      }
    }, 1300);
  }

  _revealKojimaParadox() {
    if (this.phackTimer) {
      clearTimeout(this.phackTimer);
      this.phackTimer = null;
    }
    this.phackPhase = "paradox";
    this.audio?.playRecordScratch?.();
    this._renderKojimaPHackModal();
  }

  _handleKojimaChoice(optId) {
    if (this.phackDisarmed) return;
    const opt = KOJIMA_PHACK_OPTIONS.find((o) => o.id === optId);
    if (!opt || this.phackWrongIds.has(optId)) return;

    if (opt.correct) {
      this.phackDisarmed = true;
      this.phackLastFeedback = { ok: true, text: opt.praise };
      this._playUiTone("success");
      this.onKojimaPHackPassed();
      this._renderKojimaPHackModal();
    } else {
      this.phackWrongIds.add(optId);
      this.phackLastFeedback = { ok: false, text: opt.roast };
      this._playUiTone("error");
      this.onKojimaPHackWrong({ penaltyHp: 12 });
      this._renderKojimaPHackModal();
    }
  }

  _renderKojimaPHackModal() {
    if (this.phackPhase === "fake_win") {
      this.modalHost.innerHTML = `
        <div class="re-obsidian-panel mac-term-window">
          <div class="re-panel-body mac-term-body">
            <div class="fake-win-banner">
              <div class="fake-win-kicker">NOBEL TELETYPE &middot; BREAKING DISCOVERY</div>
              <h2 class="fake-win-heading">MIRACLE BIOMARKER M07 FOUND?!</h2>
              <p class="fake-win-copy">
                Scanned 20 blood markers at <code>p &lt; 0.05</code> &rarr; <strong>M07 hit <code>p = 0.031</code>!</strong><br/>
                Auto-publishing press release...
              </p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const disarmed = this.phackDisarmed;
    const pVals = [
      0.42, 0.78, 0.19, 0.63, 0.88, 0.31, 0.031, 0.54, 0.71, 0.24,
      0.83, 0.47, 0.14, 0.66, 0.92, 0.38, 0.59, 0.29, 0.74, 0.49,
    ];
    const barsSvg = pVals
      .map((p, i) => {
        const x = 22 + i * 21;
        const negLog = Math.min(2.9, -Math.log10(p));
        const h = Math.max(8, Math.round((negLog / 2.9) * 78));
        const y = 96 - h;
        const isM07 = i === 6;
        const fill = isM07 ? (disarmed ? "#38bdf8" : "#fb7185") : "#334155";
        return `
          <rect x="${x}" y="${y}" width="13" height="${h}" rx="2" fill="${fill}" opacity="${isM07 ? "1" : "0.8"}"/>
          ${
            isM07
              ? `<text x="${x + 6.5}" y="${y - 5}" text-anchor="middle" fill="${disarmed ? "#7dd3fc" : "#fda4af"}" font-size="9.5" font-weight="700" font-family="monospace">${disarmed ? "M07 BLOCKED" : "M07 p=0.031"}</text>`
              : ""
          }
          <text x="${x + 6.5}" y="108" text-anchor="middle" fill="${isM07 ? "#f8fafc" : "#64748b"}" font-size="7.5" font-family="monospace">${i + 1}</text>`;
      })
      .join("");

    const fb = this.phackLastFeedback;
    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel mac-term-window">
        <header class="mac-term-bar">
          <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
          <span class="mac-term-title">python3 &ndash; numpy / multiple-testing (m = 20)</span>
          <button type="button" class="mac-term-close" id="btn-phack-close"><kbd>Q</kbd> Back</button>
        </header>

        <div class="re-panel-body mac-term-body">
          <h2 class="mac-term-prompt">20 secondary blood markers were tested at p &lt; 0.05, flagging M07 (p = 0.031). Choose the cutoff rule:</h2>
          <p class="mac-term-context">Even when all 20 markers have zero real effect, testing 20 times at 5% gives a 1 &minus; 0.95&sup2;&sup0; = 64% chance of a fake hit. Control the 5% family-wise error budget:</p>

          <div class="mac-term-viz">
            <div class="term-viz-plot">
              <div class="term-viz-topline">
                <span>&gt;&gt;&gt; -np.log10(p_values)  # M01..M20</span>
                <strong style="color:${disarmed ? "#38bdf8" : "#fb7185"}">${disarmed ? "α/20 = 0.0025 ARMED" : "1 - 0.95²⁰ = 64% FALSE ALARM"}</strong>
              </div>
              <svg viewBox="0 0 448 114" class="phack-svg" aria-label="20 biomarker p-values chart">
                <line x1="14" y1="24" x2="438" y2="24" stroke="#38bdf8" stroke-width="1.5" />
                <text x="18" y="18" fill="#7dd3fc" font-size="8.8" font-weight="700" font-family="monospace">${disarmed ? "Bonferroni 0.05 / 20 = 0.0025" : "Family-wise 5% threshold (m = 20)"}</text>
                <line x1="14" y1="60" x2="438" y2="60" stroke="#f43f5e" stroke-width="1.3" stroke-dasharray="5,4" />
                <text x="272" y="55" fill="#fda4af" font-size="8.5" font-family="monospace">Unadjusted p = 0.05</text>
                <line x1="14" y1="96" x2="438" y2="96" stroke="#262e3d" stroke-width="1" />
                ${barsSvg}
              </svg>
            </div>
          </div>

          <div class="mac-term-choices">
            ${KOJIMA_PHACK_OPTIONS.map((opt, idx) => {
              const isWrong = this.phackWrongIds.has(opt.id);
              const isRight = this.phackDisarmed && opt.correct;
              return `
                <button type="button" class="mac-choice-row ${isRight ? "correct" : isWrong ? "wrong" : ""}" data-phack-choice="${opt.id}" ${
                isWrong || this.phackDisarmed ? "disabled" : ""
              }>
                  <span class="mac-choice-key">${isRight ? "&#10003;" : isWrong ? "&#10005;" : idx + 1}</span>
                  <span class="mac-choice-text">
                    <code class="mac-choice-cmd">${escapeHtml(opt.title)}</code>
                    <span class="mac-choice-sub">${escapeHtml(opt.sub)}</span>
                  </span>
                </button>
              `;
            }).join("")}
          </div>

          ${fb ? `<div class="mac-term-stdout ${fb.ok ? "pass" : "fail"}">&gt; ${escapeHtml(fb.text)}</div>` : ""}
        </div>

        <footer class="mac-term-footer">
          <span class="mac-term-hint">${disarmed ? "&#10003; Lever unlocked beside the 20-marker wall!" : "Wrong choice: -12 HP"}</span>
          <div class="wb-footer-actions">
            ${
              this.phackDisarmed
                ? `<button type="button" class="wb-btn primary" id="btn-phack-done">Unlock 0.0025 Lever [Enter]</button>`
                : ""
            }
          </div>
        </footer>
      </div>
    `;

    this.modalHost.querySelector("#btn-phack-close")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-phack-done")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelectorAll("[data-phack-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-phack-choice");
        if (id) this._handleKojimaChoice(id);
      });
    });
  }

  // =========================================================================
  // EPISODE 04 FORENSIC CLIMAX: DEV-LAPTOP-07 ZSH TERMINAL + COPILOT MEMO
  // =========================================================================
  _renderLeakLaptopModal() {
    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel mac-term-window" style="max-width:880px">
        <header class="mac-term-bar">
          <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
          <span class="mac-term-title">zsh &ndash; dev-laptop-07 &middot; ~/.zsh_history</span>
          <button type="button" class="mac-term-close" id="btn-leak-top-close"><kbd>Q</kbd> Close</button>
        </header>

        <div class="re-panel-body mac-term-body">
          <div class="leak-crime-grid">
            <div class="leak-terminal-box">
              <pre class="leak-terminal-trace"><strong>% claude --dangerously-skip-permissions</strong>
# Unapproved external CLI &middot; zero human review
[B1] <code>patients = len(visits)</code>       # 938 rows != 240 people
[B2] <code>visits[visits.alt &gt;= 0]</code>      # dropped 2 patients + pip freeze
[B3] <code>visits.merge(adverse_events)</code> # 1,055 clones + 36.1 mmol/mol
[B4] <code>ttest_ind(raw_visits)</code>        # p=0.93 noise + fake M07 (0.031)
<strong>% git push --force origin prod --no-verify</strong></pre>
            </div>

            <article class="leak-policy-paper">
              <span class="leak-policy-stamp">CORPORATE AI POLICY</span>
              <h3 style="margin:0 0 6px;font-size:15px;color:#141311">Only GitHub Copilot Approved</h3>
              <p style="margin:0 0 8px;font-size:12px;line-height:1.48;color:#23211e">
                <strong>GitHub Copilot</strong> is the sole approved coding assistant. <strong>Claude Code and other unapproved AI tools are forbidden.</strong>
              </p>
              <p style="margin:0;padding-top:7px;border-top:1px solid rgba(25,24,22,0.18);font-size:11.5px;line-height:1.45;color:#2c2925">
                <strong>Golden Rule:</strong> Even with Copilot, inspect <code>df.head()</code> and verify every suggestion with human review + <code>pytest</code> &amp; <code>Pandera</code>.
              </p>
            </article>
          </div>

          <div class="mac-term-stdout pass">&gt; Rogue session terminated. Welch 95% CI Core Console unlocked ahead!</div>
        </div>

        <footer class="mac-term-footer">
          <span class="mac-term-hint">Evidence logged to Case Files (<kbd>C</kbd>)</span>
          <div class="wb-footer-actions">
            <button type="button" class="wb-btn primary" id="btn-leak-kill">Terminate &amp; Unlock Console [E]</button>
          </div>
        </footer>
      </div>
    `;

    this.modalHost.querySelector("#btn-leak-top-close")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-leak-kill")?.addEventListener("click", () => this.close(true));
  }

  // =========================================================================
  // VS CODE JUPYTER NOTEBOOK (.IPYNB) + GITHUB COPILOT INLINE REVIEW ENGINE
  // =========================================================================
  _highlightPythonLineHtml(rawLine) {
    const KW = new Set(["import", "from", "as", "False", "True", "None", "and", "or", "not", "in", "is", "def", "return", "if", "elif", "else", "for", "while", "with", "try", "except", "raise", "class", "lambda", "pass", "assert"]);
    const re = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
    let out = "";
    let last = 0;
    let m;
    const line = String(rawLine);
    while ((m = re.exec(line)) !== null) {
      out += escapeHtml(line.slice(last, m.index));
      const tok = m[0];
      const e = escapeHtml(tok);
      if (m[1]) out += `<span class="py-comment">${e}</span>`;
      else if (m[2]) out += `<span class="py-str">${e}</span>`;
      else if (m[3]) out += `<span class="py-num">${e}</span>`;
      else if (KW.has(tok)) out += `<span class="py-kw">${e}</span>`;
      else if (line[m.index + tok.length] === "(") out += `<span class="py-fn">${e}</span>`;
      else out += e;
      last = m.index + tok.length;
    }
    return out + escapeHtml(line.slice(last));
  }

  _highlightPythonBlockHtml(codeText) {
    return String(codeText || "")
      .split("\n")
      .map((ln) => (ln.trim() === "" ? "&nbsp;" : this._highlightPythonLineHtml(ln)))
      .join("\n");
  }

  _getEpisodeSlotMap(ep) {
    if (ep === 1) return this.selectedChips;
    if (ep === 2) return this.ep2Chips;
    if (ep === 3) return this.ep3Chips;
    return this.ep4Chips;
  }

  _getCellDecision(ep, cell) {
    const decMap = (this.nbDecisions && this.nbDecisions[ep]) || {};
    if (decMap[cell.slotKey] === "accept" || decMap[cell.slotKey] === "reject") {
      return decMap[cell.slotKey];
    }
    const curChip = this._getEpisodeSlotMap(ep)?.[cell.slotKey];
    if (curChip === cell.goodChipId) {
      return cell.goodChipId === cell.acceptChipId ? "accept" : "reject";
    }
    return "pending";
  }

  setCopilotDecision(ep, slotKey, decision) {
    const spec = JUPYTER_NOTEBOOKS[ep];
    if (!spec) return;
    const cell = spec.cells.find((c) => c.slotKey === slotKey);
    if (!cell) return;
    const norm = decision === "accept" ? "accept" : "reject";
    if (!this.nbDecisions) this.nbDecisions = { 1: {}, 2: {}, 3: {}, 4: {} };
    if (!this.nbDecisions[ep]) this.nbDecisions[ep] = {};
    this.nbDecisions[ep][slotKey] = norm;
    this.nbReviewWarning = false;

    const slotMap = this._getEpisodeSlotMap(ep);
    slotMap[slotKey] = norm === "accept" ? cell.acceptChipId : cell.rejectChipId;
  }

  _hasPendingCopilotCells(ep) {
    const spec = JUPYTER_NOTEBOOKS[ep];
    if (!spec) return false;
    return spec.cells.some((c) => this._getCellDecision(ep, c) === "pending");
  }

  _scrollToFirstPendingCell() {
    requestAnimationFrame(() => {
      const scrollEl = this.modalHost.querySelector("#ide-sidebar-scroll");
      const pendingEl = this.modalHost.querySelector(".nb-cell-card.is-pending");
      if (scrollEl && pendingEl) {
        const top = Math.max(0, pendingEl.offsetTop - 24);
        scrollEl.scrollTo({ top, behavior: "smooth" });
      }
    });
  }

  _renderDfHeadTableHtml(dfTable) {
    if (!dfTable) return "";
    return `
      <div class="nb-df-wrap">
        <table class="nb-df-table" aria-label="pandas DataFrame preview">
          <thead>
            <tr>
              <th class="nb-df-idx"></th>
              ${dfTable.cols.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${dfTable.rows
              .map(
                (r) => `
              <tr>
                <td class="nb-df-idx">${escapeHtml(r.idx)}</td>
                ${r.vals
                  .map((cell) => {
                    if (cell && typeof cell === "object") {
                      return `<td><span class="nb-df-flag ${escapeHtml(cell.flag || "warn")}">${escapeHtml(cell.v)}</span></td>`;
                    }
                    return `<td>${escapeHtml(cell)}</td>`;
                  })
                  .join("")}
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
        <div class="nb-df-shape">${escapeHtml(dfTable.shape)}</div>
      </div>
    `;
  }

  _highlightNumberedPythonHtml(codeText, startLine = 1) {
    return String(codeText || "")
      .split("\n")
      .map((ln, idx) => {
        const body = ln.trim() === "" ? "&nbsp;" : this._highlightPythonLineHtml(ln);
        return `<div class="vsc-code-line"><span class="vsc-ln">${startLine + idx}</span><span class="vsc-lc">${body}</span></div>`;
      })
      .join("");
  }

  _renderZenStepHtml(ep, executeFnLabel = "Verify") {
    const spec = JUPYTER_NOTEBOOKS[ep];
    if (!this.nbStepIdx) this.nbStepIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const total = spec.cells.length;
    const stepIdx = Math.max(0, Math.min(total - 1, Number(this.nbStepIdx[ep]) || 0));
    const cell = spec.cells[stepIdx];
    const dec = this._getCellDecision(ep, cell);
    const slotMap = this._getEpisodeSlotMap(ep);
    const curChip = slotMap[cell.slotKey];
    const isChosen = dec === "accept" || dec === "reject";
    const isCorrect = isChosen && curChip === cell.goodChipId;
    const isLastStep = stepIdx === total - 1;

    return `
      <div class="zen-step-stage">
        <div class="zen-brief">
          <span class="zen-kicker">${escapeHtml(cell.kicker || `STEP ${stepIdx + 1} OF ${total}`)}</span>
          <h2 class="zen-question">${escapeHtml(cell.question)}</h2>
          <p class="zen-context">${escapeHtml(cell.context)}</p>
        </div>

        <div class="zen-df-box">
          ${this._renderDfHeadTableHtml(cell.stepDf || spec.dfTable)}
        </div>

        <div class="zen-choice-grid">
          <button
            type="button"
            class="zen-code-card ${
              dec === "accept" ? (isCorrect ? "picked-ok" : "picked-bad") : ""
            }"
            data-zen-card="accept"
            data-copilot-ep="${ep}"
            data-copilot-slot="${cell.slotKey}"
            data-copilot-decision="accept"
          >
            <div class="zen-card-head">
              <span class="zen-key-badge">${
                dec === "accept" ? (isCorrect ? "&#10003;" : "&#10005;") : "1"
              }</span>
              <span class="zen-card-role copilot">&#10022; Copilot Suggestion</span>
              <span class="zen-card-hint">${escapeHtml(cell.copilotHint || "")}</span>
            </div>
            <div class="vsc-code-block zen-card-code">
              ${this._highlightNumberedPythonHtml(cell.copilotCode, 1)}
            </div>
          </button>

          <button
            type="button"
            class="zen-code-card ${
              dec === "reject" ? (isCorrect ? "picked-ok" : "picked-bad") : ""
            }"
            data-zen-card="reject"
            data-copilot-ep="${ep}"
            data-copilot-slot="${cell.slotKey}"
            data-copilot-decision="reject"
          >
            <div class="zen-card-head">
              <span class="zen-key-badge">${
                dec === "reject" ? (isCorrect ? "&#10003;" : "&#10005;") : "2"
              }</span>
              <span class="zen-card-role manual">&#9998; Manual Fix</span>
              <span class="zen-card-hint">${escapeHtml(cell.rejectHint || "")}</span>
            </div>
            <div class="vsc-code-block zen-card-code">
              ${this._highlightNumberedPythonHtml(cell.rejectCode, 1)}
            </div>
          </button>
        </div>

        <div class="zen-feedback-row">
          ${
            !isChosen
              ? `<div class="zen-fb-msg idle">Press <kbd>1</kbd> or <kbd>2</kbd> (or click a Python card above) to test it on the table.</div>`
              : isCorrect
                ? `<div class="zen-fb-msg pass"><strong>&#10003;</strong> <span>${escapeHtml(cell.passOut)}</span></div>
                   ${
                     !isLastStep
                       ? `<button type="button" class="ide-continue-btn zen-next-btn" data-zen-next="${stepIdx + 1}">Next Step (${stepIdx + 2}/${total}) &rarr; <kbd>Enter</kbd></button>`
                       : ""
                   }`
                : `<div class="zen-fb-msg fail"><strong>&#10005;</strong> <span>${escapeHtml(cell.failOut)}</span></div>`
          }
        </div>
      </div>
    `;
  }

  _attachIdeHelpers(rawCodeGetter, rawCodeSetter) {
    this.modalHost.querySelectorAll("[data-ide-act]").forEach((actBtn) => {
      actBtn.addEventListener("click", () => {
        const targetId = actBtn.getAttribute("data-target-btn");
        if (targetId) this.modalHost.querySelector(`#${targetId}`)?.click();
      });
    });

    const scrollEl = this.modalHost.querySelector("#ide-sidebar-scroll");
    const cueEl = this.modalHost.querySelector("#ide-scroll-cue");
    if (scrollEl) {
      const syncCue = () => {
        if (!cueEl) return;
        const remaining = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight;
        cueEl.classList.toggle("hidden", remaining <= 16);
      };
      scrollEl.scrollTop = this._ideSidebarScroll || 0;
      scrollEl.addEventListener(
        "scroll",
        () => {
          this._ideSidebarScroll = scrollEl.scrollTop;
          syncCue();
        },
        { passive: true }
      );
      requestAnimationFrame(syncCue);
    }

    const editor = this.modalHost.querySelector("#raw-python-editor");
    const gutter = this.modalHost.querySelector("#ide-raw-gutter");
    if (editor) {
      const syncGutter = () => {
        if (!gutter) return;
        const count = Math.max(1, editor.value.split("\n").length);
        let nums = "";
        for (let i = 1; i <= count; i++) nums += `<span>${i}</span>`;
        gutter.innerHTML = nums;
      };
      const hl = this.modalHost.querySelector("#ide-raw-hl");
      const syncHl = () => {
        if (!hl) return;
        hl.innerHTML = editor.value.split("\n").map((ln) => this._highlightPythonLineHtml(ln)).join("\n") + "\n";
        hl.scrollTop = editor.scrollTop;
        hl.scrollLeft = editor.scrollLeft;
      };
      syncGutter();
      syncHl();
      editor.addEventListener("scroll", () => {
        if (gutter) gutter.scrollTop = editor.scrollTop;
        if (hl) {
          hl.scrollTop = editor.scrollTop;
          hl.scrollLeft = editor.scrollLeft;
        }
      });
      editor.addEventListener("input", () => {
        rawCodeSetter(editor.value);
        syncGutter();
        syncHl();
      });
      editor.addEventListener("keydown", (ev) => {
        if (ev.key === "Tab" && !ev.altKey) {
          ev.preventDefault();
          const start = editor.selectionStart;
          const end = editor.selectionEnd;
          editor.value = editor.value.slice(0, start) + "    " + editor.value.slice(end);
          editor.selectionStart = editor.selectionEnd = start + 4;
          rawCodeSetter(editor.value);
          syncGutter();
          syncHl();
        }
      });
    }
  }

  _renderVsCodeNotebookShell({
    ep,
    mode,
    chipsBtnId,
    rawBtnId,
    closeBtnId,
    templateBtnId,
    runBtnId,
    doneBtnId,
    topRunBtnId,
    runLabel = "Run All",
    doneLabel = "Continue",
    solved = false,
    todoRequirements = [],
    rawCode = "",
    outputHtml = "",
  }) {
    const spec = JUPYTER_NOTEBOOKS[ep];
    const isRaw = mode === "raw";
    if (!this.nbStepIdx) this.nbStepIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const totalCells = spec.cells.length;
    const curStep = Math.max(0, Math.min(totalCells - 1, Number(this.nbStepIdx[ep]) || 0));
    const slotMap = this._getEpisodeSlotMap(ep);

    const stepTabsHtml = !isRaw
      ? `<div class="zen-step-pills" role="tablist">
          ${spec.cells
            .map((c, idx) => {
              const d = this._getCellDecision(ep, c);
              const ok = (d === "accept" || d === "reject") && slotMap[c.slotKey] === c.goodChipId;
              return `<button type="button" class="zen-step-pill ${idx === curStep ? "active" : ""} ${
                ok ? "done" : ""
              }" data-nb-step="${idx}">
                <span class="zen-pill-dot">${ok ? "&#10003;" : idx + 1}</span>
                <span>${escapeHtml(c.tabShort || `Step ${idx + 1}`)}</span>
              </button>`;
            })
            .join("")}
        </div>`
      : `<span class="zen-raw-subtitle">Manual Python Bonus Mode (+500 PTS)</span>`;

    const mainContentHtml = !isRaw
      ? this._renderZenStepHtml(ep, runLabel)
      : `
        <div class="zen-raw-stage">
          <div class="zen-df-box">
            ${this._renderDfHeadTableHtml(spec.dfTable)}
          </div>
          <div class="vsc-editor-box">
            <div class="nb-raw-header">
              <div>
                <strong>${escapeHtml(spec.pyFileName)} &ndash; Complete the <code># TODO</code> lines (+500 PTS)</strong>
              </div>
              <button type="button" class="ide-reset-btn" id="${templateBtnId}">&#8634; Reset</button>
            </div>
            <ol class="nb-raw-todos">
              ${todoRequirements.map((item) => `<li>${item}</li>`).join("")}
            </ol>
            <div class="ide-raw-editor-wrap nb-raw-wrap">
              <div class="ide-raw-gutter" id="ide-raw-gutter" aria-hidden="true"></div>
              <div class="ide-raw-stack">
                <pre class="ide-raw-hl" id="ide-raw-hl" aria-hidden="true"></pre>
                <textarea id="raw-python-editor" class="code-editor-textarea ide-raw-textarea" spellcheck="false" wrap="off" autocomplete="off" autocapitalize="off">${escapeHtml(
                  rawCode
                )}</textarea>
              </div>
            </div>
          </div>
        </div>
      `;

    const activeFileTitle = isRaw ? spec.pyFileName : spec.fileName;

    return `
      <div class="ide-window nb-vscode-window">
        <header class="vsc-titlebar">
          <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
          <div class="vsc-window-title">${escapeHtml(activeFileTitle)} &ndash; Visual Studio Code</div>
          <button type="button" class="vsc-close-btn" id="${closeBtnId}" title="Close (Esc)">&#10005; Esc</button>
        </header>

        <div class="vsc-workbench">
          <aside class="vsc-activity-bar" aria-hidden="true">
            <div class="vsc-act-top">
              <span class="vsc-act-icon active">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 3h7l4 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M15 3v4h4"/></svg>
              </span>
              <span class="vsc-act-icon">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
              </span>
              <span class="vsc-act-icon">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="6,4 19,12 6,20"/></svg>
              </span>
            </div>
            <div class="vsc-act-bottom">
              <span class="vsc-act-icon copilot-on">&#10022;</span>
            </div>
          </aside>

          <div class="vsc-editor-area">
            <div class="vsc-tabs-bar" role="tablist">
              <button type="button" class="vsc-tab ${!isRaw ? "active" : ""}" id="${chipsBtnId}">
                <svg class="vsc-ipynb-svg" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <ellipse cx="8" cy="8" rx="6" ry="3.4" fill="none" stroke="#f37726" stroke-width="1.6"/>
                  <circle cx="12.5" cy="3.2" r="1.2" fill="#f37726"/>
                  <circle cx="3.5" cy="12.8" r="1.2" fill="#9e9e9e"/>
                </svg>
                <span>${escapeHtml(spec.fileName)}</span>
              </button>
              <button type="button" class="vsc-tab ${isRaw ? "active" : ""}" id="${rawBtnId}">
                <span class="vsc-py-icon">PY</span>
                <span>Write Python</span>
                <span class="ide-bonus-pill">+500</span>
              </button>
              <div class="vsc-tabs-spacer">
                ${stepTabsHtml}
              </div>
            </div>

            <div class="nb-scroll-wrap">
              <div class="nb-scroll-canvas zen-canvas" id="ide-sidebar-scroll">
                <span id="osc-patient-counter" class="hidden">${ep === 1 ? (solved ? "240" : "938") : ""}</span>
                <button type="button" class="hidden" id="${topRunBtnId}">Run</button>
                ${mainContentHtml}
              </div>
              <div class="ide-scroll-cue hidden" id="ide-scroll-cue" aria-hidden="true"></div>
            </div>

            ${
              isRaw || solved
                ? `<div class="vsc-exec-Dock">
                    <div class="vsc-exec-msg">${outputHtml}</div>
                    <div class="ide-status-actions">
                      ${
                        isRaw
                          ? `<button type="button" class="ide-run-btn ${solved ? "secondary" : ""}" id="${runBtnId}">&#9654; Run Script</button>`
                          : `<button type="button" class="hidden" id="${runBtnId}">Run</button>`
                      }
                      ${
                        solved
                          ? `<button type="button" class="ide-continue-btn" id="${doneBtnId}">&#10003; ${escapeHtml(doneLabel)} &rarr; <kbd>Enter</kbd></button>`
                          : ""
                      }
                    </div>
                  </div>`
                : `<button type="button" class="hidden" id="${runBtnId}">Run</button>`
            }
          </div>
        </div>

        <footer class="vsc-blue-statusbar">
          <div class="vsc-sb-left">
            <span>${escapeHtml(spec.lessonTag)}</span>
            <span>Keys [1] / [2]: Test Code &middot; [Enter]: Next</span>
          </div>
          <div class="vsc-sb-right">
            <span>Python 3.12</span>
            <span>&#10022; Copilot</span>
          </div>
        </footer>
      </div>
    `;
  }

  _bindNotebookInteractions(ep, prefix, setMode, rerender, executeFn, rawKey, template) {
    const q = (id) => this.modalHost.querySelector(id);
    q(`#btn-${prefix}-close`)?.addEventListener("click", () => this.close(true));
    q(`#btn-${prefix}-done`)?.addEventListener("click", () => this.close(true));
    q(`#btn-${prefix}-chips`)?.addEventListener("click", () => {
      setMode("chips");
      this._playUiTone("click");
      rerender();
    });
    q(`#btn-${prefix}-raw`)?.addEventListener("click", () => {
      setMode("raw");
      this._playUiTone("click");
      rerender();
    });
    q(`#btn-${prefix}-template`)?.addEventListener("click", () => {
      this[rawKey] = template;
      this._playUiTone("click");
      rerender();
    });
    q(`#btn-${prefix}-run`)?.addEventListener("click", () => executeFn());
    q(`#btn-${prefix}-top-run`)?.addEventListener("click", () => executeFn());

    this.modalHost.querySelectorAll("[data-nb-step]").forEach((pill) => {
      pill.addEventListener("click", () => {
        const s = Number(pill.getAttribute("data-nb-step"));
        if (Number.isInteger(s)) {
          if (!this.nbStepIdx) this.nbStepIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
          this.nbStepIdx[ep] = s;
          this._playUiTone("click");
          rerender();
        }
      });
    });

    this.modalHost.querySelectorAll("[data-zen-next]").forEach((nextBtn) => {
      nextBtn.addEventListener("click", () => {
        const nextStep = Number(nextBtn.getAttribute("data-zen-next"));
        if (Number.isInteger(nextStep)) {
          if (!this.nbStepIdx) this.nbStepIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
          this.nbStepIdx[ep] = nextStep;
          this._playUiTone("click");
          rerender();
        }
      });
    });

    this.modalHost.querySelectorAll("[data-copilot-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-copilot-slot");
        const dec = btn.getAttribute("data-copilot-decision");
        if (slot && dec) {
          this.setCopilotDecision(ep, slot, dec);
          const spec = JUPYTER_NOTEBOOKS[ep];
          const slotMap = this._getEpisodeSlotMap(ep);
          const cell = spec.cells.find((c) => c.slotKey === slot);
          const cellRight = cell && slotMap[slot] === cell.goodChipId;
          this._playUiTone(cellRight ? "success" : "error");

          const allRight = spec.cells.every(
            (c) => this._getCellDecision(ep, c) !== "pending" && slotMap[c.slotKey] === c.goodChipId
          );
          if (allRight) {
            executeFn();
          } else {
            rerender();
          }
        }
      });
    });

    this._attachIdeHelpers(
      () => this[rawKey],
      (v) => {
        this[rawKey] = v;
      }
    );
  }

  // =========================================================================
  // EPISODE 01 JUPYTER + COPILOT – DISPATCH RADAR CONSOLE
  // =========================================================================
  _renderRadarModal() {
    const res = this.lastRadarResult;
    const metrics = res?.metrics || {
      unique_patients: this.bootstrapData.broken_radar_summary?.assumed_patients ?? 938,
      missing_hba1c_pct: 0.0,
      min_alt: this.bootstrapData.broken_radar_summary?.min_alt ?? -1.0,
      site_means: { ALL_POOLED: this.bootstrapData.broken_radar_summary?.pooled_mean_hba1c ?? 15.0 },
    };
    const pOk = metrics.unique_patients === 240;
    const altOk = metrics.min_alt === -1.0 && Number(metrics.missing_hba1c_pct) === 1.5;
    const siteCOk = Number(metrics.site_means?.SiteC) === 36.1;

    const metricsPillsHtml = `
      <span class="ide-metric-pill ${pOk ? "ok" : "warn"}">Patients: <strong id="osc-patient-counter">${escapeHtml(metrics.unique_patients ?? "938")}</strong></span>
      <span class="ide-metric-pill ${altOk ? "ok" : "warn"}">SUBJ-019: ${altOk ? "kept ✓" : "at risk"}</span>
      <span class="ide-metric-pill ${siteCOk ? "ok" : "warn"}">SiteC drift: ${siteCOk ? "36.1 ✓" : "hidden"}</span>`;

    let outputHtml = `<div class="ide-out-msg">Click <strong>&#10003; Accept</strong> or <strong>&#10005; Reject</strong> on each Copilot suggestion above, then press <strong>&#9654; Run All</strong>.</div>`;
    if (this.nbReviewWarning && this.radarMode === "chips") {
      outputHtml = `<div class="ide-out-msg warn"><strong>Review pending:</strong> Choose <strong>&#10003; Accept</strong> or <strong>&#10005; Reject</strong> on every highlighted Copilot cell before running.</div>`;
    } else if (res) {
      outputHtml = res.ok
        ? `<div class="ide-out-msg pass"><strong>&#10003; Air Strike Aborted!</strong> Verified <strong>240 unique patients</strong> (not 938 rows) and flagged Clinic C's <code>mmol/mol</code> drift. Morgue stairwell unlocked! ${
            this.rawBonusEarned ? '<strong class="ide-bonus-inline">+500 BONUS</strong>' : ""
          }</div>`
        : `<div class="ide-out-msg fail"><strong>Notebook assertions failed:</strong> ${
            this.radarMode === "raw"
              ? (res.diagnostics || []).map(escapeHtml).join(" &middot; ")
              : "Check the red <code>AssertionError</code> output under the failing cell(s) above and re-run."
          }</div>`;
    }

    this.modalHost.innerHTML = this._renderVsCodeNotebookShell({
      ep: 1,
      mode: this.radarMode,
      chipsBtnId: "btn-ep1-chips",
      rawBtnId: "btn-ep1-raw",
      closeBtnId: "btn-ep1-close",
      templateBtnId: "btn-ep1-template",
      runBtnId: "btn-ep1-run",
      topRunBtnId: "btn-ep1-top-run",
      doneBtnId: "btn-ep1-done",
      runLabel: "Run All",
      doneLabel: "Head to Morgue",
      solved: this.radarSolved,
      attempted: this.radarAttempted,
      lastRes: res,
      todoRequirements: [
        "Set <code>unique_patients</code> to unique <code>subject_id</code> count (<strong>240</strong>, not 938 rows).",
        "Keep <code>missing_hba1c_pct</code> and <code>min_alt</code> (-1.0) without dropping rows.",
        "Group <code>hba1c</code> mean by <code>site_id</code> (<code>.round(1).to_dict()</code>) into <code>site_means</code>.",
      ],
      rawCode: this.rawPythonCode,
      metricsPillsHtml,
      outputHtml,
    });

    this._bindNotebookInteractions(
      1,
      "ep1",
      (m) => (this.radarMode = m),
      () => this._renderRadarModal(),
      () => this.executeRadarPatch(),
      "rawPythonCode",
      DEFAULT_RAW_TODO_SCRIPT
    );
  }

  async executeRadarPatch() {
    if (this.radarMode === "chips" && this._hasPendingCopilotCells(1)) {
      this.nbReviewWarning = true;
      this._playUiTone("error");
      if (this.activeModal === "radar_terminal") {
        this._renderRadarModal();
        this._scrollToFirstPendingCell();
      }
      return { ok: false, phase: "pending_review", diagnostics: ["Review all Copilot cells first."] };
    }

    this.nbReviewWarning = false;
    this.radarAttempted = true;
    const prevCount = this.lastRadarResult?.metrics?.unique_patients ?? 938;
    const payload =
      this.radarMode === "raw"
        ? { mode: "raw", code: this.rawPythonCode }
        : {
            mode: "chips",
            chips: [
              "merge_sites",
              this.selectedChips.slot2,
              this.selectedChips.slot3,
              this.selectedChips.slot4,
            ],
          };

    try {
      const resp = await fetch("/api/terminal/verify-radar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await resp.json();
      this.lastRadarResult = result;

      if (result.ok) {
        const firstSolve = !this.radarSolved;
        this.radarSolved = true;
        if (this.radarMode === "raw") this.rawBonusEarned = true;
        this._playUiTone("success");
        this.onUnlockStamp(1, "240 unique patients ≠ 938 visit rows");
        this.onUnlockStamp(2, "Caught SiteC mmol/mol units & -1.0 tube code");
        this.onRadarSolved({
          firstSolve,
          mode: this.radarMode,
          rawBonusEarned: this.rawBonusEarned,
          metrics: result.metrics,
        });
      } else {
        this._playUiTone("error");
      }

      if (this.activeModal === "radar_terminal") {
        this._renderRadarModal();
        if (result.ok && prevCount !== 240) {
          this._animateCounter("osc-patient-counter", 938, 240, 600);
        }
      }
      return result;
    } catch (err) {
      this._playUiTone("error");
      this.lastRadarResult = {
        ok: false,
        phase: "network_error",
        diagnostics: [`Terminal link error: ${err.message || err}`],
      };
      if (this.activeModal === "radar_terminal") this._renderRadarModal();
      return this.lastRadarResult;
    }
  }

  _animateCounter(elementId, fromVal, toVal, durationMs = 600) {
    const start = performance.now();
    const tick = (now) => {
      const el = document.getElementById(elementId);
      if (!el) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = Math.round(fromVal + (toVal - fromVal) * eased);
      el.textContent = t < 1 ? `${fromVal} → ${cur}` : `${toVal}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // =========================================================================
  // EPISODE 02 JUPYTER + COPILOT – LOCKDRIVE PROVENANCE
  // =========================================================================
  _renderEp2Modal() {
    const res = this.ep2LastResult;
    const m = res?.metrics || { rows_kept: 936, valid_alt: 936, warning_logged: false, spot_ids: [] };
    const rowsOk = m.rows_kept === 938 && m.valid_alt === 936;
    const warnOk = Boolean(m.warning_logged);
    const seedOk = Array.isArray(m.spot_ids) && m.spot_ids[0] === "SUBJ-022" && m.spot_ids[1] === "SUBJ-186";

    const metricsPillsHtml = `
      <span class="ide-metric-pill ${rowsOk ? "ok" : "warn"}">Rows: ${escapeHtml(m.rows_kept ?? 936)}/938</span>
      <span class="ide-metric-pill ${warnOk ? "ok" : "warn"}">Log: ${warnOk ? "Warning ✓" : "Silent"}</span>
      <span class="ide-metric-pill ${seedOk ? "ok" : "warn"}">Seed 42: ${seedOk ? "022 & 186 ✓" : "Drifted"}</span>
    `;

    let outputHtml = `<div class="ide-out-msg">Review Copilot's completions in Cells [2]&ndash;[4], then press <strong>&#9654; Run All</strong>.</div>`;
    if (this.nbReviewWarning && this.ep2Mode === "chips") {
      outputHtml = `<div class="ide-out-msg warn"><strong>Review pending:</strong> Choose <strong>&#10003; Accept</strong> or <strong>&#10005; Reject</strong> on every highlighted Copilot cell first.</div>`;
    } else if (res) {
      outputHtml = res.ok
        ? `<div class="ide-out-msg pass"><strong>&#10003; Lockdrive Verified (Reproducible &ne; Correct)!</strong> All 938 rows preserved, <code>['SUBJ-022', 'SUBJ-186']</code> locked, and Clinic C's 36.1 bug now reproduces identically across OSes. ${
            this.rawBonusEarned ? '<strong class="ide-bonus-inline">+500 BONUS</strong>' : ""
          }</div>`
        : `<div class="ide-out-msg fail"><strong>Checks failed:</strong> ${
            this.ep2Mode === "raw"
              ? (res.diagnostics || []).map(escapeHtml).join(" &middot; ")
              : "Inspect the red <code>AssertionError</code> cell output above and re-run."
          }</div>`;
    }

    this.modalHost.innerHTML = this._renderVsCodeNotebookShell({
      ep: 2,
      mode: this.ep2Mode,
      chipsBtnId: "btn-ep2-chips",
      rawBtnId: "btn-ep2-raw",
      closeBtnId: "btn-ep2-close",
      templateBtnId: "btn-ep2-template",
      runBtnId: "btn-ep2-run",
      topRunBtnId: "btn-ep2-top-run",
      doneBtnId: "btn-ep2-done",
      runLabel: "Run All",
      doneLabel: "Descend to B3",
      solved: this.ep2Solved,
      attempted: this.ep2Attempted,
      lastRes: res,
      todoRequirements: [
        "Set <code>alt &lt; 0</code> to <code>np.nan</code> without deleting rows (<code>rows_kept = 938</code>, <code>valid_alt = 936</code>) and call <code>logging.warning(...)</code>.",
        "Use <code>np.random.default_rng(42).choice(..., 2, replace=False)</code> on unique <code>subject_id</code> values into <code>spot_ids</code>.",
      ],
      rawCode: this.ep2RawCode,
      metricsPillsHtml,
      outputHtml,
    });

    this._bindNotebookInteractions(
      2,
      "ep2",
      (m) => (this.ep2Mode = m),
      () => this._renderEp2Modal(),
      () => this.executeEp2Patch(),
      "ep2RawCode",
      DEFAULT_EP2_TODO_SCRIPT
    );
  }

  async executeEp2Patch() {
    if (this.ep2Mode === "chips" && this._hasPendingCopilotCells(2)) {
      this.nbReviewWarning = true;
      this._playUiTone("error");
      if (this.activeModal === "ep2_terminal") {
        this._renderEp2Modal();
        this._scrollToFirstPendingCell();
      }
      return { ok: false, phase: "pending_review", diagnostics: ["Review all Copilot cells first."] };
    }

    this.nbReviewWarning = false;
    this.ep2Attempted = true;
    const payload =
      this.ep2Mode === "raw"
        ? { mode: "raw", code: this.ep2RawCode }
        : { mode: "chips", chips: [this.ep2Chips.s1, this.ep2Chips.s2, this.ep2Chips.s3] };
    try {
      const resp = await fetch("/api/terminal/verify-ep2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await resp.json();
      this.ep2LastResult = result;
      if (result.ok) {
        const firstSolve = !this.ep2Solved;
        this.ep2Solved = true;
        if (this.ep2Mode === "raw") this.rawBonusEarned = true;
        this._playUiTone("success");
        this.onUnlockStamp(4, "Provenance receipt + lossless NaN sentinel patch verified");
        this.onEpisodeConsoleSolved({ episode: 2, firstSolve, rawBonusEarned: this.rawBonusEarned });
      } else {
        this._playUiTone("error");
      }
      if (this.activeModal === "ep2_terminal") this._renderEp2Modal();
      return result;
    } catch (err) {
      this._playUiTone("error");
      return { ok: false, diagnostics: [String(err)] };
    }
  }

  // =========================================================================
  // EPISODE 03 JUPYTER + COPILOT – IDEMPOTENT 935-ROW PARQUET PIPELINE
  // =========================================================================
  _renderEp3Modal() {
    const res = this.ep3LastResult;
    const m = res?.metrics || { clean_rows: 1055, min_alt: -1.0, site_means: { SiteC: 36.0 }, unit_harmonized: false, idempotent_parquet: false };
    const joinOk = m.clean_rows === 935 && m.idempotent_parquet !== false;
    const altOk = Number(m.min_alt) === 8.0;
    const siteCOk = Number(m.site_means?.SiteC) === 7.67 && Boolean(m.unit_harmonized);

    const metricsPillsHtml = `
      <span class="ide-metric-pill ${joinOk ? "ok" : "warn"}">Rows: ${escapeHtml(m.clean_rows ?? 1055)}</span>
      <span class="ide-metric-pill ${altOk ? "ok" : "warn"}">Min ALT: ${escapeHtml(m.min_alt ?? -1.0)}</span>
      <span class="ide-metric-pill ${siteCOk ? "ok" : "warn"}">SiteC: ${escapeHtml(m.site_means?.SiteC ?? 36.0)}%</span>`;

    let outputHtml = `<div class="ide-out-msg">Review Copilot's completions in Cells [2]&ndash;[5], then press <strong>&#9654; Run All</strong>.</div>`;
    if (this.nbReviewWarning && this.ep3Mode === "chips") {
      outputHtml = `<div class="ide-out-msg warn"><strong>Review pending:</strong> Choose <strong>&#10003; Accept</strong> or <strong>&#10005; Reject</strong> on every highlighted Copilot cell first.</div>`;
    } else if (res) {
      outputHtml = res.ok
        ? `<div class="ide-out-msg pass"><strong>&#10003; 935-Row Parquet Table Verified!</strong> Clean parent join, <code>min_alt = 8.0</code>, <code>SiteC = 7.67%</code>, atomic 25 KB <code>visits_clean.parquet</code>. ${
            this.rawBonusEarned ? '<strong class="ide-bonus-inline">+500 BONUS</strong>' : ""
          }</div>`
        : `<div class="ide-out-msg fail"><strong>Schema gate rejected:</strong> ${
            this.ep3Mode === "raw"
              ? (res.diagnostics || []).map(escapeHtml).join(" &middot; ")
              : "Inspect the red <code>AssertionError</code> cell output above and re-run."
          }</div>`;
    }

    this.modalHost.innerHTML = this._renderVsCodeNotebookShell({
      ep: 3,
      mode: this.ep3Mode,
      chipsBtnId: "btn-ep3-chips",
      rawBtnId: "btn-ep3-raw",
      closeBtnId: "btn-ep3-close",
      templateBtnId: "btn-ep3-template",
      runBtnId: "btn-ep3-run",
      topRunBtnId: "btn-ep3-top-run",
      doneBtnId: "btn-ep3-done",
      runLabel: "Run All",
      doneLabel: "Enter B4 Lift",
      solved: this.ep3Solved,
      attempted: this.ep3Attempted,
      lastRes: res,
      todoRequirements: [
        "Deduplicate <code>visits_raw</code> (935 rows) and set <code>alt == -1.0</code> to <code>np.nan</code>.",
        "Convert <code>mmol/mol</code> rows via <code>(hba1c / 10.929) + 2.15</code> and set <code>unit_harmonized = True</code>.",
        "Merge onto 1-row <code>subjects</code> with <code>validate='many_to_one'</code> into <code>visits_clean</code>, and set <code>idempotent_parquet = True</code>.",
      ],
      rawCode: this.ep3RawCode,
      metricsPillsHtml,
      outputHtml,
    });

    this._bindNotebookInteractions(
      3,
      "ep3",
      (m) => (this.ep3Mode = m),
      () => this._renderEp3Modal(),
      () => this.executeEp3Patch(),
      "ep3RawCode",
      DEFAULT_EP3_TODO_SCRIPT
    );
  }

  async executeEp3Patch() {
    if (this.ep3Mode === "chips" && this._hasPendingCopilotCells(3)) {
      this.nbReviewWarning = true;
      this._playUiTone("error");
      if (this.activeModal === "ep3_terminal") {
        this._renderEp3Modal();
        this._scrollToFirstPendingCell();
      }
      return { ok: false, phase: "pending_review", diagnostics: ["Review all Copilot cells first."] };
    }

    this.nbReviewWarning = false;
    this.ep3Attempted = true;
    const payload =
      this.ep3Mode === "raw"
        ? { mode: "raw", code: this.ep3RawCode }
        : {
            mode: "chips",
            chips: [this.ep3Chips.s1, this.ep3Chips.s2, this.ep3Chips.s3, this.ep3Chips.s4],
          };
    try {
      const resp = await fetch("/api/terminal/verify-ep3", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await resp.json();
      this.ep3LastResult = result;
      if (result.ok) {
        const firstSolve = !this.ep3Solved;
        this.ep3Solved = true;
        if (this.ep3Mode === "raw") this.rawBonusEarned = true;
        this._playUiTone("success");
        this.onUnlockStamp(4, "Idempotent 935-row atomic Parquet build verified");
        this.onEpisodeConsoleSolved({ episode: 3, firstSolve, rawBonusEarned: this.rawBonusEarned });
      } else {
        this._playUiTone("error");
      }
      if (this.activeModal === "ep3_terminal") this._renderEp3Modal();
      return result;
    } catch (err) {
      this._playUiTone("error");
      return { ok: false, diagnostics: [String(err)] };
    }
  }

  // =========================================================================
  // EPISODE 04 JUPYTER + COPILOT – WELCH 95% CI & BONFERRONI CORE
  // =========================================================================
  _renderEp4Modal() {
    const res = this.ep4LastResult;
    const m = res?.metrics || { n_drug: 436, n_placebo: 488, effect_diff: 0.1, ci_low: 0.0, ci_high: 0.0, t_stat: 0.09, bonferroni_cutoff: 0.05 };
    const nOk = m.n_drug === 101 && m.n_placebo === 115;
    const ciOk = Number(m.effect_diff) === -1.19 && Number(m.ci_low) === -1.3 && Number(m.ci_high) === -1.08;
    const bonfOk = Number(m.bonferroni_cutoff) === 0.0025;

    const metricsPillsHtml = `
      <span class="ide-metric-pill ${nOk ? "ok" : "warn"}">n: ${escapeHtml(m.n_drug)}/${escapeHtml(m.n_placebo)}</span>
      <span class="ide-metric-pill ${ciOk ? "ok" : "warn"}">Effect: ${escapeHtml(m.effect_diff)}% [${escapeHtml(m.ci_low)}, ${escapeHtml(m.ci_high)}]</span>
      <span class="ide-metric-pill ${bonfOk ? "ok" : "warn"}">&alpha;/20: ${escapeHtml(m.bonferroni_cutoff)}</span>`;

    let outputHtml = `<div class="ide-out-msg">Review Copilot's completions in Cells [2]&ndash;[4], then press <strong>&#9654; Run All</strong>.</div>`;
    if (this.nbReviewWarning && this.ep4Mode === "chips") {
      outputHtml = `<div class="ide-out-msg warn"><strong>Review pending:</strong> Choose <strong>&#10003; Accept</strong> or <strong>&#10005; Reject</strong> on every highlighted Copilot cell first.</div>`;
    } else if (res) {
      outputHtml = res.ok
        ? `<div class="ide-out-msg pass"><strong>&#10003; Efficacy Verified: -1.19%, 95% CI [-1.30%, -1.08%], t = -21.06!</strong> Clears -0.50% goal and blocks fake M07 via Bonferroni 0.0025. ${
            this.rawBonusEarned ? '<strong class="ide-bonus-inline">+500 BONUS</strong>' : ""
          }</div>`
        : `<div class="ide-out-msg fail"><strong>Review blocked:</strong> ${
            this.ep4Mode === "raw"
              ? (res.diagnostics || []).map(escapeHtml).join(" &middot; ")
              : "Inspect the red <code>AssertionError</code> cell output above and re-run."
          }</div>`;
    }

    this.modalHost.innerHTML = this._renderVsCodeNotebookShell({
      ep: 4,
      mode: this.ep4Mode,
      chipsBtnId: "btn-ep4-chips",
      rawBtnId: "btn-ep4-raw",
      closeBtnId: "btn-ep4-close",
      templateBtnId: "btn-ep4-template",
      runBtnId: "btn-ep4-run",
      topRunBtnId: "btn-ep4-top-run",
      doneBtnId: "btn-ep4-done",
      runLabel: "Run All",
      doneLabel: "Board Tram",
      solved: this.ep4Solved,
      attempted: this.ep4Attempted,
      lastRes: res,
      todoRequirements: [
        "Harmonize <code>mmol/mol</code> to <code>%</code>, then compute <code>Week24 - Day0</code> per patient into <code>drug</code> (101) and <code>placebo</code> (115).",
        "Compute <code>effect_diff</code>, Welch 95% CI (<code>ci_low, ci_high</code>) and <code>t_stat</code> via <code>stats.ttest_ind(..., equal_var=False)</code>.",
        "Set <code>bonferroni_cutoff = 0.05 / 20</code> (<code>0.0025</code>).",
      ],
      rawCode: this.ep4RawCode,
      metricsPillsHtml,
      outputHtml,
    });

    this._bindNotebookInteractions(
      4,
      "ep4",
      (m) => (this.ep4Mode = m),
      () => this._renderEp4Modal(),
      () => this.executeEp4Patch(),
      "ep4RawCode",
      DEFAULT_EP4_TODO_SCRIPT
    );
  }

  async executeEp4Patch() {
    if (this.ep4Mode === "chips" && this._hasPendingCopilotCells(4)) {
      this.nbReviewWarning = true;
      this._playUiTone("error");
      if (this.activeModal === "ep4_terminal") {
        this._renderEp4Modal();
        this._scrollToFirstPendingCell();
      }
      return { ok: false, phase: "pending_review", diagnostics: ["Review all Copilot cells first."] };
    }

    this.nbReviewWarning = false;
    this.ep4Attempted = true;
    const payload =
      this.ep4Mode === "raw"
        ? { mode: "raw", code: this.ep4RawCode }
        : { mode: "chips", chips: [this.ep4Chips.s1, this.ep4Chips.s2, this.ep4Chips.s3] };
    try {
      const resp = await fetch("/api/terminal/verify-ep4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await resp.json();
      this.ep4LastResult = result;
      if (result.ok) {
        const firstSolve = !this.ep4Solved;
        this.ep4Solved = true;
        if (this.ep4Mode === "raw") this.rawBonusEarned = true;
        this._playUiTone("success");
        this.onUnlockStamp(2, "Welch -1.19% & 95% CI [-1.30%, -1.08%] verified");
        this.onEpisodeConsoleSolved({ episode: 4, firstSolve, rawBonusEarned: this.rawBonusEarned });
      } else {
        this._playUiTone("error");
      }
      if (this.activeModal === "ep4_terminal") this._renderEp4Modal();
      return result;
    } catch (err) {
      this._playUiTone("error");
      return { ok: false, diagnostics: [String(err)] };
    }
  }

  // =========================================================================
  // EPISODE 01 MORGUE – MINIMALIST MACOS TERMINAL TRIAGE CLI (5 STEPS)
  // =========================================================================
  _renderRouterModal() {
    const ticketIds = ["REQ-01", "REQ-02", "REQ-03", "REQ-04", "ALERT-05"];
    const shortTasks = [
      { input: "visits.csv (recorded rows)", ask: "Calculate average Week-24 blood sugar across all 4 clinics from recorded rows.", out: "clinic_averages" },
      { input: "Treatment vs. Placebo groups", ask: "Test if the experimental Treatment lowered blood sugar more than Placebo.", out: "effect_and_range" },
      { input: "1 new patient's Day-0 labs", ask: "Predict how a brand-new Day-0 patient will respond by Week 24.", out: "week24_forecast" },
      { input: "200-page trial manual (PDF)", ask: "Find the exact rule in the 200-page manual for clotted blood tubes.", out: "quoted_rule" },
      { input: "Private patient CSV -> Public AI", ask: "Someone pasted visits.csv into a public chatbot to calculate averages!", out: "security_action" },
    ];
    const laneCmd = {
      descriptive: "Table Summary (SQL / pandas)",
      inferential: "Clinical Statistics (Treatment vs. Placebo)",
      predictive: "Machine Learning Forecast",
      retrieval: "Protocol PDF Search",
      allow_ai: "Allow public chatbot shortcut",
      block_both: "Block it – use local Python/SQL & keep data private",
    };

    if (this.routerSolved) {
      this.modalHost.innerHTML = `
        <div class="re-obsidian-panel mac-term-window" style="max-width:680px">
          <header class="mac-term-bar">
            <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
            <span class="mac-term-title">zsh &ndash; ddls-triage (5/5 passed)</span>
            <button type="button" class="mac-term-close" id="btn-router-close"><kbd>Q</kbd> Close</button>
          </header>
          <div class="re-panel-body mac-term-body">
            <div class="mac-term-stdout pass">&gt; &#10003; All 5 methodology gates verified &ndash; B2 Freight Elevator unlocked!</div>
          </div>
          <footer class="mac-term-footer">
            <span class="mac-term-hint">Archived to Case Files (<kbd>C</kbd>)</span>
            <div class="wb-footer-actions">
              <button type="button" class="wb-btn primary" id="btn-router-done">Enter Freight Elevator [Enter]</button>
            </div>
          </footer>
        </div>
      `;
      this.modalHost.querySelector("#btn-router-close")?.addEventListener("click", () => this.close(true));
      this.modalHost.querySelector("#btn-router-done")?.addEventListener("click", () => this.close(true));
      return;
    }

    const step = ROUTER_SCENARIO_STEPS[this.routerStepIdx] || ROUTER_SCENARIO_STEPS[0];
    const tInfo = shortTasks[this.routerStepIdx] || shortTasks[0];
    const codeId = ticketIds[this.routerStepIdx];
    const isStepCorrect = this.routerPicked === step.correctId;
    const isFinalStep = this.routerStepIdx === ROUTER_SCENARIO_STEPS.length - 1;
    const engineTxt = this.routerPicked ? laneCmd[this.routerPicked].split("  ")[0] : "[ ? ]";

    const pipsHtml = ROUTER_SCENARIO_STEPS.map((_, i) =>
      `<span class="mac-pip ${i < this.routerStepIdx ? "done" : i === this.routerStepIdx ? "active" : ""}"></span>`
    ).join("");

    let feedbackHtml = "";
    if (this.routerPicked) {
      feedbackHtml = isStepCorrect
        ? `<div class="mac-term-stdout pass">&gt; &#10003; ${escapeHtml(step.okWhy)}</div>`
        : `<div class="mac-term-stdout fail">&gt; &#10005; ${escapeHtml(step.wrongWhy[this.routerPicked] || "Wrong methodology lane.")}</div>`;
    }

    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel mac-term-window" style="max-width:720px">
        <header class="mac-term-bar">
          <div class="ide-window-dots" aria-hidden="true"><span class="d1"></span><span class="d2"></span><span class="d3"></span></div>
          <span class="mac-term-title">zsh &ndash; ddls-triage (${this.routerStepIdx + 1}/${ROUTER_SCENARIO_STEPS.length})</span>
          <div class="mac-pips">${pipsHtml}</div>
          <button type="button" class="mac-term-close" id="btn-router-close"><kbd>Q</kbd> Close</button>
        </header>

        <div class="re-panel-body mac-term-body">
          <h2 class="mac-term-prompt">${escapeHtml(tInfo.ask)}</h2>
          <p class="mac-term-context">Clear the elevator queue by picking the right tool for this job (Request ${this.routerStepIdx + 1} of ${ROUTER_SCENARIO_STEPS.length}):</p>
          <div class="mac-term-viz">
            <pre class="term-viz-pre"><span class="tv-dim">$ elevator-queue --check ${escapeHtml(codeId)}</span>
input : <span class="tv-cyan">${escapeHtml(tInfo.input)}</span>  ──▶  <span class="${!this.routerPicked ? "tv-warn" : isStepCorrect ? "tv-ok" : "tv-bad"}">${escapeHtml(engineTxt)}</span>  ──▶  ${escapeHtml(tInfo.out)}</pre>
          </div>

          <div class="mac-term-choices">
            ${step.options
              .map((opt, idx) => {
                const cls =
                  this.routerPicked === opt.id
                    ? opt.id === step.correctId
                      ? "mac-choice-row correct"
                      : "mac-choice-row wrong"
                    : "mac-choice-row";
                const keyTxt =
                  this.routerPicked === opt.id
                    ? opt.id === step.correctId
                      ? "&#10003;"
                      : "&#10005;"
                    : `${idx + 1}`;
                return `
                  <button type="button" class="${cls}" data-step-choice="${opt.id}" data-router-idx="${idx}">
                    <span class="mac-choice-key">${keyTxt}</span>
                    <span class="mac-choice-text">
                      <code class="mac-choice-cmd">${escapeHtml(laneCmd[opt.id] || opt.title)}</code>
                      <span class="mac-choice-sub">${escapeHtml(opt.sub)}</span>
                    </span>
                  </button>
                `;
              })
              .join("")}
          </div>

          ${feedbackHtml}
        </div>

        <footer class="mac-term-footer">
          <span class="mac-term-hint">Ticket ${this.routerStepIdx + 1} of ${ROUTER_SCENARIO_STEPS.length} &middot; Keys <kbd>1</kbd>&ndash;<kbd>${step.options.length}</kbd></span>
          <div class="wb-footer-actions">
            ${
              isStepCorrect
                ? `<button type="button" class="wb-btn primary" id="btn-step-next">
                    ${isFinalStep ? "Unlock Elevator [Enter]" : "Next Ticket [Enter] &rarr;"}
                  </button>`
                : ""
            }
          </div>
        </footer>
      </div>
    `;

    this.modalHost.querySelector("#btn-router-close")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelectorAll("[data-step-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = btn.getAttribute("data-step-choice");
        if (picked) this.selectRouterOption(picked);
      });
    });
    this.modalHost.querySelector("#btn-step-next")?.addEventListener("click", () => {
      if (isFinalStep) {
        this.completeRouterVerification();
      } else {
        this.routerStepIdx += 1;
        this.routerPicked = null;
        this._playUiTone("click");
        this._renderRouterModal();
      }
    });
  }

  async completeRouterVerification() {
    try {
      const resp = await fetch("/api/terminal/verify-router", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lanes: {
            dispatch_1: "descriptive",
            dispatch_2: "inferential",
            dispatch_3: "predictive",
            dispatch_4: "retrieval",
          },
          switches: {
            kill_llm_math: true,
            kill_obs_causal_ml: true,
          },
        }),
      });
      const result = await resp.json();
      if (result.ok) {
        const firstSolve = !this.routerSolved;
        this.routerSolved = true;
        this._playUiTone("success");
        this.onUnlockStamp(4, "4 Question Types & AI Safety Cutout");
        this.onRouterSolved({ firstSolve });
        if (this.activeModal === "router_terminal") {
          this._renderRouterModal();
        }
      }
      return result;
    } catch (_err) {
      const firstSolve = !this.routerSolved;
      this.routerSolved = true;
      this.onUnlockStamp(4, "4 Question Types & AI Safety Cutout");
      this.onRouterSolved({ firstSolve });
      if (this.activeModal === "router_terminal") {
        this._renderRouterModal();
      }
      return { ok: true };
    }
  }

  // =========================================================================
  // DARK RE2R ARCHIVAL CASE FILES BINDER ([C])
  // =========================================================================
  _renderCodexModal() {
    const cfg = EPISODE_CODEX_CONFIG[this.currentEpisode] || EPISODE_CODEX_CONFIG[1];
    const activeTabObj = cfg.tabs.find((t) => t.id === this.codexTab) || cfg.tabs[0];

    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel">
        <header class="re-panel-header">
          <div>
            <div class="re-panel-kicker">KEON LENNEDY &middot; DAY-1 CASE FILES &middot; EPISODE 0${this.currentEpisode} (${this.unlockedStamps.size}/4 LOGGED)</div>
            <h2 class="re-panel-title">${escapeHtml(cfg.heading)}</h2>
          </div>
          <button type="button" class="re-panel-close" id="btn-codex-close"><kbd>C</kbd> Close</button>
        </header>

        <div class="re-panel-body">
          <div class="stamps-strip">
            ${cfg.stamps
              .map((s) => {
                const ok = this.unlockedStamps.has(s.id);
                return `
                <div class="stamp-pill-card ${ok ? "unlocked" : ""}">
                  <strong>${escapeHtml(s.title)}</strong><br/>
                  <span>${ok ? "ARCHIVED" : "UNVERIFIED"}</span>
                </div>
              `;
              })
              .join("")}
          </div>

          <nav class="codex-tabs-bar" aria-label="Case File Sections">
            ${cfg.tabs
              .map(
                (tab) => `
              <button
                type="button"
                class="codex-tab-btn ${tab.id === activeTabObj.id ? "active" : ""}"
                data-codex-tab-id="${tab.id}"
              >${escapeHtml(tab.label)}</button>
            `
              )
              .join("")}
          </nav>

          <div class="codex-cards-grid">
            ${activeTabObj.cards
              .map(
                (card) => `
              <article class="codex-card">
                <h4>${escapeHtml(card.title)}</h4>
                <ul>
                  ${card.items.map((item) => `<li>${item}</li>`).join("")}
                </ul>
              </article>
            `
              )
              .join("")}
          </div>
        </div>

        <footer class="re-panel-footer">
          <span style="font-size:11.5px;color:var(--text-muted)">Simulation paused while reviewing D.D.L.S. archival records.</span>
          <button type="button" class="re-action-btn primary" id="btn-codex-resume">CLOSE BINDER [C]</button>
        </footer>
      </div>
    `;

    this.modalHost.querySelector("#btn-codex-close")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-codex-resume")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelectorAll("[data-codex-tab-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-codex-tab-id");
        if (id) {
          this.codexTab = id;
          this._playUiTone("click");
          this._renderCodexModal();
        }
      });
    });
  }

  // =========================================================================
  // OBSIDIAN RE2R RESULTS LEDGER (_renderVictoryModal)
  // =========================================================================
  _computeRank(stats) {
    let score = Number(stats.scoreBonus || 0);
    if (stats.radarSolved) score += 300;
    if (stats.routerSolved) score += 300;
    score += (stats.survivorsRescued || 0) * 150;
    score += (stats.stampsUnlocked || 0) * 75;
    score += (stats.hostilesNeutralized || 0) * 40;
    if (stats.rawBonusEarned || this.rawBonusEarned) score += 500;
    score -= (stats.friendlyFireHits || 0) * 250;
    score -= (stats.survivorsLost || 0) * 300;
    score -= (stats.defibUsedCount || 0) * 180;

    let grade = "B";
    const noCasualties = (stats.friendlyFireHits || 0) === 0;
    const reqSurv = stats.totalSurvivors ?? 1;
    const rescuedAll = (stats.survivorsRescued || 0) >= reqSurv;
    const bothTerminals = Boolean(stats.radarSolved && stats.routerSolved);

    if (bothTerminals && rescuedAll && noCasualties && (stats.defibUsedCount || 0) === 0) {
      grade = "S";
    } else if (bothTerminals && (rescuedAll || noCasualties)) {
      grade = "A";
    }
    return { grade, score: Math.max(100, score) };
  }

  _renderVictoryModal(stats) {
    const ep = this.currentEpisode;
    const cfg = EPISODE_CODEX_CONFIG[ep] || EPISODE_CODEX_CONFIG[1];
    const { grade, score } = this._computeRank(stats);
    const elapsedSec = Math.max(1, Math.round(stats.elapsedSeconds || 0));
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
    const ss = String(elapsedSec % 60).padStart(2, "0");
    const isFinalAvailableEpisode = ep >= 4;
    const hasNextEp = !isFinalAvailableEpisode && typeof this.onSelectEpisode === "function";

    this.recordEpisodeClear({ episode: ep, grade, score, elapsedSec });
    const progress = this.getCampaignProgress() || { episodes: {} };
    const epProgress = progress.episodes || {};

    this._playUiTone("success");

    const floorNames = {
      1: "01 · Precinct",
      2: "02 · Server B2",
      3: "03 · Cistern B3",
      4: "04 · Deep Lab B4",
    };

    const floorJumpHtml = [1, 2, 3, 4]
      .map((n) => {
        const rec = epProgress[String(n)];
        const rankTxt = rec && rec.cleared && rec.bestRank ? ` · ${rec.bestRank}` : "";
        return `<button type="button" class="victory-floor-btn ${n === ep ? "current" : ""}" data-victory-jump-ep="${n}">${escapeHtml(
          floorNames[n] + rankTxt
        )}</button>`;
      })
      .join("");

    const footerLeadHtml = isFinalAvailableEpisode
      ? `<span style="font-size:11.5px;color:var(--re-gold)"><strong>Act I Investigation Complete, Keon Lennedy!</strong> All 4 sub-levels cleared, leak traced to DEV-LAPTOP-07, and Treatment efficacy (-1.19%) verified.</span>`
      : `<span style="font-size:11.5px;color:var(--text-muted)">Next Floor: <strong style="color:#f4f3ef">${escapeHtml(cfg.nextLabel)}</strong></span>`;

    const hasPyBonus = Boolean(stats.rawBonusEarned || this.rawBonusEarned);

    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel re-results-window">
        <header class="re-panel-header">
          <div>
            <div class="re-panel-kicker">RESULTS &ndash; EPISODE 0${ep} &middot; INTERN: KEON LENNEDY (DAY 01)</div>
            <h2 class="re-panel-title">${escapeHtml(cfg.victoryTitle)}</h2>
          </div>
        </header>

        <div class="re-panel-body">
          <div class="re-results-grid">
            <div class="re-ledger-table">
              <div class="re-ledger-row">
                <span class="re-ledger-label">CLEAR TIME</span>
                <span class="re-ledger-val">${mm}:${ss}</span>
              </div>
              <div class="re-ledger-row">
                <span class="re-ledger-label">PATIENTS RESCUED</span>
                <span class="re-ledger-val">${stats.survivorsRescued || 0} / ${stats.totalSurvivors ?? 1}</span>
              </div>
              <div class="re-ledger-row">
                <span class="re-ledger-label">HOSTILES SEDATED</span>
                <span class="re-ledger-val">${stats.hostilesNeutralized || 0}</span>
              </div>
              <div class="re-ledger-row">
                <span class="re-ledger-label">FRIENDLY FIRE</span>
                <span class="re-ledger-val ${(stats.friendlyFireHits || 0) > 0 ? "ledger-penalty" : ""}">${stats.friendlyFireHits || 0}</span>
              </div>
              <div class="re-ledger-row">
                <span class="re-ledger-label">PATIENTS LOST</span>
                <span class="re-ledger-val ${(stats.survivorsLost || 0) > 0 ? "ledger-penalty" : ""}">${stats.survivorsLost || 0}</span>
              </div>
              <div class="re-ledger-row">
                <span class="re-ledger-label">DEATHS / RETRIES</span>
                <span class="re-ledger-val ${(stats.defibUsedCount || 0) > 0 ? "ledger-penalty" : ""}">${stats.defibUsedCount || 0}</span>
              </div>
              <div class="re-ledger-row">
                <span class="re-ledger-label">CASE FILES</span>
                <span class="re-ledger-val">${stats.stampsUnlocked ?? this.unlockedStamps.size} / 4</span>
              </div>
              <div class="re-ledger-row total">
                <span class="re-ledger-label">TOTAL SCORE ${hasPyBonus ? "(+500 PYTHON BONUS)" : ""}</span>
                <span class="re-ledger-val">${score} PTS</span>
              </div>
            </div>

            <div class="re-rank-monument">
              <span class="re-rank-caption">EVALUATION RANK</span>
              <div class="rank-grade-badge ${grade === "S" ? "rank-s" : ""}">${grade}</div>
            </div>
          </div>

          <section class="re-mastery-section">
            <div class="re-mastery-heading">${escapeHtml(cfg.lessonLabel)}</div>
            <ul class="re-mastery-list">
              ${cfg.masteryBullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </section>

          <div class="victory-floor-strip">
            <span style="font-size:10.5px;font-weight:600;letter-spacing:0.16em;color:var(--text-muted)">LEVEL SELECT</span>
            <div class="victory-floor-pills">${floorJumpHtml}</div>
          </div>
        </div>

        <footer class="re-panel-footer">
          ${footerLeadHtml}
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <button type="button" class="re-action-btn" id="btn-victory-codex">CASE FILES [C]</button>
            <button type="button" class="re-action-btn" id="btn-replay-shift">REPLAY EP 0${ep}</button>
            <button type="button" class="re-action-btn" id="btn-victory-main-menu">MAIN MENU</button>
            ${
              hasNextEp
                ? `<button type="button" class="re-action-btn" id="btn-victory-save-exit">SAVE &amp; EXIT</button>
                   <button type="button" class="re-action-btn primary" id="btn-next-episode">NEXT: EPISODE 0${ep + 1} &rarr;</button>`
                : `<button type="button" class="re-action-btn primary" id="btn-victory-save-exit">SAVE &amp; EXIT [ENTER]</button>`
            }
          </div>
        </footer>
      </div>
    `;

    this.modalHost.querySelector("#btn-victory-codex")?.addEventListener("click", () => {
      this.openCodex(this.codexTab, true);
    });
    this.modalHost.querySelector("#btn-replay-shift")?.addEventListener("click", () => {
      this.returnToVictoryStats = null;
      if (typeof this.onSelectEpisode === "function") {
        this.close(true);
        this.onSelectEpisode(ep, true);
      } else {
        this.onReplay();
      }
    });
    this.modalHost.querySelectorAll("[data-victory-jump-ep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetEp = Number(btn.getAttribute("data-victory-jump-ep")) || 1;
        this.returnToVictoryStats = null;
        this._playUiTone("click");
        this.close(true);
        this.onSelectEpisode?.(targetEp, true);
      });
    });
    this.modalHost.querySelector("#btn-victory-main-menu")?.addEventListener("click", () => {
      this.returnToVictoryStats = null;
      this._playUiTone("click");
      this.close(false);
      this.onReturnToTitle?.();
    });
    this.modalHost.querySelector("#btn-victory-save-exit")?.addEventListener("click", () => {
      this.returnToVictoryStats = null;
      this._playUiTone("click");
      this.close(false);
      this.onSaveAndExit?.({ episode: ep, grade, score, elapsedSec });
    });
    this.modalHost.querySelector("#btn-next-episode")?.addEventListener("click", () => {
      this.returnToVictoryStats = null;
      this.close(true);
      this.onSelectEpisode?.(ep + 1, true);
    });
  }

  refreshIfPaused() {
    if (this.activeModal === "pause") {
      this._renderPauseModal();
    }
  }

  // =========================================================================
  // FRAMELESS OBSIDIAN RE2R PAUSE MENU (_renderPauseModal)
  // =========================================================================
  _renderPauseModal() {
    const ctx = this.pauseContext || {};
    const ep = this.currentEpisode;
    const objective = ctx.objectiveTitle || "Investigate Sub-Level";
    const statusText =
      ep === 1
        ? ctx.radarSolved
          ? "STRIKE ABORTED"
          : `STRIKE ${ctx.strikeClock || "25:00"}`
        : ctx.hudBadgeText || `SUB-LEVEL B${ep}`;
    const rescuedText = `${ctx.survivorsRescued ?? 0}/${ctx.totalSurvivors ?? 1} PATIENTS`;
    const notesText = `${this.unlockedStamps.size}/4`;
    const isMuted = Boolean(this.audio && typeof this.audio.isMuted === "function" && this.audio.isMuted());
    const isFs = Boolean(this.isFullscreen());
    const curSens = Number(this.getAimSensitivity()) || 1.0;
    const trackerChips = Array.isArray(ctx.trackerChips) ? ctx.trackerChips : [];

    const sensChoices = [
      { val: 0.72, label: "LOW" },
      { val: 1.0, label: "NORMAL" },
      { val: 1.35, label: "FAST" },
    ];

    const checklistHtml =
      trackerChips.length > 0
        ? `<div class="pause-checklist-line">
            ${trackerChips
              .map(
                (c) =>
                  `<span class="pause-checklist-item ${c.status === "done" ? "done" : ""}">${c.label}</span>`
              )
              .join("<span>&middot;</span>")}
           </div>`
        : `<div class="pause-checklist-line">
            <span>${escapeHtml(statusText)}</span>
            <span>&middot;</span>
            <span>${escapeHtml(rescuedText)}</span>
            <span>&middot;</span>
            <span>FILES ${escapeHtml(notesText)}</span>
           </div>`;

    this.modalHost.innerHTML = `
      <div class="re-obsidian-panel re-pause-window">
        <header class="re-panel-header">
          <div>
            <div class="re-panel-kicker">DEAD LIVES &middot; INTERN: KEON LENNEDY &middot; EPISODE 0${ep}</div>
            <h2 class="re-panel-title">PAUSED</h2>
          </div>
          <button type="button" class="re-panel-close" id="btn-pause-top-close"><kbd>P</kbd> Resume</button>
        </header>

        <div class="re-panel-body">
          <div class="pause-objective-block">
            <strong>OBJECTIVE:</strong> ${escapeHtml(objective)}
            <div style="margin-top:4px;font-size:11.5px;color:#7dd3fc">Press <kbd>Q</kbd> in 3D view anytime to project the glowing Floor Path</div>
            ${checklistHtml}
          </div>

          <nav class="re-pause-menu-list" aria-label="Pause Menu">
            <button type="button" class="re-pause-row primary-resume" id="btn-pause-resume">
              <span>RESUME</span>
              <kbd>P</kbd>
            </button>
            <button type="button" class="re-pause-row" id="btn-pause-codex">
              <span>CASE FILES (${escapeHtml(notesText)})</span>
              <kbd>C</kbd>
            </button>
            <div class="re-pause-inline-row">
              <span class="re-pause-inline-label">DISPLAY</span>
              <div class="sens-pills">
                <button type="button" class="sens-pill-btn ${!isFs ? "active" : ""}" data-fullscreen-mode="windowed">WINDOWED</button>
                <button type="button" class="sens-pill-btn ${isFs ? "active" : ""}" data-fullscreen-mode="fullscreen" id="btn-pause-fullscreen">FULLSCREEN</button>
              </div>
            </div>
            <div class="re-pause-inline-row">
              <span class="re-pause-inline-label">AUDIO</span>
              <button type="button" class="sens-pill-btn ${!isMuted ? "active" : ""}" id="btn-pause-mute">
                ${isMuted ? "MUTED [M]" : "ON [M]"}
              </button>
            </div>
            <div class="re-pause-inline-row">
              <span class="re-pause-inline-label">AIM SENSITIVITY</span>
              <div class="sens-pills">
                ${sensChoices
                  .map((sc) => {
                    const active = Math.abs(curSens - sc.val) < 0.1;
                    return `<button type="button" class="sens-pill-btn ${active ? "active" : ""}" data-aim-sens="${sc.val}">${sc.label}</button>`;
                  })
                  .join("")}
              </div>
            </div>
            <div class="re-pause-inline-row">
              <span class="re-pause-inline-label">EPISODE SELECT</span>
              <div class="pause-ep-strip">
                ${[1, 2, 3, 4]
                  .map(
                    (n) =>
                      `<button type="button" class="sens-pill-btn ${n === ep ? "active" : ""}" data-jump-ep="${n}">0${n}</button>`
                  )
                  .join("")}
              </div>
            </div>
            <button type="button" class="re-pause-row" id="btn-pause-restart">
              <span>RESTART EPISODE 0${ep}</span>
            </button>
            <button type="button" class="re-pause-row" id="btn-pause-main-menu">
              <span>MAIN MENU</span>
            </button>
            <button type="button" class="re-pause-row danger-row" id="btn-pause-save-exit">
              <span>SAVE &amp; EXIT</span>
            </button>
          </nav>

          <div class="pause-controls-grid">
            <span><kbd>WASD</kbd> Move</span>
            <span><kbd>Shift</kbd> Sprint</span>
            <span><kbd>LMB</kbd> Shoot</span>
            <span><kbd>Q</kbd> Path</span>
            <span><kbd>F</kbd> Kick</span>
            <span><kbd>E</kbd> Interact</span>
            <span><kbd>H</kbd> Heal</span>
            <span><kbd>Alt+Enter</kbd> Fullscreen</span>
          </div>
        </div>
      </div>
    `;

    this.modalHost.querySelector("#btn-pause-resume")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-pause-top-close")?.addEventListener("click", () => this.close(true));
    this.modalHost.querySelector("#btn-pause-codex")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.openCodex(this.codexTab);
    });
    this.modalHost.querySelector("#btn-pause-mute")?.addEventListener("click", () => {
      if (this.audio) this.audio.setMuted(!this.audio.isMuted());
      this._playUiTone("click");
      this._renderPauseModal();
    });
    this.modalHost.querySelectorAll("[data-fullscreen-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wantFs = btn.getAttribute("data-fullscreen-mode") === "fullscreen";
        this._playUiTone("click");
        this.onToggleFullscreen?.(wantFs);
        setTimeout(() => this.refreshIfPaused(), 60);
      });
    });
    this.modalHost.querySelectorAll("[data-aim-sens]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.getAttribute("data-aim-sens")) || 1.0;
        this.setAimSensitivity(val);
        this._playUiTone("click");
        this._renderPauseModal();
      });
    });
    this.modalHost.querySelectorAll("[data-jump-ep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetEp = Number(btn.getAttribute("data-jump-ep")) || 1;
        this._playUiTone("click");
        this.close(true);
        if (typeof this.onSelectEpisode === "function") {
          this.onSelectEpisode(targetEp, true);
        }
      });
    });
    this.modalHost.querySelector("#btn-pause-restart")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.close(true);
      if (typeof this.onSelectEpisode === "function") {
        this.onSelectEpisode(ep, true);
      } else {
        this.onReplay();
      }
    });
    this.modalHost.querySelector("#btn-pause-main-menu")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.close(false);
      this.onReturnToTitle?.();
    });
    this.modalHost.querySelector("#btn-pause-save-exit")?.addEventListener("click", () => {
      this._playUiTone("click");
      this.close(false);
      this.onSaveAndExit?.({ fromPause: true, episode: ep });
    });
  }
}
