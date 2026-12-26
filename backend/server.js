
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  port: Number(process.env.DB_PORT) || 3307,
  password: process.env.DB_PASSWORD || 'MiliHalder252002',
  database: process.env.DB_NAME || 'edutrack',
  ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {}),
  waitForConnections: true,
  connectionLimit: 10
});

// 1. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'EduTrack SQL Backend is running' });
});

// 2. Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check users table
    const [users] = await db.query(
      'SELECT id, email, role, roll_no AS rollNo, full_name AS name FROM users WHERE LOWER(email) = LOWER(?) AND password = ?',
      [email, password]
    );
    if (users.length > 0) {
      return res.json({ user: users[0] });
    }

    // Also allow any enrolled student to log in with email + rollNo
    const [students] = await db.query(
      'SELECT roll_no AS rollNo, name, email FROM students WHERE LOWER(email) = LOWER(?) AND LOWER(roll_no) = LOWER(?)',
      [email, password]
    );
    if (students.length > 0) {
      return res.json({ user: { ...students[0], role: 'student' } });
    }

    res.status(401).json({ message: 'Invalid email or password' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// 3. Students CRUD
app.get('/api/students', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT roll_no AS rollNo, name, email, course, academic_year AS year FROM students ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load students' });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const { rollNo, name, email, course, year } = req.body;
    await db.query(
      'INSERT INTO students (roll_no, name, email, course, academic_year) VALUES (?, ?, ?, ?, ?)',
      [rollNo, name, email, course, year]
    );
    res.status(201).json({ message: 'Student added' });
  } catch (err) {
    res.status(400).json({ message: 'Duplicate roll number or email' });
  }
});

app.put('/api/students/:rollNo', async (req, res) => {
  try {
    const { rollNo, name, email, course, year } = req.body;
    await db.query(
      'UPDATE students SET roll_no = ?, name = ?, email = ?, course = ?, academic_year = ? WHERE roll_no = ?',
      [rollNo, name, email, course, year, req.params.rollNo]
    );
    res.json({ message: 'Student updated' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to update student' });
  }
});

app.delete('/api/students/:rollNo', async (req, res) => {
  try {
    await db.query('DELETE FROM students WHERE roll_no = ?', [req.params.rollNo]);
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete student' });
  }
});

// 4. Units CRUD
app.get('/api/units', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, code, name, course FROM units ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load units' });
  }
});

app.post('/api/units', async (req, res) => {
  try {
    const { code, name, course } = req.body;
    await db.query('INSERT INTO units (code, name, course) VALUES (?, ?, ?)', [code, name, course]);
    res.status(201).json({ message: 'Unit added' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add unit' });
  }
});

app.delete('/api/units/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM units WHERE id = ?', [req.params.id]);
    res.json({ message: 'Unit deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete unit' });
  }
});

// 5. Courses CRUD
app.get('/api/courses', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, code, title, duration FROM courses ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load courses' });
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const { code, title, duration } = req.body;
    await db.query('INSERT INTO courses (code, title, duration) VALUES (?, ?, ?)', [code, title, duration]);
    res.status(201).json({ message: 'Course added' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add course' });
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete course' });
  }
});

// 6. Attendance
app.get('/api/attendance', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT roll_no AS rollNo, status FROM attendance');
    const map = {};
    rows.forEach(r => { map[r.rollNo] = r.status; });
    res.json(map);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load attendance' });
  }
});

app.post('/api/attendance', async (req, res) => {
  try {
    const attendanceMap = req.body;
    for (const [rollNo, status] of Object.entries(attendanceMap)) {
      await db.query(
        'INSERT INTO attendance (roll_no, status) VALUES (?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)',
        [rollNo, status]
      );
    }
    res.json({ message: 'Attendance saved' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save attendance' });
  }
});

// 7. Marks CRUD
app.get('/api/marks', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, roll_no AS rollNo, unit, score FROM marks ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load marks' });
  }
});

app.post('/api/marks', async (req, res) => {
  try {
    const { rollNo, unit, score } = req.body;
    await db.query('INSERT INTO marks (roll_no, unit, score) VALUES (?, ?, ?)', [rollNo, unit, score]);
    res.status(201).json({ message: 'Marks added' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add marks' });
  }
});

app.delete('/api/marks/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM marks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Marks deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete marks' });
  }
});

// 8. Calendar Events CRUD
app.get('/api/events', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, DATE_FORMAT(event_date, "%Y-%m-%d") AS eventDate, event_type AS type, title FROM calendar_events'
    );
    const grouped = {};
    rows.forEach(ev => {
      if (!grouped[ev.eventDate]) grouped[ev.eventDate] = [];
      grouped[ev.eventDate].push({ id: ev.id, type: ev.type, title: ev.title });
    });
    res.json(grouped);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load events' });
  }
});

app.post('/api/events', async (req, res) => {
  try {
    const { dateKey, type, title } = req.body;
    await db.query(
      'INSERT INTO calendar_events (event_date, event_type, title) VALUES (?, ?, ?)',
      [dateKey, type, title]
    );
    res.status(201).json({ message: 'Event added' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to add event' });
  }
});

app.delete('/api/events/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM calendar_events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete event' });
  }
});

// 9. Academic Session
app.get('/api/session', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT session_label AS session, semester_label AS semester FROM academic_session WHERE id = 1'
    );
    res.json(rows[0] || { session: '2026-2027', semester: 'Odd Semester (Fall)' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load session' });
  }
});

app.put('/api/session', async (req, res) => {
  try {
    const { session, semester } = req.body;
    await db.query(
      'UPDATE academic_session SET session_label = ?, semester_label = ? WHERE id = 1',
      [session, semester]
    );
    res.json({ message: 'Session updated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update session' });
  }
});

// Serve Frontend
const frontendPath = path.join(__dirname, '..', 'fronted');
console.log('Serving frontend from:', frontendPath);

app.use(express.static(frontendPath));

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'student_management_system.html'));
});

app.listen(PORT, () => {
  console.log(`EduTrack API running on port ${PORT}`);
});
