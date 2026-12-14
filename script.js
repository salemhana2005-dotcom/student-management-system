
const KEY = 'registre-universite';
let db = { students: [], subjects: ['الرياضيات', 'الإعلام الآلي'] };
let role = 'admin';

try {
  const s = localStorage.getItem(KEY);
  if (s) db = JSON.parse(s);
} catch (e) {}

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {}
};

const $ = id => document.getElementById(id);

const esc = t => String(t).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const say = t => {
  $('msg').textContent = t;
  setTimeout(() => {
    $('msg').textContent = '';
  }, 3000);
};

function setRole(r) {
  role = r;

  $('btnAdmin').classList.toggle('active', r === 'admin');
  $('btnTeacher').classList.toggle('active', r === 'teacher');

  $('adminPanel').classList.toggle('hidden', r !== 'admin');
  $('teacherPanel').classList.toggle('hidden', r !== 'teacher');

  render();
}

function average(st) {
  const v = Object.values(st.grades);

  return v.length
    ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)
    : '—';
}

function render() {
  const q = $('search').value.trim().toLowerCase();

  const rows = db.students.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.email.toLowerCase().includes(q)
  );

  $('list').innerHTML = rows.map(s => `
    <tr>
      <td>${esc(s.name)}</td>
      <td class="mail">${esc(s.email)}</td>
      <td>
        ${Object.entries(s.grades).map(([m, n]) =>
          `<span class="chip">${esc(m)}: ${n}</span>`
        ).join('') || '—'}
      </td>
      <td>${average(s)}</td>
      <td class="adminOnly">
        ${role === 'admin'
          ? `<button class="del" data-id="${s.id}">حذف</button>`
          : ''}
      </td>
    </tr>
  `).join('');

  $('empty').style.display = rows.length ? 'none' : 'block';

  $('empty').textContent = db.students.length
    ? 'لا توجد نتائج مطابقة.'
    : 'لا يوجد طلبة بعد.';

  document.querySelectorAll('.adminOnly').forEach(e => {
    e.style.display = role === 'admin' ? '' : 'none';
  });

  $('gStudent').innerHTML = db.students.map(s =>
    `<option value="${s.id}">${esc(s.name)}</option>`
  ).join('');

  $('gSubject').innerHTML = db.subjects.map(m =>
    `<option>${esc(m)}</option>`
  ).join('');
}

$('addStudent').onclick = () => {
  const name = $('stName').value.trim();
  const email = $('stEmail').value.trim();

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    return say('أدخل اسماً وبريداً إلكترونياً صحيحاً.');
  }

  if (db.students.some(s =>
    s.email.toLowerCase() === email.toLowerCase()
  )) {
    return say('هذا البريد مسجّل من قبل.');
  }

  db.students.push({
    id: Date.now(),
    name,
    email,
    grades: {}
  });

  $('stName').value = '';
  $('stEmail').value = '';

  save();
  render();
  say('تمت إضافة الطالب.');
};

$('addSubject').onclick = () => {
  const m = $('subName').value.trim();

  if (!m || db.subjects.includes(m)) {
    return say('اسم المادة فارغ أو موجود.');
  }

  db.subjects.push(m);
  $('subName').value = '';

  save();
  render();
  say('تمت إضافة المادة.');
};

$('saveMark').onclick = () => {
  const st = db.students.find(s =>
    s.id == $('gStudent').value
  );

  const mark = parseFloat($('gMark').value);

  if (!st) {
    return say('أضف طالباً أولاً.');
  }

  if (isNaN(mark) || mark < 0 || mark > 20) {
    return say('العلامة يجب أن تكون بين 0 و20.');
  }

  st.grades[$('gSubject').value] = mark;
  $('gMark').value = '';

  save();
  render();
  say('تم حفظ العلامة.');
};

$('list').onclick = e => {
  const id = e.target.dataset.id;

  if (id && confirm('حذف هذا الطالب؟')) {
    db.students = db.students.filter(s => s.id != id);

    save();
    render();
  }
};

$('search').oninput = render;

$('btnAdmin').onclick = () => setRole('admin');
$('btnTeacher').onclick = () => setRole('teacher');

setRole('admin');
