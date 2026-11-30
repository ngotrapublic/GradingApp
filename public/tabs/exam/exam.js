// Tab "Exam": the final exam. Students write their results on the exam paper; the examiner marks here with the rubric
// (keys "exam"): group items once per exam group, contribution / personal skills / penalty per student.
// Exam groups are drawn at random on the exam day (absent students left out), with balanced group sizes within the class.
const exRec = sid => rec(sid, 'exam');
const exMan = sid => exRec(sid).manual || {};
const exTeam = g => teamRec(g, 'exam');

function exGroups(){
  const by = {};
  sorted().forEach(s => { const g = exMan(s.sid).group; if(g && !exMan(s.sid).absent) (by[g] = by[g] || []).push(s); });
  return by;
}
// SE009.2 has six exam benches, including when all 19 students attend.
const exGroupLimit = (cls = C()) => cls.course === 'SE009' && /^SE009\.2(?:\s|$)/.test(cls.name) ? 6 : Infinity;

function exDraw(present, size, limit = Infinity){
  const a = [...present], r = new Uint32Array(a.length); crypto.getRandomValues(r);
  for(let i = a.length - 1; i > 0; i--){ const j = r[i] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  const n = Math.min(Math.ceil(a.length / size), limit), out = {};
  a.forEach((s, i) => { out[s.sid] = i % n + 1; });
  return out;
}
const exBtns = (vals, cur, attrs) => vals.map(v => `<button class="${cur !== undefined && +cur === v ? 'on' : ''}" ${attrs} data-val="${v}">${v}</button>`).join('');
const range = n => [...Array(n + 1).keys()];

function exScoreRow(label, values, current, attrs, max){
  return `<div class="exam-score-row">
    <div class="exam-score-label">${esc(label)}${max === undefined ? '' : ` <small class="muted">/${max}</small>`}</div>
    <div class="btns exam-score-options" role="group" aria-label="${esc(label)}">${exBtns(values, current, attrs)}</div>
  </div>`;
}

function renderExam(m){
  const E = K().exam;
  if(!E){ m.innerHTML = `<p class="muted">${T('This course has no exam rubric.','Môn này chưa có rubric thi.')}</p>`; return; }
  const st = sorted(), groups = exGroups(), gids = Object.keys(groups).map(Number).sort((a,b)=>a-b);
  const absent = st.filter(s => exMan(s.sid).absent), noGroup = st.filter(s => !exMan(s.sid).absent && !exMan(s.sid).group);
  const graded = st.filter(s => examParts(s).graded || examParts(s).absent).length;
  const gsum = g => E.group.filter(x=>x[3]).reduce((a,x)=>a+(+exTeam(g)[x[0]]||0),0);
  let h = `<div class="stats"><div><b>${st.length}</b>${T('students','SV')}</div><div><b>${absent.length}</b>${T('absent','vắng')}</div><div><b>${gids.length}</b>${T('groups','nhóm thi')}</div><div><b>${graded}</b>${T('graded','đã chấm xong')}</div></div>
    <p class="muted">${T('Students write their results on the exam paper. Mark here with the rubric: the group part once for the whole group, then each student.','SV vẫn ghi kết quả vào giấy thi. Chấm ở đây theo rubric: phần nhóm chấm một lần cho cả nhóm, rồi từng SV.')}</p>`;
  const reference = canManage() && E.theoryReference;
  const gradingNotes = canManage() && E.gradingNotes;
  const hasAssignments = st.some(s => exMan(s.sid).group);
  if(canManage() && hasAssignments){
    h = `<div class="btns exam-actions"><button class="btn warn" id="exreset">${T('Reset groups','Đặt lại nhóm')}</button></div>` + h;
  }
  if(gids.length){
    h += `<dialog class="exam-projector" aria-labelledby="exam-projector-title">
      <div class="exam-projector-bar">
        <div><h2 id="exam-projector-title">${T('Exam groups','Nhóm thi')}</h2><p>${esc(C().name)}</p></div>
        <form method="dialog"><button class="btn">${T('Close','Đóng')}</button></form>
      </div>
      <div class="exam-projector-grid">
        ${gids.map(g => `<section class="exam-projector-group">
          <h3>${T('Group','Nhóm')} ${g}</h3>
          <ul>${groups[g].map(s => `<li>${esc(s.name)}</li>`).join('')}</ul>
        </section>`).join('')}
      </div>
    </dialog>`;
  }
  // before the exam: absent students, draw the groups
  const groupLimit = exGroupLimit();
  const nextGroup = Number.isFinite(groupLimit)
    ? range(groupLimit).slice(1).find(g => !gids.includes(g))
    : (gids.at(-1) || 0) + 1;
  const newGroupOption = nextGroup ? `<option value="${nextGroup}">${T('New group','Nhóm mới')}</option>` : '';
  if(canManage()){
    h += `<details class="card" ${hasAssignments ? '' : 'open'} style="padding:10px 12px"><summary><b>${T('1. Absent students and exam groups','1. SV vắng và bốc nhóm thi')}</b></summary>
      <p class="muted">${T('Mark absent students before drawing groups.','Đánh dấu sinh viên vắng trước khi bốc nhóm.')}
        ${Number.isFinite(groupLimit)
          ? T(`Up to ${groupLimit} groups. With 19 students, one group has four members.`, `Tối đa ${groupLimit} nhóm. Nếu đủ 19 bạn, một nhóm sẽ có 4 người.`)
          : T(`Groups are randomly drawn with up to ${E.groupSize} students per group.`, `Bốc nhóm ngẫu nhiên, tối đa ${E.groupSize} sinh viên mỗi nhóm.`)}</p>
      <div class="btns">${st.map(s => `<button class="${exMan(s.sid).absent ? 'warn on' : ''}" data-absent="${esc(s.sid)}">${esc(s.name)}${exMan(s.sid).absent ? ' – '+T('absent','vắng') : ''}</button>`).join('')}</div>
      ${!hasAssignments ? `<div class="btns"><button class="on" id="exdraw" ${absent.length === st.length ? 'disabled' : ''}>${T('Draw the exam groups','Bốc nhóm thi')}</button></div>` : ''}
      ${noGroup.length && gids.length ? `<p class="zero">${T('Present but without a group','Có mặt nhưng chưa có nhóm')}: ${noGroup.map(s=>esc(s.name)).join(', ')} – ${T('choose a group for them below.','chọn nhóm cho các bạn này ở dưới.')}</p>
        <div class="btns">${noGroup.map(s=>`<label class="lbl">${esc(s.name)} <select data-move="${esc(s.sid)}"><option value="">–</option>${gids.map(g=>`<option value="${g}">${T('Group','Nhóm')} ${g}</option>`).join('')}${newGroupOption}</select></label>`).join('')}</div>` : ''}
    </details>`;
  }
  if(!gids.length){ h += `<p class="muted">${T('No exam groups yet.','Chưa có nhóm thi.')}</p>`; m.innerHTML = h; bindExam(m); return; }
  h += `<div class="exam-groups-heading">
    <h2>${T('2. Mark each group','2. Chấm từng nhóm')}</h2>
    <button type="button" class="btn pri" id="exshow" aria-haspopup="dialog">${T('Show groups on TV','Chiếu danh sách nhóm')}</button>
  </div>`;
  gids.forEach(g => {
    const mem = groups[g], open = S.exOpen === g, done = E.group.filter(x=>x[3] && exTeam(g)[x[0]] !== undefined).length, n = E.group.filter(x=>x[3]).length;
    h += `<div class="card"><div class="team exam-group-summary" data-exg="${g}" style="cursor:pointer"><span class="sp">${T('Group','Nhóm')} ${g}</span>
      <span class="lbl exam-group-names">${mem.map(s=>esc(s.name)).join(', ')}</span><span class="sc">${gsum(g)}/35</span>
      <span class="chip ${done===n?'tick':'open'}">${done}/${n}</span></div>`;
    if(open){
      h += `<div class="panel">`;
      E.group.forEach(x => {
        if(!x[3]){ h += `<div class="lbl" style="margin-top:8px"><b>${esc(T(x[1],x[2]))}</b></div>`; return; }
        h += exScoreRow(T(x[1],x[2]), range(x[3]), exTeam(g)[x[0]], `data-exitem="${x[0]}" data-g="${g}"`, x[3]);
        const note = gradingNotes?.[x[0]];
        if(note) h += `<aside class="exam-theory-reference exam-grading-note">${esc(T(...note))}</aside>`;
        if(reference && x[0] === reference.criterion){
          const format = new Intl.NumberFormat(T('en-US','vi-VN'), {minimumFractionDigits:3, maximumFractionDigits:3});
          h += `<aside class="exam-theory-reference">
            <strong>${T('Task 3 theoretical values (Figure 1)','Task 3 · Giá trị lý thuyết (Figure 1)')}</strong>
            <ul>${reference.values.map(([label, value, unit]) => `<li>${esc(label)} = ${format.format(value)} ${esc(unit)}</li>`).join('')}</ul>
            <small>${T('For Task 2, compare with the team’s measured supply voltage and actual resistor values.',
                       'Khi chấm Task 2, đối chiếu theo điện áp nguồn đo được và trị số điện trở thực tế của nhóm.')}</small>
          </aside>`;
        }
      });
      h += `<p><b>${T('Group work','Phần nhóm')}: ${gsum(g)} / 35</b></p>`;
      mem.forEach(s => {
        const man = exMan(s.sid), p = examParts(s);
        h += `<div class="card" style="padding:8px 10px;margin:8px 0"><div class="exam-student-heading"><div><b>${esc(s.name)}</b> <small class="muted">${esc(s.sid)}</small></div>
          <span class="sc">${p.fail ? `<span class="zero">${T('FAIL','RỚT')} 0</span>` : p.total} / ${E.total}</span></div>`;
        E.individual.forEach(x => {
          h += exScoreRow(T(x[1],x[2]), range(x[3]), man[x[0]], `data-exind="${x[0]}" data-sid="${esc(s.sid)}"`);
        });
        const P = E.penalty;
        h += exScoreRow(T(P[1],P[2]), [0,1,2,3,5,10], man.penalty, `data-exind="penalty" data-sid="${esc(s.sid)}"`);
        h += `<div class="btns exam-student-fields"><input data-exnote="${esc(s.sid)}" value="${esc(man.note||'')}" placeholder="${T('Note (e.g. late, what you asked)','Ghi chú (vd đi trễ, câu đã hỏi)')}" style="flex:1">
          ${canManage() ? `<select data-move="${esc(s.sid)}">${gids.map(x=>`<option value="${x}" ${x===g?'selected':''}>${T('Group','Nhóm')} ${x}</option>`).join('')}${newGroupOption}</select>` : ''}</div></div>`;
      });
      h += `</div>`;
    }
    h += `</div>`;
  });
  // all marks
  h += `<h2>${T('3. Exam marks','3. Bảng điểm thi')} ${esc(C().name)}</h2><div class="card scroll"><table><tr><th>${T('Name','Họ tên')}</th><th>${T('Group','Nhóm')}</th><th>${T('Group','Nhóm')}<br><small>/35</small></th><th>${T('Indiv.','Cá nhân')}<br><small>/15</small></th><th>${T('Minus','Trừ')}</th><th>${T('Total','Tổng')}<br><small>/${E.total}</small></th></tr>
    ${[...st].sort((a,b) => (examParts(a).group||99) - (examParts(b).group||99) || a.name.localeCompare(b.name,'vi')).map(s => { const p = examParts(s); return `<tr><td>${esc(s.name)}<br><small class="muted">${esc(s.sid)}</small></td><td>${p.absent ? T('absent','vắng') : (p.group || '–')}</td><td class="num">${p.grp}</td><td class="num">${p.ind}</td><td class="num">${p.pen ? '−'+p.pen : ''}</td><td class="num ${p.fail ? 'zero' : ''}"><b>${p.total}</b>${p.fail && !p.absent ? ' '+T('FAIL','RỚT') : ''}${!p.graded && !p.absent ? ` <small class="muted">${T('(not finished)','(chưa xong)')}</small>` : ''}</td></tr>`; }).join('')}
    </table></div><p class="muted">${T('Send the exam marks to Canvas in the Canvas tab (column "Final exam").','Gửi điểm thi lên Canvas ở tab Gửi Canvas (cột "Final exam").')}</p>`;
  m.innerHTML = h; bindExam(m);
}

function bindExam(m){
  const save = async (sid, patch) => { S.data = await api('/api/record', {cls:S.cls, lab:'exam', sid, manual:{...exMan(sid), ...patch}}); };
  m.querySelectorAll('[data-absent]').forEach(b => b.onclick = async () => { const sid = b.dataset.absent, on = !exMan(sid).absent;
    await save(sid, {absent: on}); toast(on ? T('Marked absent','Đã đánh dấu vắng') : T('Present','Có mặt')); renderExam(m); });
  const show = m.querySelector('#exshow');
  if(show) show.onclick = () => m.querySelector('.exam-projector').showModal();
  const reset = m.querySelector('#exreset');
  if(reset) reset.onclick = async () => {
    if(!confirm(T('Reset this class’s exam groups? Group marks will be deleted. Attendance and individual marks will be kept.',
                  'Đặt lại nhóm thi của lớp này? Điểm nhóm sẽ bị xóa. Điểm danh và điểm cá nhân vẫn được giữ.'))) return;
    reset.disabled = true;
    try {
      const groups = Object.fromEntries(sorted().filter(s => exMan(s.sid).group).map(s => [s.sid, null]));
      S.data = await api('/api/exam_groups', {cls:S.cls, groups, clear:true});
      S.exOpen = null;
      renderExam(m);
      m.querySelector('#exdraw')?.focus();
      toast(T('Groups reset. You can draw again.','Đã đặt lại nhóm. Thầy có thể bốc nhóm lại.'));
    } finally {
      reset.disabled = false;
    }
  };
  const draw = m.querySelector('#exdraw');
  if(draw) draw.onclick = async () => {
    draw.disabled = true;
    try {
      const students = sorted();
      const present = students.filter(s => !exMan(s.sid).absent);
      const groups = exDraw(present, K().exam.groupSize, exGroupLimit());
      students.filter(s => exMan(s.sid).absent).forEach(s => groups[s.sid] = null);
      S.data = await api('/api/exam_groups', {cls:S.cls, groups});
      S.exOpen = null;
      renderExam(m);
      m.querySelector('#exshow')?.focus();
    } finally {
      draw.disabled = false;
    }
  };
  m.querySelectorAll('[data-exg]').forEach(e => e.onclick = () => { const g = +e.dataset.exg; S.exOpen = S.exOpen === g ? null : g; renderExam(m); });
  m.querySelectorAll('[data-exitem]').forEach(b => b.onclick = async () => { const g = b.dataset.g, f = b.dataset.exitem, cur = exTeam(g)[f], off = cur !== undefined && +cur === +b.dataset.val;
    S.data = await api('/api/team', {cls:S.cls, lab:'exam', team:g, field:f, value: off ? null : +b.dataset.val}); renderExam(m); });
  m.querySelectorAll('[data-exind]').forEach(b => b.onclick = async () => { const sid = b.dataset.sid, f = b.dataset.exind, man = exMan(sid), off = man[f] !== undefined && +man[f] === +b.dataset.val;
    const patch = {...man}; if(off) delete patch[f]; else patch[f] = +b.dataset.val;
    S.data = await api('/api/record', {cls:S.cls, lab:'exam', sid, manual:patch});
    if(f === 'contrib' && !off && +b.dataset.val === 0) toast(T('Contribution 0: this student fails the exam','Đóng góp 0: SV này rớt bài thi'));
    renderExam(m); });
  m.querySelectorAll('[data-exnote]').forEach(i => i.onchange = async () => { await save(i.dataset.exnote, {note: i.value.trim().slice(0, 200)}); toast(T('Note saved','Đã lưu ghi chú')); });
  m.querySelectorAll('[data-move]').forEach(sel => sel.onchange = async () => { if(!sel.value) return;
    S.data = await api('/api/exam_groups', {cls:S.cls, groups:{[sel.dataset.move]: +sel.value}}); S.exOpen = +sel.value;
    toast(T('Moved','Đã chuyển nhóm')); renderExam(m); });
}
