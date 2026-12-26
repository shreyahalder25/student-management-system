// ==========================================
// EduTrack Session Persistence (localStorage)
// ==========================================
const SESSION_KEY = 'edutrack_user';

// Save logged-in user after successful authentication
function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    email: user.email,
    role: user.role,       // 'admin' or 'student'
    name: user.name || '',
    rollNo: user.rollNo || '',
    loggedInAt: Date.now()
  }));
}

// Retrieve saved user on page load/refresh
function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

// Clear session on sign out
function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Apply UI state based on whether a user is logged in
function applyAuthState(user) {
  const loginScreen = document.getElementById('loginScreen') || document.querySelector('.login-container');
  const appContainer = document.getElementById('appContainer') || document.querySelector('.dashboard-container');

  if (user) {
    if (loginScreen) loginScreen.style.display = 'none';
    if (appContainer) appContainer.style.display = 'block';

    // Example role-based UI toggle (adjust class/selector to match your HTML)
    document.body.classList.toggle('role-admin', user.role === 'admin');
    document.body.classList.toggle('role-student', user.role === 'student');

    // If you have a function that renders dashboard data, call it here:
    if (typeof loadDashboardData === 'function') {
      loadDashboardData(user);
    }
  } else {
    if (loginScreen) loginScreen.style.display = 'flex';
    if (appContainer) appContainer.style.display = 'none';
    document.body.classList.remove('role-admin', 'role-student');
  }
}

// Handle login form submission
async function handleLoginSubmit(event) {
  event.preventDefault();

  const email = document.getElementById('loginEmail')?.value.trim() || '';
  const password = document.getElementById('loginPassword')?.value.trim() || '';

  let user = null;

  // 1. Check Admin credentials
  if (email === 'admin@edutrack.com' && password === 'admin123') {
    user = { email, role: 'admin', name: 'Administrator' };
  }
  // 2. Check Demo Student credentials
  else if (email === 'student@edutrack.com' && password === 'student123') {
    user = { email, role: 'student', name: 'Student' };
  }
  // 3. Otherwise, validate against your backend API if available
  else {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        user = data.user || { email, role: data.role || 'student', name: data.name || 'Student' };
      }
    } catch (err) {
      console.error('Login request failed:', err);
    }
  }

  if (user) {
    saveSession(user);
    applyAuthState(user);
  } else {
    alert('Invalid email or password.');
  }
}

// Handle logout button click
function handleLogout() {
  clearSession();
  applyAuthState(null);
}

// Restore session automatically when the page loads or refreshes
document.addEventListener('DOMContentLoaded', () => {
  const existingUser = getSession();
  applyAuthState(existingUser);

  // Attach form & logout listeners if elements exist
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLoginSubmit);
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
});
