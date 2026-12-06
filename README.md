# Standards Mastery Tracker

Standards Mastery Tracker is an educational technology portfolio demo for classroom assessment and instructional planning. Explore how quick ratings, assessment histories and student groups can support a PLC conversation using fictional learners.

## Try the demo

1. Open the dashboard. Select a grade, subject, domain, focus filter or classroom. The demo starts in Grade 1 mathematics.
2. Select a matrix cell and type **1** for Needs support, **2** for Progressing or **3** for Meets. Use arrow keys or Enter to move between cells. Press Backspace or Delete to clear the current rating and keep earlier evidence in the history.
3. Select the cell preview to open the rubric and individual history. Select a column heading for the class-level view of that standard. Select outside the detail dialog or press Escape to close it.
4. Use **Assessment entry** to stage multiple ratings and save them as a batch. An older assessment can be recorded without changing a more recent rating.
5. Use **Focus & priorities**, **PLC groups**, **MTSS review** and **Student roster** to plan follow-up. MTSS flags are prompts for team review.
6. Use **Data & backups** to download or restore a JSON backup, export a CSV snapshot, restore the demo or start with a blank fictional roster.

## Standards and scoring

The Kansas K–12 index contains standard codes, strands and page references for mathematics, reading, writing, and speaking and listening. Open official wording on the corresponding [mathematics source](https://ksde.gov/student-success/resources-by-subject-area/mathematics/mathematics-standards) or [ELA source](https://ksde.gov/student-success/resources-by-subject-area/english-language-arts/english-language-arts-standards). Selected standards also have original sample practice prompts. Math focus labels map [KSDE’s 2018 cluster guidance](https://community.ksde.gov/math/KansasMathStandardsDocuments/GradeLevelFOCUSDocuments.aspx) to the index. The demonstration rubric is independent of KSDE, and this project is independently developed.

The dashboard uses the latest dated evidence for each student-target pair. Same-day entries are resolved in save order. The mastery percentage divides the count rated **Meets** by the count with a current rating. Evidence coverage divides the count with a current rating by the total possible student-target pairs in the selected scope.

## Data handling

Use fictional learners and sample assessment notes. The application has no accounts, analytics or shared database. The roster, notes and scores are stored in the current browser. JSON backups include the full local workspace. CSV exports contain the current snapshot for the selected grade, classroom and standards filters. Clearing browser storage or moving to a different browser can remove access to local changes, so export a JSON backup before moving the workspace.

## Run locally

The app uses static HTML, CSS and JavaScript with no build step or package installation.

```sh
python3 -m http.server 8000 --directory docs
```

Visit [http://localhost:8000](http://localhost:8000).

| File | Purpose |
| --- | --- |
| `docs/index.html` | App entry point and navigation shell |
| `docs/assets/tracker.css` | Visual styles, responsive layout and print styles |
| `docs/assets/tracker.js` | Rating workflows, reports, roster, and local storage |
| `docs/assets/catalog.js` | Standards index and original demonstration prompts |
| `docs/.nojekyll` | Serves the app files directly on GitHub Pages |

## Publish and maintain

After release approval, open the repository’s **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/docs**, then select **Save**. On GitHub Free the repository must be public for this setup.

For a future update, create a branch from `main`, make your changes under `docs/` and run the app locally. Verify quick entry, clearing a rating, batch save, a backup export and the mobile layout with fictional data. Open a pull request and merge it into `main` when ready. Check the **Actions** tab for the Pages deployment, then open the current site from **Settings → Pages** and repeat the quick-entry check. If a release needs to be rolled back, revert the change in a new commit on `main` and verify the redeployment.

This repository carries no open-source license. GitHub’s terms apply to viewing and forking public repositories. Official standards documents are provided through links to KSDE.
