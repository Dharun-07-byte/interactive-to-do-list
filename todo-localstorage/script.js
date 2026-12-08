// Interactive To-Do List with LocalStorage
// All state is managed in the `tasks` array. UI is always rendered from state.
// No global variables: everything is inside an IIFE (Immediately Invoked Function Expression).
(function () {
  // --- CONSTANTS ---
  const STORAGE_KEY = 'todo.tasks.v1';
  const THEME_KEY = 'todo.theme.v1';
  const FILTER_KEY = 'todo.filter.v1';
  const MAX_LENGTH = 120;

  // --- STATE ---
  let tasks = [];
  let filter = 'all'; // 'all' | 'active' | 'completed'
  let theme = 'system'; // 'light' | 'dark' | 'system'
  let editingId = null;

  // --- DOM ELEMENTS ---
  const todoList = document.getElementById('todo-list');
  const todoInput = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const inputError = document.getElementById('input-error');
  const itemsLeft = document.getElementById('items-left');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const emptyState = document.getElementById('empty-state');
  const themeToggle = document.getElementById('theme-toggle');

  // --- UTILITIES ---
  function saveTasks() {
    // Save tasks to localStorage as JSON
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      // Ignore quota errors
    }
  }
  function loadTasks() {
    // Load tasks from localStorage, fallback to [] if missing/corrupt
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  }
  function saveTheme() {
    localStorage.setItem(THEME_KEY, theme);
  }
  function loadTheme() {
    return localStorage.getItem(THEME_KEY) || 'system';
  }
  function saveFilter() {
    localStorage.setItem(FILTER_KEY, filter);
  }
  function loadFilter() {
    return localStorage.getItem(FILTER_KEY) || 'all';
  }
  function generateId() {
    // Simple unique id: timestamp + random
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function getFilteredTasks() {
    if (filter === 'active') return tasks.filter(t => !t.completed);
    if (filter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  }
  function focusInput() {
    todoInput.focus();
    todoInput.select();
  }

  // --- STATE MUTATORS ---
  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      showError('Please enter a task.');
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      showError('Task must be 120 characters or less.');
      return;
    }
    tasks.unshift({
      id: generateId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now()
    });
    saveTasks();
    render();
    todoInput.value = '';
    showError('');
    focusInput();
  }
  function toggleTask(id) {
    tasks = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }
  function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    render();
  }
  function editTask(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) {
      showError('Task cannot be empty.');
      return false;
    }
    if (trimmed.length > MAX_LENGTH) {
      showError('Task must be 120 characters or less.');
      return false;
    }
    tasks = tasks.map(task =>
      task.id === id ? { ...task, text: trimmed } : task
    );
    saveTasks();
    render();
    return true;
  }
  function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    render();
  }

  // --- RENDER ---
  function render() {
    // Always draw UI from the current state
    const filtered = getFilteredTasks();
    todoList.innerHTML = '';
    if (filtered.length === 0) {
      emptyState.style.display = tasks.length === 0 ? 'block' : 'none';
    } else {
      emptyState.style.display = 'none';
    }
    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (task.completed ? ' completed' : '');
      li.setAttribute('data-id', task.id);
      // Checkbox
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-checkbox';
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', 'Mark task complete');
      checkbox.tabIndex = 0;
      // Task text (span or input if editing)
      let textEl;
      if (editingId === task.id) {
        textEl = document.createElement('input');
        textEl.type = 'text';
        textEl.value = task.text;
        textEl.className = 'todo-text editing';
        textEl.maxLength = MAX_LENGTH;
        textEl.setAttribute('aria-label', 'Edit task');
        setTimeout(() => {
          textEl.focus();
          textEl.select();
        }, 0);
      } else {
        textEl = document.createElement('span');
        textEl.className = 'todo-text';
        textEl.textContent = task.text;
        textEl.tabIndex = 0;
      }
      // Delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.setAttribute('aria-label', 'Delete task');
      delBtn.innerHTML = '&#128465;'; // Trash can
      // Compose
      li.appendChild(checkbox);
      li.appendChild(textEl);
      li.appendChild(delBtn);
      todoList.appendChild(li);
    });
    // Counter
    const left = tasks.filter(t => !t.completed).length;
    itemsLeft.textContent = `${left} item${left !== 1 ? 's' : ''} left`;
    // Filter buttons
    filterBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.filter === filter ? 'true' : 'false');
    });
    // Clear completed button
    clearCompletedBtn.style.visibility = tasks.some(t => t.completed) ? 'visible' : 'hidden';
  }

  // --- ERROR HANDLING ---
  function showError(msg) {
    inputError.textContent = msg;
  }

  // --- EVENT HANDLERS ---
  // Add task (button)
  addBtn.addEventListener('click', function (e) {
    e.preventDefault();
    addTask(todoInput.value);
  });
  // Add task (Enter key)
  todoInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTask(todoInput.value);
    }
  });
  // Event delegation for toggle/delete/edit
  todoList.addEventListener('click', function (e) {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    const id = li.getAttribute('data-id');
    if (e.target.classList.contains('todo-checkbox')) {
      toggleTask(id);
    } else if (e.target.classList.contains('delete-btn')) {
      deleteTask(id);
    }
  });
  // Double-click to edit
  todoList.addEventListener('dblclick', function (e) {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    const id = li.getAttribute('data-id');
    if (e.target.classList.contains('todo-text')) {
      editingId = id;
      render();
    }
  });
  // Edit mode: Enter to save, Escape to cancel
  todoList.addEventListener('keydown', function (e) {
    if (!editingId) return;
    const li = todoList.querySelector(`.todo-item[data-id="${editingId}"]`);
    if (!li) return;
    const input = li.querySelector('input.todo-text.editing');
    if (!input) return;
    if (e.key === 'Enter') {
      if (editTask(editingId, input.value)) {
        editingId = null;
        showError('');
      }
    } else if (e.key === 'Escape') {
      editingId = null;
      render();
      showError('');
    }
  });
  // Blur on edit input saves
  todoList.addEventListener('focusout', function (e) {
    if (!editingId) return;
    const li = todoList.querySelector(`.todo-item[data-id="${editingId}"]`);
    if (!li) return;
    const input = li.querySelector('input.todo-text.editing');
    if (!input) return;
    if (document.activeElement !== input) {
      if (editTask(editingId, input.value)) {
        editingId = null;
        showError('');
      }
    }
  });
  // Filter buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      filter = btn.dataset.filter;
      saveFilter();
      render();
    });
  });
  // Clear completed
  clearCompletedBtn.addEventListener('click', function () {
    clearCompleted();
  });
  // Theme toggle
  themeToggle.addEventListener('click', function () {
    if (theme === 'light') theme = 'dark';
    else if (theme === 'dark') theme = 'light';
    else theme = getSystemTheme() === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveTheme();
  });

  // --- THEME HANDLING ---
  function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme() {
    let t = theme;
    if (t === 'system') t = getSystemTheme();
    document.documentElement.setAttribute('data-theme', t);
    themeToggle.textContent = t === 'dark' ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  // --- INIT ---
  function init() {
    // Load state
    tasks = loadTasks();
    filter = loadFilter();
    theme = loadTheme();
    applyTheme();
    render();
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (theme === 'system') applyTheme();
    });
  }
  init();
})();
