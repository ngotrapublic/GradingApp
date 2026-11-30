"""Variant numbers, the scoring rule (same as the web page) and the Excel export."""
import io, math, re

from .courses import keys


def variant(vset, st):
    """Variant of a student: set*100 + 3*(team-1) + member for members 1-3; set*100 + 18 + team for member 4."""
    if not vset or not st.get('team') or not st.get('member'):
        return None
    t, m = int(st['team']), int(st['member'])
    return int(vset) * 100 + (3 * (t - 1) + m if m <= 3 else 18 + t)


def rule_of(K, q):
    """Tolerance of one question: its own {full, half} (5th item of the question) or the course rule."""
    return q[4] if len(q) > 4 and isinstance(q[4], dict) else K['rule']


def qvalue(q, values, i):
    """The number a question is marked on. Usually the submitted value; a question with {'calc': 'rc_fc', 'from': j} is
    marked on fc = 1 / (2 pi R C) in kHz, from R (ohm, question j) and C (nF, this question): Lab 2 Task 1 (design)."""
    x = float(values[i])
    r = q[4] if len(q) > 4 and isinstance(q[4], dict) else {}
    if r.get('calc') == 'rc_fc':
        R = float(values[r['from']])
        return 1 / (2 * math.pi * R * x * 1e-9) / 1e3
    return x


def score(C, lab, st, K=None):
    """Marks of one student for one lab. C = one class as returned by db.load(). K = keys pack (with overrides)."""
    K = K or keys(C['course']); lab = str(lab); L = K['labs'][lab]; v = variant(C['vset'], st)
    rec = C['labs'].get(lab, {}).get(st['sid'], {})
    if rec.get('override') is not None:          # lecturer's manual score wins
        return float(rec['override'])
    total = 0.0
    if v and str(v) in L['variants'] and rec.get('tick'):
        ans = L['variants'][str(v)]['keys']
        for i, q in enumerate(L['questions']):
            if not q[3]:                         # input only (no marks), e.g. R of Lab 2 Task 1
                continue
            try:
                x = qvalue(q, rec.get('values') or [None] * len(ans), i)
            except (TypeError, ValueError, IndexError, ZeroDivisionError):
                continue
            err = abs(x / ans[i] - 1)
            rule = rule_of(K, q)
            total += q[3] if err <= rule['full'] else (q[3] / 2 if err <= rule['half'] else 0)
    for m in L['manual']:
        if m[3] == 'student':
            total += float((rec.get('manual') or {}).get(m[0], 0) or 0)
        elif st.get('team') and rec.get('tick'):     # a team mark counts only for a member the lecturer ticked (was there)
            total += float(C.get('team', {}).get(lab, {}).get(str(st['team']), {}).get(m[0], 0) or 0)
    return total


def exam_score(C, st, exam):
    """Match the Exam tab's score, including deductions and absence."""
    manual = C['labs'].get('exam', {}).get(st['sid'], {}).get('manual') or {}
    if manual.get('absent') or manual.get('contrib') == 0:
        return 0
    group = C.get('team', {}).get('exam', {}).get(str(manual.get('group')), {})
    group_score = sum(float(group.get(item[0]) or 0) for item in exam['group'] if item[3])
    individual_score = sum(float(manual.get(item[0]) or 0) for item in exam['individual'])
    penalty = min(float(manual.get('penalty') or 0), exam['penalty'][3])
    return max(0, group_score + individual_score - penalty)


def export_xlsx(classes, keypacks=None):
    """One sheet per class. keypacks = {course: keys_live(...)} when overrides exist."""
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    from openpyxl.utils import get_column_letter
    wb = Workbook(); wb.remove(wb.active)
    sheet_names = set()
    for C in classes:
        K = (keypacks or {}).get(C['course']) or keys(C['course'])
        labs = list(K['labs'])
        full = sum(K['labs'][l]['total'] for l in labs)
        exam = K.get('exam')
        name = f"{C['name']} {C['term']}".replace('[', '(').replace(']', ')')
        name = re.sub(r'[\\/*?:\x00-\x1f]', '-', name).strip().strip("'") or 'Class'
        title = name[:31].rstrip("'")
        counter = 2
        while title.casefold() in sheet_names:
            suffix = f' ({counter})'
            title = name[:31 - len(suffix)] + suffix
            counter += 1
        sheet_names.add(title.casefold())
        ws = wb.create_sheet(title)
        columns = [('MSSV', 14), ('Họ tên', 28)]
        columns.extend((f'Lab {l} (/{K["labs"][l]["total"]})', 12) for l in labs)
        if labs:
            columns.append((f'Assignment (/{full:g})', 18))
        if exam:
            columns.append((f'Thi (/{exam["total"]:g})', 12))
            if labs:
                columns.append((f'Tổng điểm (/{full + exam["total"]:g})', 18))
        ws.append([header for header, _ in columns])
        for c in ws[1]:
            c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='549E39'); c.alignment = Alignment(horizontal='center', wrap_text=True)
        for st in sorted(C['students'], key=lambda student: student['name'].casefold()):
            lab_scores = [score(C, l, st, K) for l in labs]
            assignment = sum(lab_scores)
            row = [st['sid'], st['name'], *lab_scores]
            if labs:
                row.append(assignment)
            if exam:
                final_exam = exam_score(C, st, exam)
                row.append(final_exam)
                if labs:
                    row.append(round(assignment + final_exam, 2))
            ws.append(row)
        for index, (_, width) in enumerate(columns, 1):
            ws.column_dimensions[get_column_letter(index)].width = width
        ws.freeze_panes = 'C2'
    bio = io.BytesIO(); wb.save(bio); return bio.getvalue()
