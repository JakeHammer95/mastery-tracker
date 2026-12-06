# Standards Mastery Tracker 4.0

[Open the live demo](https://jakehammer95.github.io/mastery-tracker/)

Standards Mastery Tracker is a browser-based portfolio demo for standards-based assessment and instructional planning. Start with a fictional Kansas classroom and move from recorded evidence to a reteach plan.

## Try it

1. **Home** shows a snapshot for the selected class and standard. Select a bar under **Standard Mastery Trends** to inspect a recently assessed standard. **Needs Attention** lists learners currently rated Beginning or Developing.
2. **Assess** walks you through choosing a class, choosing a subject and standard, and entering ratings. Click a rating and type **1** for Beginning, **2** for Developing, or **3** for Proficient. Arrow keys or Enter move between rows. Backspace or Delete clears the current rating and keeps earlier evidence. The rating preview links to details, the rubric, and student history. Alt+Enter opens the same details.
3. **Instructional Groups** suggests placements from the latest ratings. Rename groups and adjust learners’ placements before saving. **Create Reteach Group** on Home drafts a single group with the flagged learners. Plans are stored per class and standard and can be edited later.
4. **Progress** shows a class’s results by evidence date and links to individual student histories. **Standards** opens the full scope controls and standard-level details. **Reports** shows evidence coverage and exports the current selection.
5. **Advanced Tools** contains the original mastery matrix, batch assessment, focus and priorities, PLC groups, MTSS review, and data and backup tools. **Take the guided tour** on Home provides an optional introduction.

The assessment summary updates after each rating. **Resume assessment** restores the last selected class and standard in the current browser.

## Scoring and standards

The latest dated record determines the current rating. Same-day records use save order. Clearing records a reset while preserving earlier evidence. Each class snapshot counts students for one standard, with unassessed students shown separately. Each trend bar divides the number rated Proficient by the number with a current rating. The progress timeline takes up to 12 evidence dates for the selected standard.

The Kansas K–12 index contains standard codes, strands, and page references across math, reading, writing, and speaking and listening. Some entries include original practice prompts. For exact wording, follow the [Kansas mathematics source](https://ksde.gov/student-success/resources-by-subject-area/mathematics/mathematics-standards) or the [Kansas ELA source](https://ksde.gov/student-success/resources-by-subject-area/english-language-arts/english-language-arts-standards). Math focus labels map [KSDE’s 2018 cluster guidance](https://community.ksde.gov/math/KansasMathStandardsDocuments/GradeLevelFOCUSDocuments.aspx) to the index. The demo rubric is independently developed. Group suggestions and MTSS flags are starting points for teacher review.

## Data and limitations

Use fictional students and fictional notes. The published site contains a seeded roster, assessment history, and standards reference metadata. There are no accounts, analytics, or shared database. Entered data stays in local browser storage. Clearing site data or switching browsers can remove access to your workspace. Avoid concurrent editing in several tabs and export a backup before moving browsers.

JSON backups include rosters, ratings, priorities, and saved group plans. Older version 1 and 2 backups remain supported. Browser preferences such as the last class and standard are device-specific. CSV is a snapshot of the selected roster and standards scope. Groups are suggestions based on the selected standard, without cross-standard optimization. The demo is designed for portfolio evaluation with fictional records.

## Develop and publish

Run a local server from the root of this repository.

```sh
python3 -m http.server 8000 --directory docs
```

Open [http://localhost:8000](http://localhost:8000). There is no build step or package installation.

| File | Purpose |
| --- | --- |
| `docs/index.html` | Application entry point and workspace shell |
| `docs/assets/classroom.js` | Home, guided assessment, editable groups, progress, reporting, and walkthrough |
| `docs/assets/classroom.css` | Version 4 theme, dashboards, and responsive layouts |
| `docs/assets/tracker.js` | Shared evidence and roster operations, existing advanced tools, imports, and exports |
| `docs/assets/catalog.js` | Standards index and original practice prompts |
| `docs/.nojekyll` | Serves the files directly via GitHub Pages |

Create a branch for changes and test the core workflows with fictional records. Merge a reviewed pull request into `main` to deploy. GitHub Pages serves `main` from `/docs`. Check the Pages run in the **Actions** tab and open the live site when it succeeds. To roll back a release, revert the update in a new commit and verify the redeployment.

This public repository carries no open-source license. GitHub’s terms apply to viewing and forking. Official standards documents are linked from KSDE.
