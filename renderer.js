const { ipcRenderer } = require('electron');

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let currentCalendarDate = new Date();
let notes = {}; // Store notes: { 'YYYY-MM-DD': [{ id: string, content: string, mood: emoji, color: string }] }
let currentMood = '😊'; // Default mood
let currentColor = '#fff9c4'; // Default color (yellow)
let currentEditingDate = null;
let currentEditingNoteId = null;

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
  
  const exportBtn = document.getElementById('exportNotes');
  if (exportBtn) {
    exportBtn.style.webkitAppRegion = 'no-drag';
    exportBtn.addEventListener('click', exportNotes);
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
  
  // Color buttons
  const colorBtns = document.querySelectorAll('.color-btn');
  colorBtns.forEach(btn => {
    btn.style.webkitAppRegion = 'no-drag';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const color = btn.dataset.color;
      selectColor(color);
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
// =============== Clock Functions ===============
let previousTime = { h1: '0', h2: '0', m1: '0', m2: '0', s1: '0', s2: '0' };

function flipDigit(containerId, newValue) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  const card = container.querySelector('.flip-card');
  const front = container.querySelector('.flip-card-front');
  const back = container.querySelector('.flip-card-back');
  
  if (!card || !front || !back) return;
  
  // Set the back face to the new value
  back.textContent = newValue;
  
  // Add flipping class to trigger animation
  card.classList.add('flipping');
  
  // After animation completes, update front face and remove class
  setTimeout(() => {
    front.textContent = newValue;
    card.classList.remove('flipping');
  }, 600);
}

function updateClock() {
  const now = new Date();
  
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  
  const currentTime = {
    h1: hours[0],
    h2: hours[1],
    m1: minutes[0],
    m2: minutes[1],
    s1: seconds[0],
    s2: seconds[1]
  };
  
  // Flip only changed digits
  if (currentTime.h1 !== previousTime.h1) flipDigit('hour1', currentTime.h1);
  if (currentTime.h2 !== previousTime.h2) flipDigit('hour2', currentTime.h2);
  if (currentTime.m1 !== previousTime.m1) flipDigit('min1', currentTime.m1);
  if (currentTime.m2 !== previousTime.m2) flipDigit('min2', currentTime.m2);
  if (currentTime.s1 !== previousTime.s1) flipDigit('sec1', currentTime.s1);
  if (currentTime.s2 !== previousTime.s2) flipDigit('sec2', currentTime.s2);
  
  previousTime = currentTime;
  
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
// =============== Calendar Functions ===============
function openCalendar() {
  console.log('Opening calendar');
  
  // Start resizing window first
  ipcRenderer.send('resize-window', { width: 939, height: 752, animate: true });
  
  // Small delay to let window start resizing, then show modal
  setTimeout(() => {
    currentCalendarDate = new Date();
    renderTimeline();
    const modal = document.getElementById('calendarModal');
    if (modal) {
      modal.classList.add('active');
      console.log('Calendar modal shown');
    }
  }, 50);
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
  
  // Wait for modal fade out animation (400ms) before resizing window
  setTimeout(() => {
    ipcRenderer.send('resize-window', { width: 638, height: 202, animate: true });
  }, 500);
}

function prevMonth() {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
  renderTimeline();
}

function nextMonth() {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
  renderTimeline();
}

function renderTimeline() {
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  // Update month title
  const monthYearElement = document.getElementById('monthYear');
  if (monthYearElement) {
    monthYearElement.textContent = `${monthNames[month]} ${year}`;
  }
  
  // Get days in month
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  
  const timelineContainer = document.getElementById('timelineContainer');
  if (!timelineContainer) {
    console.error('Timeline container not found');
    return;
  }
  
  timelineContainer.innerHTML = '';
  
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  
  // Render each day in reverse order (most recent first)
  for (let date = daysInMonth; date >= 1; date--) {
    const dateObj = new Date(year, month, date);
    const dayOfWeek = dateObj.getDay();
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    const isToday = isCurrentMonth && date === today.getDate();
    
    // Create timeline item
    const timelineItem = document.createElement('div');
    timelineItem.className = 'timeline-item';
    
    // Date section
    const timelineDateDiv = document.createElement('div');
    timelineDateDiv.className = `timeline-date ${isToday ? 'today' : ''}`;
    
    const dateText = document.createElement('div');
    dateText.className = `date-text ${isToday ? 'today' : ''}`;
    dateText.textContent = `${month + 1}/${date}`;
    
    const dateDay = document.createElement('div');
    dateDay.className = 'date-day';
    dateDay.textContent = dayNames[dayOfWeek];
    
    timelineDateDiv.appendChild(dateText);
    timelineDateDiv.appendChild(dateDay);
    
    // Timeline line
    const timelineLine = document.createElement('div');
    timelineLine.className = 'timeline-line';
    
    // Content section with stickers
    const timelineContent = document.createElement('div');
    timelineContent.className = 'timeline-content';
    
    // Add existing stickers for this date
    const dateNotes = notes[dateStr] || [];
    if (Array.isArray(dateNotes)) {
      dateNotes.forEach((note) => {
        const sticker = createStickerElement(note, dateStr);
        timelineContent.appendChild(sticker);
      });
    } else if (dateNotes.content) {
      // Migrate old format to new format
      const oldNote = { id: Date.now().toString(), content: dateNotes.content, mood: dateNotes.mood || '😊' };
      notes[dateStr] = [oldNote];
      const sticker = createStickerElement(oldNote, dateStr);
      timelineContent.appendChild(sticker);
      saveNotes();
    }
    
    // Add "Add Sticker" button
    const addBtn = document.createElement('div');
    addBtn.className = 'add-sticker-btn';
    addBtn.textContent = '+';
    addBtn.style.webkitAppRegion = 'no-drag';
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openNote(dateStr);
    });
    timelineContent.appendChild(addBtn);
    
    timelineItem.appendChild(timelineDateDiv);
    timelineItem.appendChild(timelineLine);
    timelineItem.appendChild(timelineContent);
    timelineContainer.appendChild(timelineItem);
  }
}

function createStickerElement(note, dateStr) {
  const sticker = document.createElement('div');
  sticker.className = 'sticker';
  sticker.style.webkitAppRegion = 'no-drag';
  
  // Apply custom color
  if (note.color) {
    const baseColor = note.color;
    // Create a slightly darker shade for gradient
    const darkerColor = adjustBrightness(baseColor, -10);
    sticker.style.background = `linear-gradient(135deg, ${baseColor} 0%, ${darkerColor} 100%)`;
  }
  
  const mood = document.createElement('div');
  mood.className = 'sticker-mood';
  mood.textContent = note.mood || '😊';
  
  const content = document.createElement('div');
  content.className = 'sticker-content';
  content.textContent = note.content || '';
  
  sticker.appendChild(mood);
  sticker.appendChild(content);
  
  sticker.addEventListener('click', (e) => {
    e.stopPropagation();
    editNote(dateStr, note.id);
  });
  
  return sticker;
}

// Helper function to adjust color brightness
function adjustBrightness(color, percent) {
  const num = parseInt(color.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

// =============== Note Functions ===============
function openNote(dateStr, noteId = null) {
  currentEditingDate = dateStr;
  currentEditingNoteId = noteId;
  
  const noteTitle = document.getElementById('noteTitle');
  const noteContent = document.getElementById('noteContent');
  
  if (noteTitle) noteTitle.textContent = noteId ? `Edit Sticker - ${dateStr}` : `Add Sticker - ${dateStr}`;
  
  if (noteContent) {
    if (noteId) {
      // Editing existing note
      const dateNotes = notes[dateStr] || [];
      const note = dateNotes.find(n => n.id === noteId);
      if (note) {
        noteContent.value = note.content || '';
        currentMood = note.mood || '😊';
        currentColor = note.color || '#fff9c4';
      }
    } else {
      // Creating new note
      noteContent.value = '';
      currentMood = '😊';
      currentColor = '#fff9c4';
    }
    noteContent.focus();
  }
  
  // Update mood and color buttons display
  updateMoodDisplay();
  updateColorDisplay();
  
  const modal = document.getElementById('noteModal');
  if (modal) modal.classList.add('active');
}

function editNote(dateStr, noteId) {
  openNote(dateStr, noteId);
}

function selectMood(mood) {
  console.log('Mood selected:', mood);
  currentMood = mood;
  updateMoodDisplay();
}

function selectColor(color) {
  console.log('Color selected:', color);
  currentColor = color;
  updateColorDisplay();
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

function updateColorDisplay() {
  // Update selected color visual
  const colorBtns = document.querySelectorAll('.color-btn');
  colorBtns.forEach(btn => {
    if (btn.dataset.color === currentColor) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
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
  }
  currentEditingDate = null;
  currentEditingNoteId = null;
}

function saveNote() {
  const noteContent = document.getElementById('noteContent');
  if (!noteContent || !currentEditingDate) return;
  
  const content = noteContent.value.trim();
  
  if (!content) {
    alert('Please write something!');
    return;
  }
  
  // Initialize notes array for this date if needed
  if (!notes[currentEditingDate]) {
    notes[currentEditingDate] = [];
  } else if (!Array.isArray(notes[currentEditingDate])) {
    // Migrate old format
    notes[currentEditingDate] = [];
  }
  
  if (currentEditingNoteId) {
    // Update existing note
    const noteIndex = notes[currentEditingDate].findIndex(n => n.id === currentEditingNoteId);
    if (noteIndex !== -1) {
      notes[currentEditingDate][noteIndex] = {
        id: currentEditingNoteId,
        content: content,
        mood: currentMood,
        color: currentColor
      };
    }
  } else {
    // Create new note
    const newNote = {
      id: Date.now().toString(),
      content: content,
      mood: currentMood,
      color: currentColor
    };
    notes[currentEditingDate].push(newNote);
  }
  
  saveNotes();
  renderTimeline();
  closeNote();
}

function deleteNote() {
  if (!currentEditingDate) return;
  
  if (currentEditingNoteId) {
    // Delete specific note
    if (notes[currentEditingDate] && Array.isArray(notes[currentEditingDate])) {
      notes[currentEditingDate] = notes[currentEditingDate].filter(n => n.id !== currentEditingNoteId);
      if (notes[currentEditingDate].length === 0) {
        delete notes[currentEditingDate];
      }
    }
  } else {
    // Delete all notes for this date (shouldn't happen in new flow)
    delete notes[currentEditingDate];
  }
  
  saveNotes();
  renderTimeline();
  closeNote();
}

// =============== Export Functions ===============
function exportNotes() {
  if (Object.keys(notes).length === 0) {
    alert('No notes to export!');
    return;
  }
  
  // Sort dates in descending order (newest first)
  const sortedDates = Object.keys(notes).sort((a, b) => b.localeCompare(a));
  
  let content = '====================================\n';
  content += '       STICKER NOTES EXPORT\n';
  content += '====================================\n';
  content += `Export Date: ${new Date().toLocaleString()}\n`;
  content += `Total Days: ${sortedDates.length}\n`;
  content += `Total Stickers: ${Object.values(notes).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 1), 0)}\n`;
  content += '====================================\n\n';
  
  // Group by month
  const monthGroups = {};
  sortedDates.forEach(dateStr => {
    const [year, month] = dateStr.split('-');
    const monthKey = `${year}-${month}`;
    if (!monthGroups[monthKey]) {
      monthGroups[monthKey] = [];
    }
    monthGroups[monthKey].push(dateStr);
  });
  
  // Export by month
  Object.keys(monthGroups).sort((a, b) => b.localeCompare(a)).forEach(monthKey => {
    const [year, month] = monthKey.split('-');
    const monthName = monthNames[parseInt(month) - 1];
    
    content += `\n╔════════════════════════════════════╗\n`;
    content += `║     ${monthName} ${year}                    ║\n`;
    content += `╚════════════════════════════════════╝\n\n`;
    
    monthGroups[monthKey].forEach(dateStr => {
      const dateObj = new Date(dateStr + 'T00:00:00');
      const dayOfWeek = dayNames[dateObj.getDay()];
      const dateNotes = notes[dateStr];
      
      content += `📅 ${dateStr} (${dayOfWeek})\n`;
      content += `${'─'.repeat(40)}\n`;
      
      if (Array.isArray(dateNotes)) {
        dateNotes.forEach((note, index) => {
          content += `\n  Sticker #${index + 1}\n`;
          content += `  Mood: ${note.mood || '😊'}\n`;
          content += `  Content:\n`;
          const lines = (note.content || '').split('\n');
          lines.forEach(line => {
            content += `    ${line}\n`;
          });
          if (index < dateNotes.length - 1) {
            content += `\n  ${'-'.repeat(36)}\n`;
          }
        });
      } else if (dateNotes.content) {
        // Old format support
        content += `\n  Mood: ${dateNotes.mood || '😊'}\n`;
        content += `  Content:\n`;
        const lines = dateNotes.content.split('\n');
        lines.forEach(line => {
          content += `    ${line}\n`;
        });
      }
      
      content += `\n${'═'.repeat(40)}\n\n`;
    });
  });
  
  content += '\n====================================\n';
  content += '         END OF EXPORT\n';
  content += '====================================\n';
  
  // Create download
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  a.href = url;
  a.download = `sticker-notes-${timestamp}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  console.log('Notes exported successfully');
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

// =============== Window Drag (Using native -webkit-app-region) ===============
// Note: Dragging is handled by CSS -webkit-app-region: drag on body element
// Elements with -webkit-app-region: no-drag won't trigger window dragging

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
