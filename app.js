// State Variables
let currentUser = null;
let habits = [];
let history = {}; // Date YYYY-MM-DD -> completion percentage (0 to 100)

// Calendar Navigation State
let calendarYear = new Date().getFullYear();
let calendarMonth = new Date().getMonth(); // 0-indexed

// DOM Elements
const authContainer = document.getElementById('auth-container');
const dashboardContainer = document.getElementById('dashboard-container');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const authMessage = document.getElementById('auth-message');
const authBtn = document.getElementById('auth-btn');
const toggleAuthModeBtn = document.getElementById('toggle-auth-mode');
const toggleText = document.getElementById('toggle-text');

const userGreeting = document.getElementById('user-greeting');
const logoutBtn = document.getElementById('logout-btn');
const streakCountDisplay = document.getElementById('streak-count');
const progressPercentageDisplay = document.getElementById('progress-percentage');
const progressBar = document.getElementById('progress-bar');

const habitForm = document.getElementById('habit-form');
const habitNameInput = document.getElementById('habit-name');
const habitCategorySelect = document.getElementById('habit-category');
const habitsListContainer = document.getElementById('habits-list');
const todayWeekdayLabel = document.getElementById('today-weekday-label');

const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const currentMonthLabel = document.getElementById('current-month-label');
const calendarDaysGrid = document.getElementById('calendar-days');

// Auth State Toggle (Login vs Sign Up)
let isSignUpMode = false;

// Weekdays Helper
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// --- Helper Functions ---

// Get local date string YYYY-MM-DD
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get current weekday abbreviation (e.g. 'Mon')
function getTodayWeekdayAbbr(date = new Date()) {
  return WEEKDAYS[date.getDay()];
}

// Save all data back to localStorage for the active user
function saveUserData() {
  if (!currentUser) return;
  const userData = { habits, history };
  localStorage.setItem(`habit_tracker_data_${currentUser}`, JSON.stringify(userData));
}

// Load user data from localStorage
function loadUserData(username) {
  currentUser = username;
  const rawData = localStorage.getItem(`habit_tracker_data_${username}`);
  if (rawData) {
    const parsed = JSON.parse(rawData);
    habits = parsed.habits || [];
    history = parsed.history || {};
  } else {
    habits = [];
    history = {};
  }
  userGreeting.textContent = `Welcome, ${username}`;
}

// Display messages for auth
function showAuthMessage(text, isError = true) {
  authMessage.textContent = text;
  authMessage.className = `message ${isError ? 'error' : 'success'}`;
  authMessage.classList.remove('hidden');
}

function clearAuthMessage() {
  authMessage.textContent = '';
  authMessage.className = 'message hidden';
}

// --- Auth Event Handlers ---

toggleAuthModeBtn.addEventListener('click', (e) => {
  e.preventDefault();
  isSignUpMode = !isSignUpMode;
  clearAuthMessage();
  authForm.reset();
  
  if (isSignUpMode) {
    authTitle.textContent = 'Create an Account';
    authBtn.textContent = 'Sign Up';
    toggleText.textContent = 'Already have an account?';
    toggleAuthModeBtn.textContent = 'Log In';
  } else {
    authTitle.textContent = 'Log In to Your Account';
    authBtn.textContent = 'Log In';
    toggleText.textContent = "Don't have an account?";
    toggleAuthModeBtn.textContent = 'Sign Up';
  }
});

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  clearAuthMessage();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!username || !password) {
    showAuthMessage('Please fill in all fields.', true);
    return;
  }

  // Retrieve existing users
  const users = JSON.parse(localStorage.getItem('habit_tracker_users')) || {};

  if (isSignUpMode) {
    // Sign Up Logic
    if (password.length < 8) {
      showAuthMessage('Password must be at least 8 characters long.', true);
      return;
    }

    if (users[username]) {
      showAuthMessage('Username is already taken.', true);
      return;
    }

    // Save user
    users[username] = password;
    localStorage.setItem('habit_tracker_users', JSON.stringify(users));
    
    showAuthMessage('Account created successfully! Logging in...', false);
    
    // Auto-login after brief delay
    setTimeout(() => {
      completeLogin(username);
    }, 1000);
  } else {
    // Login Logic
    if (users[username] && users[username] === password) {
      completeLogin(username);
    } else {
      showAuthMessage('Invalid username or password.', true);
    }
  }
});

function completeLogin(username) {
  loadUserData(username);
  localStorage.setItem('habit_tracker_current_user', username);
  
  authContainer.classList.add('hidden');
  dashboardContainer.classList.remove('hidden');
  
  // Reset calendar view to current month
  calendarYear = new Date().getFullYear();
  calendarMonth = new Date().getMonth();

  recalculateTodayProgress();
  renderDashboard();
}

logoutBtn.addEventListener('click', () => {
  currentUser = null;
  habits = [];
  history = {};
  localStorage.removeItem('habit_tracker_current_user');
  
  authForm.reset();
  clearAuthMessage();
  dashboardContainer.classList.add('hidden');
  authContainer.classList.remove('hidden');
});

// --- Habit Management Logic ---

// Recalculate today's progress percentage
function recalculateTodayProgress() {
  const todayStr = getLocalDateString();
  const todayWeekday = getTodayWeekdayAbbr();
  
  const todayHabits = habits.filter(h => h.weekdays.includes(todayWeekday));
  
  if (todayHabits.length === 0) {
    // If no habits are scheduled for today, we don't have progress
    delete history[todayStr];
  } else {
    const completedCount = todayHabits.filter(h => h.completed && h.completed[todayStr]).length;
    const progress = Math.round((completedCount / todayHabits.length) * 100);
    history[todayStr] = progress;
  }
  
  saveUserData();
}

// Add a habit
habitForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = habitNameInput.value.trim();
  const category = habitCategorySelect.value;
  
  // Get selected weekdays
  const checkedBoxes = document.querySelectorAll('input[name="weekdays"]:checked');
  const selectedWeekdays = Array.from(checkedBoxes).map(cb => cb.value);
  
  if (selectedWeekdays.length === 0) {
    alert('Please select at least one weekday.');
    return;
  }
  
  const newHabit = {
    id: 'habit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    name: name,
    category: category,
    weekdays: selectedWeekdays,
    completed: {}, // Date -> true/false
    createdAt: new Date().toISOString()
  };
  
  habits.push(newHabit);
  habitForm.reset();
  
  // Re-check defaults Mon-Fri
  document.querySelectorAll('input[name="weekdays"]').forEach(cb => {
    cb.checked = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(cb.value);
  });
  
  recalculateTodayProgress();
  renderDashboard();
});

// Toggle complete status
function toggleHabit(habitId) {
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return;
  
  const todayStr = getLocalDateString();
  if (!habit.completed) {
    habit.completed = {};
  }
  
  habit.completed[todayStr] = !habit.completed[todayStr];
  
  recalculateTodayProgress();
  renderDashboard();
}

// Delete habit
function deleteHabit(habitId) {
  habits = habits.filter(h => h.id !== habitId);
  recalculateTodayProgress();
  renderDashboard();
}

// Edit habit (triggers inline edit rendering)
function editHabitInline(habitId) {
  const habit = habits.find(h => h.id === habitId);
  if (!habit) return;
  
  const itemEl = document.getElementById(`habit-item-${habitId}`);
  if (!itemEl) return;
  
  // Generate editing UI
  let weekdayChecksHTML = '';
  WEEKDAYS.forEach(day => {
    const isChecked = habit.weekdays.includes(day) ? 'checked' : '';
    weekdayChecksHTML += `
      <label class="weekday-checkbox">
        <input type="checkbox" name="edit-weekdays-${habitId}" value="${day}" ${isChecked}>
        <span>${day[0]}</span>
      </label>
    `;
  });
  
  itemEl.innerHTML = `
    <form class="habit-edit-form" id="edit-form-${habitId}">
      <div class="form-row">
        <input type="text" id="edit-name-${habitId}" value="${escapeHtml(habit.name)}" required>
        <select id="edit-category-${habitId}">
          <option value="Health" ${habit.category === 'Health' ? 'selected' : ''}>Health</option>
          <option value="Work" ${habit.category === 'Work' ? 'selected' : ''}>Work</option>
          <option value="Personal" ${habit.category === 'Personal' ? 'selected' : ''}>Personal</option>
          <option value="Finance" ${habit.category === 'Finance' ? 'selected' : ''}>Finance</option>
          <option value="Social" ${habit.category === 'Social' ? 'selected' : ''}>Social</option>
          <option value="Study" ${habit.category === 'Study' ? 'selected' : ''}>Study</option>
        </select>
      </div>
      <div class="weekday-selector">
        ${weekdayChecksHTML}
      </div>
      <div class="edit-actions">
        <button type="submit" class="btn btn-primary btn-sm">Save</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="renderDashboard()">Cancel</button>
      </div>
    </form>
  `;
  
  // Attach submit handler
  const form = document.getElementById(`edit-form-${habitId}`);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedName = document.getElementById(`edit-name-${habitId}`).value.trim();
    const updatedCategory = document.getElementById(`edit-category-${habitId}`).value;
    const checkedBoxes = document.querySelectorAll(`input[name="edit-weekdays-${habitId}"]:checked`);
    const updatedWeekdays = Array.from(checkedBoxes).map(cb => cb.value);
    
    if (updatedWeekdays.length === 0) {
      alert('Please select at least one weekday.');
      return;
    }
    
    habit.name = updatedName;
    habit.category = updatedCategory;
    habit.weekdays = updatedWeekdays;
    
    recalculateTodayProgress();
    renderDashboard();
  });
}

// Utility to escape HTML
function escapeHtml(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
}

// --- Streaks & Stats Calculations ---

// Compute current streak of successful days (completion >= 50%)
function calculateCurrentStreak() {
  const todayStr = getLocalDateString();
  const todayWeekday = getTodayWeekdayAbbr();
  
  let streak = 0;
  let checkDate = new Date();
  
  // Check if today is an active day
  const isTodayActive = habits.some(h => h.weekdays.includes(todayWeekday));
  const todayProgress = history[todayStr] || 0;
  
  // Decide whether to start checking from today or yesterday
  let startFromYesterday = true;
  if (isTodayActive && todayProgress >= 50) {
    streak = 1;
    startFromYesterday = true; // Still search yesterday and backward to add to the streak
  } else if (isTodayActive && todayProgress < 50) {
    // Today is active but not yet successful, so streak counts from yesterday
    // If yesterday was failed, streak is 0.
    startFromYesterday = true;
  } else {
    // Today is not active (rest day), streak carries over from yesterday
    startFromYesterday = true;
  }
  
  // Go backward day by day starting from yesterday
  checkDate.setDate(checkDate.getDate() - 1);
  
  // We'll search backward up to 365 days to prevent infinite loop
  for (let i = 0; i < 365; i++) {
    const dateStr = getLocalDateString(checkDate);
    const dayOfWeek = WEEKDAYS[checkDate.getDay()];
    
    // Check if there was at least one habit scheduled on this weekday
    const isDayActive = habits.some(h => h.weekdays.includes(dayOfWeek));
    
    if (isDayActive) {
      const progress = history[dateStr] || 0;
      if (progress >= 50) {
        streak++;
      } else {
        // Active day failed -> streak breaks!
        break;
      }
    } else {
      // Rest day -> skip without breaking streak
    }
    
    // Go to previous day
    checkDate.setDate(checkDate.getDate() - 1);
  }
  
  // If there are no habits scheduled at all, streak is 0
  const hasAnyScheduled = habits.some(h => h.weekdays.length > 0);
  return hasAnyScheduled ? streak : 0;
}

// --- Dashboard & Calendar Rendering ---

// Render today's list of habits
function renderHabitsList() {
  const todayStr = getLocalDateString();
  const todayWeekday = getTodayWeekdayAbbr();
  const todayFullDay = FULL_WEEKDAYS[new Date().getDay()];
  
  todayWeekdayLabel.textContent = todayFullDay;
  
  // Filter active habits for today
  const todayHabits = habits.filter(h => h.weekdays.includes(todayWeekday));
  
  if (todayHabits.length === 0) {
    habitsListContainer.innerHTML = `
      <div class="empty-state">
        <p>No habits scheduled for today.</p>
        <span style="font-size: 0.875rem; color: var(--text-muted);">Enjoy your day off or add one above!</span>
      </div>
    `;
    return;
  }
  
  habitsListContainer.innerHTML = '';
  
  todayHabits.forEach(habit => {
    const isCompleted = habit.completed && habit.completed[todayStr];
    const completedClass = isCompleted ? 'completed' : '';
    const checkedAttr = isCompleted ? 'checked' : '';
    
    const itemEl = document.createElement('div');
    itemEl.id = `habit-item-${habit.id}`;
    itemEl.className = `habit-item ${completedClass}`;
    
    itemEl.innerHTML = `
      <label class="checkbox-container">
        <input type="checkbox" ${checkedAttr} onchange="toggleHabit('${habit.id}')">
        <span class="checkmark"></span>
      </label>
      <div class="habit-details">
        <div class="habit-title-container">
          <span class="habit-title">${escapeHtml(habit.name)}</span>
          <span class="category-badge category-${habit.category.toLowerCase()}">${habit.category}</span>
        </div>
        <div class="habit-weekdays">
          Repeats: ${habit.weekdays.join(', ')}
        </div>
      </div>
      <div class="habit-actions">
        <button class="btn-text-edit" onclick="editHabitInline('${habit.id}')">Edit</button>
        <button class="btn-text-delete" onclick="deleteHabit('${habit.id}')">Delete</button>
      </div>
    `;
    
    habitsListContainer.appendChild(itemEl);
  });
}

// Render the progress bar
function renderProgressBar() {
  const todayStr = getLocalDateString();
  const progress = history[todayStr] || 0;
  
  progressPercentageDisplay.textContent = `${progress}%`;
  progressBar.style.width = `${progress}%`;
}

// Render the calendar grid
function renderCalendar() {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  currentMonthLabel.textContent = `${monthNames[calendarMonth]} ${calendarYear}`;
  calendarDaysGrid.innerHTML = '';
  
  // First day of the selected month
  const firstDay = new Date(calendarYear, calendarMonth, 1);
  const startDayIdx = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Total days in the selected month
  const totalDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  
  // 1. Add blank cells for padding
  for (let i = 0; i < startDayIdx; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'calendar-day-cell empty';
    calendarDaysGrid.appendChild(emptyCell);
  }
  
  // 2. Add day cells
  for (let day = 1; day <= totalDays; day++) {
    const cellDate = new Date(calendarYear, calendarMonth, day);
    const cellDateStr = getLocalDateString(cellDate);
    
    const cellEl = document.createElement('div');
    cellEl.className = 'calendar-day-cell';
    cellEl.textContent = day;
    
    const progress = history[cellDateStr];
    
    if (progress !== undefined) {
      if (progress === 100) {
        cellEl.classList.add('color-dark-green');
        cellEl.setAttribute('title', `${cellDateStr}: 100% complete`);
      } else if (progress >= 50) {
        cellEl.classList.add('color-light-green');
        cellEl.setAttribute('title', `${cellDateStr}: ${progress}% complete`);
      } else {
        cellEl.classList.add('color-gray');
        cellEl.setAttribute('title', `${cellDateStr}: ${progress}% complete`);
      }
    } else {
      // Check if the day is in the future
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      cellDate.setHours(0, 0, 0, 0);
      
      cellEl.classList.add('color-gray');
      if (cellDate > today) {
        cellEl.setAttribute('title', `${cellDateStr}: Future date`);
      } else {
        cellEl.setAttribute('title', `${cellDateStr}: No activity`);
      }
    }
    
    calendarDaysGrid.appendChild(cellEl);
  }
}

// Calendar Month Navigation
prevMonthBtn.addEventListener('click', () => {
  calendarMonth--;
  if (calendarMonth < 0) {
    calendarMonth = 11;
    calendarYear--;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener('click', () => {
  calendarMonth++;
  if (calendarMonth > 11) {
    calendarMonth = 0;
    calendarYear++;
  }
  renderCalendar();
});

// Render the entire Dashboard
function renderDashboard() {
  renderHabitsList();
  renderProgressBar();
  renderCalendar();
  
  // Calculate and display streak
  const streak = calculateCurrentStreak();
  streakCountDisplay.textContent = streak;
}

// --- Initialize App ---

window.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  const savedUser = localStorage.getItem('habit_tracker_current_user');
  if (savedUser) {
    currentUser = savedUser;
    loadUserData(currentUser);
    
    authContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    
    recalculateTodayProgress();
    renderDashboard();
  } else {
    // Show auth screen
    authContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
  }
});
