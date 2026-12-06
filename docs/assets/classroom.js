'use strict';

// Guided classroom views share the established roster, assessment history and storage.
const classroomPreferencesKey = 'standards-mastery-tracker-guided-v4';
let classroomPreferences = readClassroomPreferences();
let assessmentStep = 1;
let tourStep = 0;
let groupDraft = null;

const classroomPages = [
  ['home', 'Home', 'home'], ['students', 'My Classes', 'class'],
  ['guided', 'Assess', 'assess'], ['progress', 'Progress', 'progress'],
  ['planner', 'Instructional Groups', 'class'], ['standards', 'Standards', 'book'],
  ['reports', 'Reports', 'report'],
];

const advancedPages = [
  ['dashboard', 'Mastery matrix'], ['assessment', 'Batch assessment'],
  ['priorities', 'Focus & priorities'], ['groups', 'PLC groups'],
  ['mtss', 'MTSS review'], ['data', 'Data & backups'],
];

const iconPaths = {
  home: 'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
  class: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 6a4 4 0 1 1 0 4m-4 2a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  assess: 'M9 11l3 3 8-8m-3-2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6',
  progress: 'M4 20V13h3v7zm6 0V8h3v12zm6 0V3h3v17z',
  book: 'M12 6v14m-9-3V4h4a5 5 0 0 1 5 2 5 5 0 0 1 5-2h4v13h-4a7 7 0 0 0-5 3 7 7 0 0 0-5-3z',
  report: 'M6 3h8l4 4v14H6zm8 0v5h4m-8 4h4m-4 4h4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  alert: 'M12 8v5m0 3h.01M3 20 12 4l9 16z',
  tools: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4',
};

function classroomIcon(name) {
  return `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[name]}"/></svg>`;
}

function readClassroomPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(classroomPreferencesKey));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
  } catch {}
  return {};
}

function saveClassroomPreferences() {
  try {
    localStorage.setItem(classroomPreferencesKey, JSON.stringify(classroomPreferences));
  } catch {}
}

function classKey(gradeLevel, classroom) {
  return JSON.stringify([gradeLevel, classroom]);
}

function classChoices() {
  const classes = new Map();
  for (const learner of state.students) {
    const key = classKey(learner.grade, learner.teacher);
    if (!classes.has(key)) classes.set(key, { key, grade: learner.grade, name: learner.teacher });
  }
  return [...classes.values()].sort((a, b) => GRADES.indexOf(a.grade) - GRADES.indexOf(b.grade) || a.name.localeCompare(b.name));
}

function selectedClass() {
  return classChoices().find(choice => choice.key === classKey(grade, teacher)) || classChoices()[0];
}

function classRoster(choice = selectedClass()) {
  return choice ? state.students.filter(learner => learner.grade === choice.grade && learner.teacher === choice.name) : [];
}

function guidedTargets(choice = selectedClass(), selectedSubject = subject) {
  return choice ? ALL_TARGETS.filter(item => item.subject === selectedSubject &&
    (item.grade === bandFor(choice.grade, selectedSubject) || item.grade === 'ALL')) : [];
}

function chooseGuidedTarget(items, people, wanted) {
  return items.find(item => item.id === wanted) ||
    items.find(item => item.official && people.some(person => current(person.id, item.id))) ||
    items.find(item => item.official) || items[0];
}

function rememberClassroom() {
  const choice = selectedClass();
  if (!choice || teacher !== choice.name || grade !== choice.grade) return;
  const targetItem = guidedTargets(choice).find(item => item.id === target);
  classroomPreferences.lastClass = choice.key;
  classroomPreferences.lastSubject = subject;
  if (targetItem) classroomPreferences.lastTarget = targetItem.id;
  saveClassroomPreferences();
}

function setClassroom(choice, selectedSubject = subject, wanted = '') {
  if (!choice) return;
  grade = choice.grade;
  teacher = choice.name;
  subject = SUBJECTS.includes(selectedSubject) ? selectedSubject : 'Math';
  focusFilter = domain = 'all';
  studentFilter = '';
  const item = chooseGuidedTarget(guidedTargets(choice), classRoster(choice), wanted);
  if (item) {
    if (!item.official || item.domain === 'Mathematical Practices') domain = item.domain;
    target = item.id;
  }
  scopeTargets();
}

function restoreClassroom() {
  const choices = classChoices();
  const choice = choices.find(item => item.key === classroomPreferences.lastClass) || choices[0];
  setClassroom(choice, classroomPreferences.lastSubject, classroomPreferences.lastTarget);
}

function classroomSummary() {
  const choice = selectedClass();
  const people = classRoster(choice);
  const items = guidedTargets(choice);
  const item = chooseGuidedTarget(items, people, target);
  const counts = item ? stats(people, [item]) : [people.length, 0, 0, 0];
  return { choice, people, items, item, counts };
}

function classroomNav() {
  const links = (rows) => rows.map(([id, label, icon]) => {
    const active = view === id || (id === 'students' && view === 'profile');
    return `<button class="nav${active ? ' active' : ''}" ${id === 'guided' ? 'data-guide="start"' : `data-view="${id}"`} ${active ? 'aria-current="page"' : ''}>
      ${icon ? classroomIcon(icon) : ''}<span>${label}</span></button>`;
  }).join('');
  const advanced = advancedPages.some(([id]) => view === id);
  document.getElementById('nav').innerHTML = `
    <div class="core-nav">${links(classroomPages)}</div>
    <details class="advanced-nav" ${advanced || classroomPreferences.advanced ? 'open' : ''}>
      <summary>${classroomIcon('tools')} Advanced Tools</summary>
      <div>${links(advancedPages)}</div>
    </details>`;
  document.querySelector('.advanced-nav').addEventListener('toggle', event => {
    classroomPreferences.advanced = event.target.open;
    saveClassroomPreferences();
  });
}

function guidedHeading(title, detail, actions = '') {
  return `<header class="guide-heading"><div><h1 tabindex="-1">${title}</h1><p>${detail}</p></div>${actions}</header>`;
}

function classroomSelect(id, choice) {
  return `<label>Class<select id="${id}">${classChoices().map(item => `<option value="${esc(item.key)}" ${choice?.key === item.key ? 'selected' : ''}>${esc(item.name)} · ${esc(gradeText(item.grade))}</option>`).join('')}</select></label>`;
}

function guidedStandardSelect(id, items, item) {
  return `<label>Standard<select id="${id}" ${items.length ? '' : 'disabled'}>
    ${items.length ? items.map(entry => `<option value="${esc(entry.id)}" ${entry.id === item?.id ? 'selected' : ''}>${esc(entry.code)} · ${esc(entry.short)}${entry.official ? '' : ' (practice)'}</option>`).join('') : '<option>No standards in this scope</option>'}</select></label>`;
}

function levelSummary(counts, percentages = false) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  return `<div class="mastery-summary" role="group" aria-label="Current mastery counts">
    <div class="mastery-band" aria-hidden="true">${[3, 2, 1, 0].map(level => `<span class="level-${level}" style="width:${total ? counts[level] / total * 100 : 0}%"></span>`).join('')}</div>
    <div class="mastery-counts">${[3, 2, 1, 0].map(level => `<div><span class="level-dot level-${level}"></span><span>${LEVEL[level]}</span><strong>${counts[level]}</strong>${percentages && total ? `<small>${pct(counts[level], total)} of class</small>` : ''}</div>`).join('')}</div>
  </div>`;
}

function recentStandards(people, items) {
  return items.filter(item => item.official).map(item => {
    const histories = people.map(person => history(person.id, item.id));
    const dates = histories.flatMap(entries => entries.filter(entry => entry.level > 0).map(entry => entry.date));
    const counts = stats(people, [item]);
    const date = dates.reduce((latest, value) => value > latest ? value : latest, '');
    return { item, date, counts };
  }).filter(row => row.date).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
}

function standardTrends(people, items, selected) {
  const rows = recentStandards(people, items);
  if (!rows.length) return '<p class="guide-empty">Record an assessment to see class proficiency by standard.</p>';
  return `<div class="standards-chart" role="group" aria-label="Proficiency on recently assessed standards">
    ${rows.map(({ item, counts, date }) => {
      const amount = assessed(counts);
      const value = amount ? Math.round(100 * counts[3] / amount) : 0;
      return `<button class="chart-column" data-guide="chart" data-standard="${esc(item.id)}" aria-pressed="${item.id === selected?.id}" aria-label="${esc(item.code)}: ${amount ? value + '% proficient, ' + amount + ' assessed' : 'no current ratings'}, last assessed ${date}">
        <span class="chart-value">${amount ? value + '%' : '—'}</span>
        <span class="chart-track" aria-hidden="true"><span style="height:${value}%"></span></span>
        <strong>${esc(item.code)}</strong>
      </button>`;
    }).join('')}
  </div><p class="small">Proficient ÷ students with a current rating. Select a bar to inspect its standard.</p>`;
}

function emptyClass() {
  return `<section class="card guide-empty"><h2>Add a class to get started</h2><p>Add a fictional student in My Classes to create your first class.</p><button class="primary" data-view="students">Open My Classes</button></section>`;
}

function classroomHome() {
  const { choice, people, items, item, counts } = classroomSummary();
  const support = item ? people.filter(person => [1, 2].includes(current(person.id, item.id))) : [];
  const mostRecent = recentStandards(people, items)[0];
  return guidedHeading('Your classroom, at a glance.', choice ? `${esc(gradeText(choice.grade))} · ${esc(choice.name)} · ${esc(subject === 'Math' ? 'Mathematics' : subject)}` : 'Set up a fictional classroom to explore the tracker.',
    '<button class="primary action-icon" data-guide="resume">Continue assessing ' + classroomIcon('arrow') + '</button>') + `
  ${loadWarning ? `<p role="status" class="notice">${esc(loadWarning)}</p>` : ''}
  <section class="card next-steps">
    <h2>Your Next Steps</h2>
    <div class="steps-row">
      <button data-guide="start"><span class="step-number">1</span><span><strong>Select a Class</strong><small>Choose who you’ll assess.</small></span></button>
      ${classroomIcon('arrow')}
      <button class="step-emphasis" data-guide="choose-standard" ${choice ? '' : 'disabled'}><span class="step-number">2</span><span><strong>Rate a Standard</strong><small>Record evidence as you go.</small></span></button>
      ${classroomIcon('arrow')}
      <button data-view="planner"><span class="step-number">3</span><span><strong>Plan What's Next</strong><small>Build groups from current ratings.</small></span></button>
    </div>
  </section>
  ${choice ? `<div class="classroom-dashboard">
    <section class="card snapshot-card">
      <div class="section-head"><h2>Class Mastery Snapshot</h2>${mostRecent ? `<span class="snapshot-meta">Latest evidence · ${esc(mostRecent.date)}</span>` : ''}</div>
      <div class="fieldrow dashboard-controls">${classroomSelect('homeClass', choice)}${guidedStandardSelect('homeStandard', items, item)}</div>
      ${item ? levelSummary(counts, true) : '<p>No standard selected.</p>'}
      <div class="trend-divider">
        <h3>Standard Mastery Trends</h3>
        ${standardTrends(people, items, item)}
      </div>
    </section>
    <section class="card attention-card">
      <h2 class="action-icon">${classroomIcon('alert')} Needs Attention</h2>
      <p><strong>${support.length} ${support.length === 1 ? 'student' : 'students'}</strong> rated Beginning or Developing${item ? ` on <strong>${esc(item.code)}</strong>` : ''}.</p>
      ${item ? `<p class="small">${esc(item.short)}</p>` : ''}
      ${support.length ? `<ul>${support.map(person => {
        const level = current(person.id, item.id);
        return `<li><button class="link" data-profile="${esc(person.id)}">${esc(person.name)}</button><span class="level-tag s${level}">${LEVEL[level]}</span></li>`;
      }).join('')}</ul>` : '<p class="guide-empty">No students currently flagged on this standard.</p>'}
      <button class="primary action-icon" data-guide="reteach" ${support.length ? '' : 'disabled'}>${classroomIcon('class')} Create Reteach Group</button>
    </section>
  </div>
  <section class="card resume-card">
    <h2 class="action-icon">${classroomIcon('clock')} Pick Up Where You Left Off</h2>
    <p>${esc(choice.name)}${item ? ` · ${esc(item.code)} · ${esc(item.short)}` : ''}</p>
    <button data-guide="resume">Resume assessment</button>
    <button class="link" data-guide="tour">Take the guided tour</button>
  </section>` : emptyClass() + '<p><button data-guide="tour">Take the guided tour</button></p>'}`;
}

function assessmentGuide() {
  const { choice, people, items, item } = classroomSummary();
  const stepLabels = ['Choose a class', 'Choose a subject and standard', 'Enter ratings'];
  const steps = `<nav class="assessment-steps" aria-label="Assessment steps">${stepLabels.map((label, index) =>
    `<button data-guide="step-${index + 1}" ${assessmentStep === index + 1 ? 'aria-current="step"' : ''}
      ${index > 0 && !choice || index === 2 && !item ? 'disabled' : ''}><span class="step-number">${index + 1}</span>${label}</button>`).join('')}</nav>`;
  const heading = guidedHeading('Assess students', 'Select a class and standard, then record evidence directly in the rating column.');
  if (!choice) return heading + steps + emptyClass();
  if (assessmentStep === 1) {
    return heading + steps + `<section class="card step-card"><h2>Choose a class</h2>
      <div class="fieldrow">${classroomSelect('guidedClass', choice)}<button class="primary" data-guide="step-2">Continue to standards</button></div>
      <p>${people.length} fictional ${people.length === 1 ? 'learner' : 'learners'} in this class.</p></section>`;
  }
  if (assessmentStep === 2 || !item) {
    return heading + steps + `<section class="card step-card"><h2>Choose a subject and standard</h2><p>${esc(choice.name)} · ${esc(gradeText(choice.grade))}</p>
      <div class="fieldrow"><label>Subject<select id="guidedSubject">${options(SUBJECTS, subject, value => value === 'Math' ? 'Mathematics' : value)}</select></label>${guidedStandardSelect('guidedStandard', items, item)}</div>
      ${item ? `<div class="standard-note"><strong>${esc(item.code)} · ${esc(item.short)}</strong><p>${esc(item.description)}</p>${item.official ? sourceLink(item.subject === 'Math' ? 'math' : 'ela', item.page) : ''}</div>` : ''}
      <button class="primary" data-guide="step-3" ${item ? '' : 'disabled'}>Continue to ratings</button></section>`;
  }
  return heading + steps + `<div class="assessment-layout">
    <section class="card">
      <div class="section-head"><div><h2>${esc(item.code)} · ${esc(item.short)}</h2><p>${esc(choice.name)} · ${esc(gradeText(choice.grade))}</p></div>${quickDateField()}</div>
      <p>${esc(item.description)}</p>
      <p class="rating-tips"><strong>1</strong> Beginning · <strong>2</strong> Developing · <strong>3</strong> Proficient<br>Enter or arrow keys move between rows. Backspace clears a rating. Alt+Enter opens details.</p>
      <div class="scroll"><table class="guided-ratings"><thead><tr><th scope="col">Student</th><th scope="col">Rating</th><th scope="col">Current level</th></tr></thead>
      <tbody>${people.map(person => `<tr><th scope="row"><button class="link" data-profile="${esc(person.id)}">${esc(person.name)}</button></th>
        <td>${quickCell(person, item)}</td><td data-current-student="${esc(person.id)}">${LEVEL[current(person.id, item.id)]}</td></tr>`).join('')}</tbody></table></div>
      <p id="saveStatus" class="status" role="status">${storageOK ? 'Saved locally' : 'Local save unavailable'}</p>
    </section>
    <aside class="card guided-results"><h2>Assessment Summary</h2><p>Latest ratings for this class and standard.</p>
      <div id="guideSummary" aria-live="polite">${levelSummary(stats(people, [item]))}</div>
      <button class="primary" data-view="planner">Create Instructional Groups</button>
      <button data-view="progress">Review progress</button>
    </aside>
  </div>`;
}

function refreshGuidedRating(field) {
  const { item, counts } = classroomSummary();
  const summary = document.getElementById('guideSummary');
  if (summary) summary.innerHTML = levelSummary(counts);
  const status = field.closest('tr')?.querySelector('[data-current-student]');
  if (status && item) status.textContent = LEVEL[current(field.dataset.quick, item.id)];
  return field;
}

const groupLabels = ['Unassigned', 'Reteach', 'Guided Practice', 'Extend'];

function prepareGroupDraft(mode = 'saved') {
  const { choice, people, item } = classroomSummary();
  if (!choice || !item) return null;
  const stored = mode === 'saved' ? state.groupPlans?.find(plan => plan.classKey === choice.key && plan.target === item.id) : null;
  const names = stored?.names.slice() || groupLabels.slice(1);
  const prior = new Map(stored?.placements || []);
  const placements = new Map(people.map(person => {
    const rating = current(person.id, item.id);
    const suggested = mode === 'reteach' ? ([1, 2].includes(rating) ? 1 : 0) : rating;
    return [person.id, prior.get(person.id) ?? suggested];
  }));
  return { classKey: choice.key, target: item.id, names, placements };
}

function groupPlan() {
  const { choice, people, item, items } = classroomSummary();
  const heading = guidedHeading('Instructional groups', 'Review suggested groups and adjust membership before saving your plan.');
  if (!choice || !item) return heading + emptyClass();
  if (groupDraft?.classKey !== choice.key || groupDraft.target !== item.id) groupDraft = prepareGroupDraft();
  const draft = groupDraft;
  return heading + `<section class="card">
    <div class="fieldrow">${classroomSelect('plannerClass', choice)}${guidedStandardSelect('plannerStandard', items, item)}</div>
    <div class="section-head"><div><h2>${esc(item.code)} · ${esc(item.short)}</h2><p>Each student's current rating is shown next to their group assignment.</p></div>
      <button data-guide="suggest">Reset to suggested groups</button></div>
    <div class="fieldrow group-names">${draft.names.map((name, index) =>
      `<label>Group ${index + 1} name<input maxlength="60" data-group-name="${index}" value="${esc(name)}"></label>`).join('')}</div>
    <div class="scroll"><table><thead><tr><th scope="col">Student</th><th scope="col">Mastery</th><th scope="col">Group</th></tr></thead><tbody>
    ${people.map(person => `<tr><th scope="row">${esc(person.name)}</th><td>${LEVEL[current(person.id, item.id)]}</td>
      <td><select aria-label="Group for ${esc(person.name)}" data-group-student="${esc(person.id)}">
      ${[groupLabels[0], ...draft.names].map((name, index) => `<option value="${index}" ${draft.placements.get(person.id) === index ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></td></tr>`).join('')}
    </tbody></table></div>
    <div class="group-footer"><p id="groupTotals">${groupTotals(draft)}</p><button class="primary" data-guide="save-groups">Save group plan</button></div>
  </section>`;
}

function groupTotals(draft) {
  const counts = [0, 0, 0, 0];
  for (const index of draft.placements.values()) counts[index]++;
  return [...draft.names.map((name, index) => `${esc(name)} · ${counts[index + 1]}`), `Unassigned · ${counts[0]}`].join(' &nbsp;|&nbsp; ');
}

function sanitizeGroupPlans(input, students) {
  if (!Array.isArray(input)) return [];
  const learners = new Map(students.map(student => [student.id, student]));
  const plans = [];
  for (const plan of input.slice(0, 500)) {
    if (!plan || typeof plan.classKey !== 'string' || !TARGET_MAP.has(plan.target) ||
        !Array.isArray(plan.names) || plan.names.length !== 3 || !plan.names.every(name => typeof name === 'string' && name.trim())) continue;
    const placements = new Map();
    for (const pair of Array.isArray(plan.placements) ? plan.placements : []) {
      if (!Array.isArray(pair) || ![0, 1, 2, 3].includes(pair[1])) continue;
      const person = learners.get(pair[0]);
      if (person && plan.classKey === classKey(person.grade, person.teacher)) placements.set(person.id, pair[1]);
    }
    if (placements.size) plans.push({ classKey: plan.classKey, target: plan.target,
      names: plan.names.map(name => name.trim().slice(0, 60)), placements: [...placements] });
  }
  return plans;
}

function saveGroupPlan() {
  if (!groupDraft) return;
  const { classKey: key, target: standard, names, placements } = groupDraft;
  const remaining = (state.groupPlans || []).filter(plan => plan.classKey !== key || plan.target !== standard);
  state.groupPlans = [{ classKey: key, target: standard, names: [...names], placements: [...placements] }, ...remaining].slice(0, 500);
  save();
  toast(storageOK ? 'Group plan saved locally.' : 'Group plan saved in memory. Export a backup.');
}

function evidenceTimeline(people, item) {
  if (!item) return [];
  const events = people.flatMap(person => history(person.id, item.id));
  events.sort((a, b) => a.date.localeCompare(b.date) || a.seq - b.seq);
  const currentLevels = new Map();
  const counts = [people.length, 0, 0, 0];
  const snapshots = new Map();
  for (const event of events) {
    counts[currentLevels.get(event.student) || 0]--;
    counts[event.level]++;
    currentLevels.set(event.student, event.level);
    snapshots.set(event.date, [...counts]);
  }
  return [...snapshots.entries()].slice(-12).reverse();
}

function classroomProgress() {
  const { choice, people, items, item, counts } = classroomSummary();
  const heading = guidedHeading('Review progress', 'Explore proficiency by standard and follow each student’s assessment history.');
  if (!choice || !item) return heading + emptyClass();
  const timeline = evidenceTimeline(people, item);
  return heading + `<div class="stack">
    <section class="card"><div class="fieldrow">${classroomSelect('progressClass', choice)}${guidedStandardSelect('progressStandard', items, item)}</div>
      <h2>${esc(item.code)} · ${esc(item.short)}</h2>${levelSummary(counts, true)}
      <button data-view="standards">Open complete standard view</button></section>
    <div class="assessment-layout"><section class="card"><h2>Class progress over time</h2><p>Current rating as of each evidence date. Up to 12 dates.</p>
      <div class="scroll"><table><thead><tr><th scope="col">Evidence date</th><th scope="col">Proficient</th><th scope="col">Assessed</th></tr></thead><tbody>
      ${timeline.map(([date, row]) => `<tr><th scope="row">${date}</th><td>${pct(row[3], assessed(row))}</td><td>${assessed(row)} / ${people.length}</td></tr>`).join('') || '<tr><td colspan="3">No evidence recorded for this standard.</td></tr>'}</tbody></table></div>
      </section><section class="card"><h2>Student progress</h2><p>Open a profile to see longitudinal evidence.</p>
      <ul class="student-progress-list">${people.map(person => `<li><button class="link" data-profile="${esc(person.id)}">${esc(person.name)}</button><span class="level-tag s${current(person.id, item.id)}">${LEVEL[current(person.id, item.id)]}</span></li>`).join('')}</ul></section></div>
  </div>`;
}

function classroomRosterHeading() {
  return guidedHeading('My Classes', 'Manage fictional rosters and open individual student profiles.',
    '<button class="primary" data-guide="start">Assess a class</button>') +
    `<div class="fieldrow roster-grade"><label>Grade<select id="gradeScope">${options(GRADES, grade, gradeText)}</select></label></div>`;
}

function classroomReports() {
  return head('Reports', 'Review coverage, classwide results, and assessment exports.') +
    `<section class="card reports-actions"><div class="fieldrow">${classFilter()}
      <button class="primary" data-act="csv">Export mastery CSV</button>
      <button data-act="backup">Download JSON backup</button>
      <button data-act="print">Print report</button>
      <button data-view="data">Data & backups</button></div></section>` + focusReport();
}

const tourContent = [
  ['Choose a class', 'Try Demo Class A or B. Both have fictional learners and sample evidence ready to explore.'],
  ['Rate a standard', 'Choose a subject and standard, then select a rating field. Type 1, 2, or 3. Your browser saves each rating as you go.'],
  ['Plan what’s next', 'Review the live mastery counts, then create and edit an instructional group. You can explore the advanced matrix, reports, and backups any time.'],
];

function showTour(step = 0) {
  tourStep = Math.min(Math.max(step, 0), tourContent.length - 1);
  const [heading, detail] = tourContent[tourStep];
  modal(`<div class="section-head"><div><div class="eyebrow">Guided tour · ${tourStep + 1} of ${tourContent.length}</div>
    <h2>${heading}</h2></div><button data-act="close">Close</button></div>
    <p>${detail}</p><div class="actions spaced">
    ${tourStep ? '<button data-guide="tour-back">Back</button>' : ''}
    ${tourStep < tourContent.length - 1 ? '<button class="primary" data-guide="tour-next">Next</button>' : '<button class="primary" data-guide="tour-done">Start assessing</button>'}</div>`, 'Guided tour');
  document.querySelector('.dialog h2')?.setAttribute('tabindex', '-1');
  document.querySelector('.dialog h2')?.focus();
}

function openAssessmentStep(step) {
  const { choice, item } = classroomSummary();
  assessmentStep = !choice ? 1 : step === 3 && !item ? 2 : step;
  if (choice) setClassroom(choice, subject, item?.id);
  rememberClassroom();
  navigate('guided');
}

function handleGuidedClick(event) {
  const action = event.target.closest('[data-guide]');
  if (!action || action.disabled) return;
  const control = action.dataset.guide;
  if (control === 'start' || control === 'tour-done') {
    if (control === 'tour-done') closeModal();
    openAssessmentStep(1);
  } else if (control === 'resume') {
    restoreClassroom();
    openAssessmentStep(3);
  } else if (control === 'choose-standard') {
    openAssessmentStep(2);
  } else if (control.startsWith('step-')) {
    openAssessmentStep(Number(control.at(-1)));
  } else if (control === 'tour') {
    showTour();
  } else if (control === 'tour-next' || control === 'tour-back') {
    showTour(tourStep + (control === 'tour-next' ? 1 : -1));
  } else if (control === 'chart') {
    setClassroom(selectedClass(), subject, action.dataset.standard);
    rememberClassroom();
    render();
    [...document.querySelectorAll('.chart-column')].find(button => button.dataset.standard === target)?.focus({ preventScroll: true });
  } else if (control === 'reteach') {
    groupDraft = prepareGroupDraft('reteach');
    navigate('planner');
  } else if (control === 'suggest') {
    groupDraft = prepareGroupDraft('suggest');
    render();
    document.querySelector('[data-guide="suggest"]')?.focus();
  } else if (control === 'save-groups') {
    saveGroupPlan();
  }
}

const classSelectors = new Set(['homeClass', 'guidedClass', 'progressClass', 'plannerClass']);
const standardSelectors = new Set(['homeStandard', 'guidedStandard', 'progressStandard', 'plannerStandard']);
function handleGuidedChange(event) {
  const control = event.target;
  if (classSelectors.has(control.id)) {
    setClassroom(classChoices().find(choice => choice.key === control.value));
  } else if (standardSelectors.has(control.id)) {
    setClassroom(selectedClass(), subject, control.value);
  } else if (control.id === 'guidedSubject') {
    setClassroom(selectedClass(), control.value);
  } else if (control.dataset.groupName !== undefined && groupDraft) {
    control.value = groupDraft.names[Number(control.dataset.groupName)];
    return;
  } else if (control.dataset.groupStudent !== undefined && groupDraft) {
    groupDraft.placements.set(control.dataset.groupStudent, Number(control.value));
    document.getElementById('groupTotals').innerHTML = groupTotals(groupDraft);
    return;
  } else {
    return;
  }
  rememberClassroom();
  render();
  document.getElementById(control.id)?.focus({ preventScroll: true });
}

function handleGroupNameInput(event) {
  const field = event.target;
  if (!groupDraft || field.dataset.groupName === undefined) return;
  const index = Number(field.dataset.groupName);
  const name = field.value.trim().slice(0, 60) || groupLabels[index + 1];
  groupDraft.names[index] = name;
  document.querySelectorAll(`[data-group-student] option[value="${index + 1}"]`)
    .forEach(option => { option.textContent = name; });
  document.getElementById('groupTotals').innerHTML = groupTotals(groupDraft);
}

function startClassroomWorkspace() {
  loadWorkspace();
  rebuild();
  if (!loadWarning) save();
  restoreClassroom();
  scopeTargets();
  document.addEventListener('click', handleGuidedClick);
  document.addEventListener('change', handleGuidedChange);
  document.addEventListener('input', handleGroupNameInput);
  render();
}

startClassroomWorkspace();
