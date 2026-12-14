
let students = [
  { id: 1, rollNo: 'CS101', name: 'Aarav Sharma', email: 'aarav.s@college.edu', course: 'B.Tech CSE', year: '2nd Year', status: 'Present' },
  { id: 2, rollNo: 'IT102', name: 'Priya Das', email: 'priya.d@college.edu', course: 'B.Sc IT', year: '3rd Year', status: 'Present' },
  { id: 3, rollNo: 'EC103', name: 'Rohan Verma', email: 'rohan.v@college.edu', course: 'B.Tech ECE', year: '1st Year', status: 'Absent' }
];

let editingId = null;

// --- 1. LOGIN & AUTHENTICATION ---
function checkAuth() {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  if (isLoggedIn) {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('dashboardScreen').classList.remove('hidden');
    renderTable();
  } else {
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('dashboardScreen').classList.add('hidden');
  }
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  if (email === 'admin@edutrack.com' && password === 'admin123') {
    localStorage.setItem('isLoggedIn', 'true');
    document.getElementById('loginError').classList.add('hidden');
    checkAuth();
    showToast('Welcome back, Admin!');
  } else {
    document.getElementById('loginError').classList.remove('hidden');
  }
});

function logout() {
  localStorage.removeItem('isLoggedIn');
  checkAuth();
}

// --- 2. DARK MODE TOGGLE ---
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('darkMode', isDark);
  document.getElementById('themeToggle').innerText = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// Load saved theme preference
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark-mode');
  document.getElementById('themeToggle').innerText = '☀️ Light Mode';
}

// --- 3. DASHBOARD LOGIC ---
document.getElementById('currentDate').innerText = new Date().toLocaleDateString('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
});

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.innerText = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function switchTab(tab, btn) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  btn.classList.add('active');

  if (tab === 'students') {
    document.getElementById('studentsTab').classList.remove('hidden');
    document.getElementById('attendanceTab').classList.add('hidden');
    document.getElementById('pageTitle').innerText = 'Students Directory';
  } else {
    document.getElementById('studentsTab').classList.add('hidden');
    document.getElementById('attendanceTab').classList.remove('hidden');
    document.getElementById('pageTitle').innerText = 'Daily Attendance';
    renderAttendance();
  }
}

function updateStats() {
  document.getElementById('statTotalStudents').innerText = students.length;
  const uniqueCourses = new Set(students.map(s => s.course.trim().toLowerCase()));
  document.getElementById('statTotalCourses').innerText = uniqueCourses.size;

  const presentCount = students.filter(s => s.status === 'Present').length;
  const rate = students.length ? Math.round((presentCount / students.length) * 100) : 0;
  document.getElementById('statAttendanceRate').innerText = `${rate}%`;
}

function renderTable() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const tableBody = document.getElementById('studentTableBody');

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm) ||
    s.rollNo.toLowerCase().includes(searchTerm) ||
    s.course.toLowerCase().includes(searchTerm)
  );

  document.getElementById('studentCount').innerText = filtered.length;

  tableBody.innerHTML = filtered.map(student => `
    <tr>
      <td>
        <div class="student-cell">
          <div class="avatar">${getInitials(student.name)}</div>
          <div>
            <strong>${student.name}</strong>
            <span class="student-email">${student.email}</span>
          </div>
        </div>
      </td>
      <td><strong>${student.rollNo}</strong></td>
      <td><span class="badge">${student.course}</span></td>
      <td>${student.year}</td>
      <td class="text-right">
        <button class="action-btn edit-btn" onclick="editStudent(${student.id})">Edit</button>
        <button class="action-btn delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
      </td>
    </tr>
  `).join('');

  updateStats();
}

function renderAttendance() {
  const tbody = document.getElementById('attendanceTableBody');
  tbody.innerHTML = students.map(s => `
    <tr>
      <td><strong>${s.rollNo}</strong></td>
      <td>${s.name}</td>
      <td>${s.course}</td>
      <td>
        <select onchange="toggleStatus(${s.id}, this.value)" style="width: 130px;">
          <option value="Present" ${s.status === 'Present' ? 'selected' : ''}>✅ Present</option>
          <option value="Absent" ${s.status === 'Absent' ? 'selected' : ''}>❌ Absent</option>
        </select>
      </td>
    </tr>
  `).join('');
}

function toggleStatus(id, newStatus) {
  students = students.map(s => s.id === id ? { ...s, status: newStatus } : s);
  updateStats();
}

function saveAttendance() {
  showToast('Attendance saved for today!');
}

document.getElementById('studentForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const studentData = {
    rollNo: document.getElementById('rollNo').value,
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    course: document.getElementById('course').value,
    year: document.getElementById('year').value,
    status: 'Present'
  };

  if (editingId) {
    students = students.map(s => s.id === editingId ? { ...studentData, id: editingId, status: s.status } : s);
    showToast('Student updated successfully!');
  } else {
    students.push({ ...studentData, id: Date.now() });
    showToast('New student enrolled!');
  }

  resetForm();
  renderTable();
});

function editStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;

  editingId = id;
  document.getElementById('rollNo').value = student.rollNo;
  document.getElementById('name').value = student.name;
  document.getElementById('email').value = student.email;
  document.getElementById('course').value = student.course;
  document.getElementById('year').value = student.year;

  document.getElementById('formTitle').innerText = '✏️ Edit Student Details';
  document.getElementById('submitBtn').innerText = 'Update Student';
  document.getElementById('cancelBtn').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteStudent(id) {
  if (confirm('Remove this student record?')) {
    students = students.filter(s => s.id !== id);
    renderTable();
    showToast('Student deleted.');
  }
}

function resetForm() {
  editingId = null;
  document.getElementById('studentForm').reset();
  document.getElementById('formTitle').innerText = '➕ Add New Student';
  document.getElementById('submitBtn').innerText = 'Save Student';
  document.getElementById('cancelBtn').classList.add('hidden');
}

// Run auth check on page load
checkAuth();
