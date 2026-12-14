const STORAGE_KEYS = {
  students: 'edutrack_students',
  units: 'edutrack_units',
  courses: 'edutrack_courses',
  attendance: 'edutrack_attendance',
  marks: 'edutrack_marks',
  session: 'edutrack_session',
  events: 'edutrack_events',
  darkMode: 'edutrack_dark'
};

let currentRole = null; // 'admin' or 'student'
let currentStudentUser = null;

let students = JSON.parse(localStorage.getItem(STORAGE_KEYS.students)) || [
  { rollNo: 'CS201', name: 'Ananya Sen', email: 'ananya@college.edu', course: 'B.Tech CSE', year: '2nd Year' },
  { rollNo: 'CS202', name: 'Rohan Das', email: 'rohan@college.edu', course: 'B.Tech CSE', year: '2nd Year' }
];

let units = JSON.parse(localStorage.getItem(STORAGE_KEYS.units)) || [
  { code: 'CS301', name: 'Database Systems', course: 'B.Tech CSE' },
  { code: 'CS302', name: 'Operating Systems', course: 'B.Tech CSE' }
];

let courses = JSON.parse(localStorage.getItem(STORAGE_KEYS.courses)) || [
  { code: 'BTECH-CS', title: 'B.Tech Computer Science', duration: '4 Years' },
  { code: 'BCA', title: 'Bachelor of Computer Applications', duration: '3 Years' }
];

let attendance = JSON.parse(localStorage.getItem(STORAGE_KEYS.attendance)) || {};

let marks = JSON.parse(localStorage.getItem(STORAGE_KEYS.marks)) || [
  { rollNo: 'CS201', unit: 'Database Systems', score: 88 }
];

let sessionInfo = JSON.parse(localStorage.getItem(STORAGE_KEYS.session)) || {
  session: '2026-2027',
  semester: 'Odd Semester (Fall)'
};

let events = JSON.parse(localStorage.getItem(STORAGE_KEYS.events)) || {
  '2026-12-25': [{ type: 'Holiday', title: 'Winter Break' }]
};

let editingStudentRoll = null;
let calendarDate = new Date();
let selectedDateKey = formatDateKey(new Date());

function isAdmin() {
  return currentRole === 'admin';
}

function formatDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function saveAll() {
  if (!isAdmin()) return;
  localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
  localStorage.setItem(STORAGE_KEYS.units, JSON.stringify(units));
  localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
  localStorage.setItem(STORAGE_KEYS.attendance, JSON.stringify(attendance));
  localStorage.setItem(STORAGE_KEYS.marks, JSON.stringify(marks));
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(sessionInfo));
  localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
}

function applyRoleUI() {
  const isStudent = currentRole === 'student';
  document.body.classList.toggle('student-view', isStudent);

  const avatar = document.getElementById('userAvatar');
  const roleLabel = document.getElementById('userRoleLabel');
  const accessBadge = document.getElementById('accessBadge');
  const roleBanner = document.getElementById('roleBanner');
  const sessionSelect = document.getElementById('activeSession');
  const semSelect = document.getElementById('activeSemester');

  if (isStudent) {
    avatar.textContent = 'ST';
    roleLabel.textContent = currentStudentUser ? currentStudentUser.name : 'Student Portal';
    accessBadge.textContent = 'View-Only (Student)';
    roleBanner.textContent = 'View-only access to schedules, courses, attendance, and results';
    sessionSelect.disabled = true;
    semSelect.disabled = true;
  } else {
    avatar.textContent = 'AD';
    roleLabel.textContent = 'Admin Portal';
    accessBadge.textContent = 'Full Access (Admin)';
    roleBanner.textContent = 'Manage student enrollments, courses, and academic records';
    sessionSelect.disabled = false;
    semSelect.disabled = false;
  }
}

// Login & Logout
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value.trim();
  const errorEl = document.getElementById('loginError');

  const matchedStudent = students.find(
    s => s.email.toLowerCase() === email && s.rollNo.toLowerCase() === password.toLowerCase()
  );

  if (email === 'admin@edutrack.com' && password === 'admin123') {
    currentRole = 'admin';
    currentStudentUser = null;
  } else if (
    (email === 'student@edutrack.com' && password === 'student123') ||
    matchedStudent
  ) {
    currentRole = 'student';
    currentStudentUser = matchedStudent || { name: 'Student User', rollNo: 'STUDENT' };
  } else {
    errorEl.classList.remove('hidden');
    return;
  }

  errorEl.classList.add('hidden');
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('dashboardScreen').classList.remove('hidden');
  applyRoleUI();
  renderAll();
  showToast(isAdmin() ? 'Signed in as Admin!' : 'Signed in as Student (View-Only)');
}

function logout() {
  currentRole = null;
  currentStudentUser = null;
  resetStudentForm();
  document.getElementById('dashboardScreen').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
}

// Dark Mode
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem(STORAGE_KEYS.darkMode, isDark);
  document.getElementById('themeToggle').textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// Tab Switching
function switchTab(tabName, buttonElement) {
  const allTabs = [
    'dashboardTab',
    'studentsTab',
    'unitsTab',
    'coursesTab',
    'attendanceTab',
    'marksTab',
    'academicYearTab'
  ];

  allTabs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const activeTab = document.getElementById(tabName + 'Tab');
  if (activeTab) activeTab.classList.remove('hidden');

  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  if (buttonElement) buttonElement.classList.add('active');

  const titles = {
    dashboard: 'Dashboard Overview',
    students: 'Students Directory',
    units: 'Units & Subjects',
    courses: 'Courses Management',
    attendance: 'Daily Attendance',
    marks: 'Marks & Exam Grades',
    academicYear: 'Academic Year Settings'
  };
  document.getElementById('pageTitle').textContent = titles[tabName] || 'EduTrack';
}

// Stats
function updateStats() {
  document.getElementById('statTotalStudents').textContent = students.length;
  document.getElementById('statTotalUnits').textContent = units.length;
  document.getElementById('statTotalCourses').textContent = courses.length;

  const avgMarksEl = document.getElementById('statAvgMarks');
  if (marks.length === 0) {
    avgMarksEl.textContent = '0%';
  } else {
    const avg = marks.reduce((sum, m) => sum + Number(m.score), 0) / marks.length;
    avgMarksEl.textContent = `${Math.round(avg)}%`;
  }
}

// Students CRUD
document.getElementById('studentForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdmin()) return;

  const student = {
    rollNo: document.getElementById('rollNo').value.trim(),
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    course: document.getElementById('course').value.trim(),
    year: document.getElementById('year').value
  };

  if (editingStudentRoll) {
    const idx = students.findIndex(s => s.rollNo === editingStudentRoll);
    if (idx !== -1) students[idx] = student;
    editingStudentRoll = null;
    showToast('Student updated!');
  } else {
    if (students.some(s => s.rollNo.toLowerCase() === student.rollNo.toLowerCase())) {
      showToast('Roll number already exists!');
      return;
    }
    students.push(student);
    showToast('Student added!');
  }

  saveAll();
  resetStudentForm();
  renderAll();
});

function editStudent(rollNo) {
  if (!isAdmin()) return;
  const s = students.find(st => st.rollNo === rollNo);
  if (!s) return;
  editingStudentRoll = rollNo;
  document.getElementById('rollNo').value = s.rollNo;
  document.getElementById('name').value = s.name;
  document.getElementById('email').value = s.email;
  document.getElementById('course').value = s.course;
  document.getElementById('year').value = s.year;
  document.getElementById('formTitle').textContent = '✏️ Edit Student';
  document.getElementById('submitBtn').textContent = 'Update Student';
  document.getElementById('cancelBtn').classList.remove('hidden');
}

function deleteStudent(rollNo) {
  if (!isAdmin()) return;
  students = students.filter(s => s.rollNo !== rollNo);
  saveAll();
  renderAll();
  showToast('Student removed');
}

function resetStudentForm() {
  editingStudentRoll = null;
  document.getElementById('studentForm').reset();
  document.getElementById('formTitle').textContent = '➕ Add New Student';
  document.getElementById('submitBtn').textContent = 'Save Student';
  document.getElementById('cancelBtn').classList.add('hidden');
}

function renderStudentsTable() {
  const tbody = document.getElementById('studentTableBody');
  const query = (document.getElementById('searchInput').value || '').toLowerCase();

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(query) ||
    s.rollNo.toLowerCase().includes(query) ||
    s.course.toLowerCase().includes(query)
  );

  document.getElementById('studentCount').textContent = filtered.length;

  tbody.innerHTML = filtered.map(s => `
    <tr>
      <td><strong>${s.name}</strong><br><small style="color:var(--muted)">${s.email}</small></td>
      <td>${s.rollNo}</td>
      <td>${s.course}</td>
      <td>${s.year}</td>
      <td class="text-right admin-only">
        <button type="button" class="btn btn-ghost" onclick="editStudent('${s.rollNo}')">Edit</button>
        <button type="button" class="btn btn-danger" onclick="deleteStudent('${s.rollNo}')">Delete</button>
      </td>
    </tr>
  `).join('') || `<tr><td colspan="5" style="text-align:center;color:var(--muted)">No students found</td></tr>`;
}

// Units CRUD
document.getElementById('unitForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdmin()) return;
  units.push({
    code: document.getElementById('unitCode').value.trim(),
    name: document.getElementById('unitName').value.trim(),
    course: document.getElementById('unitCourse').value.trim()
  });
  saveAll();
  this.reset();
  renderAll();
  showToast('Unit saved!');
});

function deleteUnit(index) {
  if (!isAdmin()) return;
  units.splice(index, 1);
  saveAll();
  renderAll();
  showToast('Unit deleted');
}

function renderUnitsTable() {
  const tbody = document.getElementById('unitsTableBody');
  document.getElementById('unitCount').textContent = units.length;
  tbody.innerHTML = units.map((u, i) => `
    <tr>
      <td><strong>${u.code}</strong></td>
      <td>${u.name}</td>
      <td>${u.course}</td>
      <td class="text-right admin-only">
        <button type="button" class="btn btn-danger" onclick="deleteUnit(${i})">Delete</button>
      </td>
    </tr>
  `).join('') || `<tr><td colspan="4" style="text-align:center;color:var(--muted)">No units added yet</td></tr>`;
}

// Courses CRUD
document.getElementById('courseForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdmin()) return;
  courses.push({
    code: document.getElementById('courseCode').value.trim(),
    title: document.getElementById('courseTitle').value.trim(),
    duration: document.getElementById('courseDuration').value.trim()
  });
  saveAll();
  this.reset();
  renderAll();
  showToast('Course saved!');
});

function deleteCourse(index) {
  if (!isAdmin()) return;
  courses.splice(index, 1);
  saveAll();
  renderAll();
  showToast('Course deleted');
}

function renderCoursesTable() {
  const tbody = document.getElementById('coursesTableBody');
  document.getElementById('courseCount').textContent = courses.length;
  tbody.innerHTML = courses.map((c, i) => `
    <tr>
      <td><strong>${c.code}</strong></td>
      <td>${c.title}</td>
      <td>${c.duration}</td>
      <td class="text-right admin-only">
        <button type="button" class="btn btn-danger" onclick="deleteCourse(${i})">Delete</button>
      </td>
    </tr>
  `).join('') || `<tr><td colspan="4" style="text-align:center;color:var(--muted)">No courses added yet</td></tr>`;
}

// Attendance
function renderAttendanceTable() {
  const tbody = document.getElementById('attendanceTableBody');
  const canEdit = isAdmin();
  tbody.innerHTML = students.map(s => {
    const status = attendance[s.rollNo] || 'Present';
    return `
      <tr>
        <td>${s.rollNo}</td>
        <td>${s.name}</td>
        <td>${s.course}</td>
        <td>
          <select ${canEdit ? '' : 'disabled'} onchange="attendance['${s.rollNo}'] = this.value">
            <option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option>
            <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option>
          </select>
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="4" style="text-align:center;color:var(--muted)">Add students first to mark attendance</td></tr>`;
}

function saveAttendance() {
  if (!isAdmin()) return;
  saveAll();
  showToast('Attendance saved!');
}

// Marks & Grades
function getGrade(score) {
  const n = Number(score);
  if (n >= 90) return 'A+';
  if (n >= 80) return 'A';
  if (n >= 70) return 'B';
  if (n >= 60) return 'C';
  if (n >= 50) return 'D';
  return 'F';
}

document.getElementById('marksForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdmin()) return;
  marks.push({
    rollNo: document.getElementById('markRollNo').value.trim(),
    unit: document.getElementById('markUnit').value.trim(),
    score: Number(document.getElementById('markScore').value)
  });
  saveAll();
  this.reset();
  renderAll();
  showToast('Marks recorded!');
});

function deleteMark(index) {
  if (!isAdmin()) return;
  marks.splice(index, 1);
  saveAll();
  renderAll();
  showToast('Record removed');
}

function renderMarksTable() {
  const tbody = document.getElementById('marksTableBody');
  tbody.innerHTML = marks.map((m, i) => {
    const student = students.find(s => s.rollNo.toLowerCase() === m.rollNo.toLowerCase());
    return `
      <tr>
        <td>${m.rollNo}</td>
        <td>${student ? student.name : 'Unknown Student'}</td>
        <td>${m.unit}</td>
        <td><strong>${m.score}/100</strong></td>
        <td><strong>${getGrade(m.score)}</strong></td>
        <td class="text-right admin-only">
          <button type="button" class="btn btn-danger" onclick="deleteMark(${i})">Delete</button>
        </td>
      </tr>
    `;
  }).join('') || `<tr><td colspan="6" style="text-align:center;color:var(--muted)">No marks recorded yet</td></tr>`;
}

// Academic Session
document.getElementById('sessionForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdmin()) return;
  sessionInfo = {
    session: document.getElementById('activeSession').value,
    semester: document.getElementById('activeSemester').value
  };
  saveAll();
  updateSessionLabels();
  showToast('Academic session updated!');
});

function updateSessionLabels() {
  document.getElementById('sidebarSessionLabel').textContent = `AY ${sessionInfo.session} • ${sessionInfo.semester.split(' ')[0]}`;
  document.getElementById('activeSession').value = sessionInfo.session;
  document.getElementById('activeSemester').value = sessionInfo.semester;
}

// Calendar & Events
function changeMonth(delta) {
  if (delta === 0) {
    calendarDate = new Date();
  } else {
    calendarDate.setMonth(calendarDate.getMonth() + delta);
  }
  renderCalendar();
}

function selectCalendarDate(dateKey) {
  selectedDateKey = dateKey;
  renderCalendar();
  renderSelectedDateEvents();
}

function renderSelectedDateEvents() {
  const heading = document.getElementById('selectedDateHeading');
  const list = document.getElementById('eventList');

  const [y, m, d] = selectedDateKey.split('-').map(Number);
  const formatted = new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  heading.textContent = `Events for ${formatted}`;

  const dayEvents = events[selectedDateKey] || [];
  if (dayEvents.length === 0) {
    list.innerHTML = `<li class="event-item" style="color:var(--muted)">No events scheduled for this date.</li>`;
    return;
  }

  list.innerHTML = dayEvents.map((ev, idx) => `
    <li class="event-item">
      <div>
        <span class="cal-badge ${ev.type.toLowerCase()}">${ev.type}</span>
        <strong style="margin-left:0.4rem">${ev.title}</strong>
      </div>
      <button type="button" class="btn btn-danger admin-only" onclick="deleteCalendarEvent('${selectedDateKey}', ${idx})">Delete</button>
    </li>
  `).join('');
}

document.getElementById('eventForm').addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdmin()) return;
  const type = document.getElementById('eventType').value;
  const title = document.getElementById('eventTitle').value.trim();
  if (!title) return;

  if (!events[selectedDateKey]) {
    events[selectedDateKey] = [];
  }
  events[selectedDateKey].push({ type, title });
  saveAll();
  this.reset();
  renderCalendar();
  renderSelectedDateEvents();
  showToast('Calendar event added!');
});

function deleteCalendarEvent(dateKey, index) {
  if (!isAdmin() || !events[dateKey]) return;
  events[dateKey].splice(index, 1);
  if (events[dateKey].length === 0) {
    delete events[dateKey];
  }
  saveAll();
  renderCalendar();
  renderSelectedDateEvents();
  showToast('Event removed');
}

function renderCalendar() {
  const grid = document.getElementById('calendarWidget');
  const title = document.getElementById('calendarTitle');

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const today = new Date();

  const monthName = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  title.textContent = `📅 Academic Calendar — ${monthName}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  let html = dayNames.map(d => `<div class="cal-day-name">${d}</div>`).join('');

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="cal-cell empty"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cellDate = new Date(year, month, day);
    const key = formatDateKey(cellDate);
    const isToday =
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear();
    const isSelected = key === selectedDateKey;
    const dayEvents = events[key] || [];

    const badgesHtml = dayEvents.slice(0, 2).map(ev =>
      `<span class="cal-badge ${ev.type.toLowerCase()}">${ev.title}</span>`
    ).join('');

    html += `
      <div class="cal-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" onclick="selectCalendarDate('${key}')">
        <span>${day}</span>
        <div class="cal-dots">${badgesHtml}</div>
      </div>
    `;
  }

  grid.innerHTML = html;
  renderSelectedDateEvents();
}

function renderAll() {
  updateStats();
  renderStudentsTable();
  renderUnitsTable();
  renderCoursesTable();
  renderAttendanceTable();
  renderMarksTable();
  renderCalendar();
  updateSessionLabels();
}

// Init
document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});

if (localStorage.getItem(STORAGE_KEYS.darkMode) === 'true') {
  document.body.classList.add('dark');
  document.getElementById('themeToggle').textContent = '☀️ Light Mode';
}

renderAll();