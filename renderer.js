const { ipcRenderer } = require('electron');

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let currentCalendarDate = new Date();
let notes = {}; // Store notes: { 'YYYY-MM-DD': { content: string, mood: emoji } }
let currentMood = '😊'; // Default mood

// =============== Initialization ===============
document.addEventListener('DOMContentLoaded', () => {
  init();
});

function init() {
  console.log('Initializing app...');
  loadNotes();
  updateClock();
  setInterval(updateClock, 1000);
  
  // Date click event - add webkit-app-region: no-drag to make it clickable
  const dateElement = document.getElementById('date');
  if (dateElement) {
    dateElement.style.webkitAppRegion = 'no-drag';
    dateElement.addEventListener('click', (e) => {
      e.stopPropagation();
      console.log('Date clicked, opening calendar');
      openCalendar();
    });
  }
  
  // Calendar close events
  const closeCalBtn = document.getElementById('closeCalendar');
  if (closeCalBtn) {
    closeCalBtn.style.webkitAppRegion = 'no-drag';
    closeCalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      console.log('Close calendar button clicked');
      closeCalendar();
    });
  }
  
  const prevBtn = document.getElementById('prevMonth');
  if (prevBtn) {
    prevBtn.style.webkitAppRegion = 'no-drag';
    prevBtn.addEventListener('click', prevMonth);
  }
  
  const nextBtn = document.getElementById('nextMonth');
  if (nextBtn) {
    nextBtn.style.webkitAppRegion = 'no-drag';
    nextBtn.addEventListener('click', nextMonth);
  }
  
  // Note close events
  const closeNoteBtn = document.getElementById('closeNote');
  if (closeNoteBtn) {
    closeNoteBtn.style.webkitAppRegion = 'no-drag';
    closeNoteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      console.log('Close note button clicked');
      closeNote();
    });
  }
  
  const saveNoteBtn = document.getElementById('saveNote');
  if (saveNoteBtn) {
    saveNoteBtn.style.webkitAppRegion = 'no-drag';
    saveNoteBtn.addEventListener('click', saveNote);
  }
  
  const deleteNoteBtn = document.getElementById('deleteNote');
  if (deleteNoteBtn) {
    deleteNoteBtn.style.webkitAppRegion = 'no-drag';
    deleteNoteBtn.addEventListener('click', deleteNote);
  }
  
  // Mood buttons
  const moodBtns = document.querySelectorAll('.mood-btn');
  moodBtns.forEach(btn => {
    btn.style.webkitAppRegion = 'no-drag';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mood = btn.dataset.mood;
      selectMood(mood);
    });
  });
  
  // Click outside modal to close - Calendar
  const calendarModal = document.getElementById('calendarModal');
  if (calendarModal) {
    calendarModal.addEventListener('click', (e) => {
      console.log('Calendar modal clicked, target:', e.target.id);
      if (e.target.id === 'calendarModal') {
        console.log('Closing calendar (clicked outside)');
        closeCalendar();
      }
    });
  }
  
  // Click outside modal to close - Note
  const noteModal = document.getElementById('noteModal');
  if (noteModal) {
    noteModal.addEventListener('click', (e) => {
      if (e.target.id === 'noteModal') {
        console.log('Closing note (clicked outside)');
        closeNote();
      }
    });
  }
}

// =============== Clock Update ===============
function updateClock() {
  const now = new Date();
  
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const timeElement = document.getElementById('time');
  if (timeElement) timeElement.textContent = `${hours}:${minutes}:${seconds}`;
  
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const date = now.getDate().toString().padStart(2, '0');
  const dateElement = document.getElementById('date');
  if (dateElement) dateElement.textContent = `${year}-${month}-${date}`;
  
  const dayIndex = now.getDay();
  const dayElement = document.getElementById('day');
  if (dayElement) dayElement.textContent = dayNames[dayIndex];
}

// =============== Calendar Functions ===============
function openCalendar() {
  console.log('Opening calendar');
  currentCalendarDate = new Date();
  renderCalendar();
  const modal = document.getElementById('calendarModal');
  if (modal) {
    modal.classList.add('active');
    console.log('Calendar modal shown');
  }
}

function closeCalendar() {
  console.log('closeCalendar() called');
  const modal = document.getElementById('calendarModal');
  if (modal) {
    console.log('Before: modal classes =', modal.className);
    modal.classList.remove('active');
    console.log('After: modal classes =', modal.className);
  } else {
    console.error('Calendar modal not found');
  }
}

function prevMonth() {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
  renderCalendar();
}

function nextMonth() {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
  renderCalendar();
}

function renderCalendar() {
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  // Update month title
  const monthYearElement = document.getElementById('monthYear');
  if (monthYearElement) {
    monthYearElement.textContent = `${monthNames[month]} ${year}`;
  }
  
  // Get first and last day of month
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const prevLastDay = new Date(year, month, 0);
  
  const firstDayOfWeek = firstDay.getDay();
  const lastDateOfMonth = lastDay.getDate();
  const lastDateOfPrevMonth = prevLastDay.getDate();
  
  // Clear calendar
  const calendarGrid = document.getElementById('calendarGrid');
  if (!calendarGrid) {
    console.error('Calendar grid not found');
    return;
  }
  
  calendarGrid.innerHTML = '';
  
  // Add weekday headers
  const weekdayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const headerRow = document.createElement('div');
  headerRow.style.display = 'contents';
  weekdayHeaders.forEach(day => {
    const header = document.createElement('div');
    header.className = 'weekday-header';
    header.textContent = day;
    headerRow.appendChild(header);
  });
  calendarGrid.appendChild(headerRow);
  
  // Add previous month dates
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = document.createElement('div');
    day.className = 'calendar-day other-month';
    day.textContent = lastDateOfPrevMonth - i;
    calendarGrid.appendChild(day);
  }
  
  // Add current month dates
  const today = new Date();
  for (let date = 1; date <= lastDateOfMonth; date++) {
    const day = document.createElement('div');
    day.className = 'calendar-day';
    day.textContent = date;
    
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    
    // Mark today
    if (date === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      day.classList.add('today');
    }
    
    // Display mood for dates with notes
    if (notes[dateStr]) {
      const noteData = notes[dateStr];
      const mood = typeof noteData === 'object' ? noteData.mood : '📝';
      day.innerHTML = `<div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;"><span style="font-size: 18px;">${mood}</span></div>`;
      day.classList.add('has-note');
    }
    
    day.style.cursor = 'pointer';
    day.style.webkitAppRegion = 'no-drag';
    day.addEventListener('click', (e) => {
      e.stopPropagation();
      openNote(dateStr);
    });
    
    calendarGrid.appendChild(day);
  }
  
  // Add next month dates
  const totalCells = calendarGrid.children.length - 7; // Minus header row
  const remainingCells = 42 - totalCells; // 6 rows * 7 columns
  for (let i = 1; i <= remainingCells; i++) {
    const day = document.createElement('div');
    day.className = 'calendar-day other-month';
    day.textContent = i;
    calendarGrid.appendChild(day);
  }
}

// =============== Note Functions ===============
function openNote(dateStr) {
  const noteTitle = document.getElementById('noteTitle');
  const noteContent = document.getElementById('noteContent');
  if (noteTitle) noteTitle.textContent = dateStr;
  if (noteContent) {
    // Load existing note data
    const existingNote = notes[dateStr];
    if (existingNote) {
      if (typeof existingNote === 'object') {
        noteContent.value = existingNote.content || '';
        currentMood = existingNote.mood || '😊';
      } else {
        // Backwards compatibility: old format was just text
        noteContent.value = existingNote;
        currentMood = '😊';
      }
    } else {
      noteContent.value = '';
      currentMood = '😊';
    }
    noteContent.dataset.date = dateStr;
    noteContent.focus();
  }
  
  // Update mood buttons display
  updateMoodDisplay();
  
  const modal = document.getElementById('noteModal');
  if (modal) modal.classList.add('active');
}

function selectMood(mood) {
  console.log('Mood selected:', mood);
  currentMood = mood;
  updateMoodDisplay();
}

function updateMoodDisplay() {
  // Update selected mood visual
  const moodBtns = document.querySelectorAll('.mood-btn');
  moodBtns.forEach(btn => {
    if (btn.dataset.mood === currentMood) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  
  // Update selected mood text
  const selectedMoodSpan = document.getElementById('selectedMood');
  if (selectedMoodSpan) selectedMoodSpan.textContent = currentMood;
}

function closeNote() {
  console.log('closeNote() called');
  const modal = document.getElementById('noteModal');
  if (modal) {
    modal.classList.remove('active');
  }
  const noteContent = document.getElementById('noteContent');
  if (noteContent) {
    noteContent.value = '';
    delete noteContent.dataset.date;
  }
}

function saveNote() {
  const noteContent = document.getElementById('noteContent');
  if (!noteContent) return;
  
  const dateStr = noteContent.dataset.date;
  const content = noteContent.value.trim();
  
  if (content) {
    notes[dateStr] = content;
  } else {
    delete notes[dateStr];
  }
  
  saveNotes();
  renderCalendar();
  closeNote();
}

function deleteNote() {
  const noteContent = document.getElementById('noteContent');
  if (!noteContent) return;
  
  const dateStr = noteContent.dataset.date;
  delete notes[dateStr];
  saveNotes();
  renderCalendar();
  closeNote();
}

// =============== Local Storage ===============
function saveNotes() {
  localStorage.setItem('notes', JSON.stringify(notes));
}

function loadNotes() {
  const saved = localStorage.getItem('notes');
  if (saved) {
    try {
      notes = JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load notes:', e);
      notes = {};
    }
  }
}

// =============== Mouse Drag ===============
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let windowStartX = 0;
let windowStartY = 0;

document.addEventListener('mousedown', (e) => {
  // Don't drag if modals are open
  const calendarModal = document.getElementById('calendarModal');
  const noteModal = document.getElementById('noteModal');
  
  if ((calendarModal && calendarModal.classList.contains('active')) ||
      (noteModal && noteModal.classList.contains('active'))) {
    return;
  }
  
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  
  ipcRenderer.invoke('get-window-position').then(([x, y]) => {
    windowStartX = x;
    windowStartY = y;
  });
});

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  
  const deltaX = e.clientX - dragStartX;
  const deltaY = e.clientY - dragStartY;
  
  ipcRenderer.send('move-window', {
    x: windowStartX + deltaX,
    y: windowStartY + deltaY
  });
});

document.addEventListener('mouseup', () => {
  isDragging = false;
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
