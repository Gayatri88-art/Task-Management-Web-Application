// ---------- State ----------
const STORAGE_KEY = 'tasks';
let tasks = loadTasks();
let currentFilter = 'all';

// ---------- DOM references ----------
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const formError = document.getElementById('form-error');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const taskCount = document.getElementById('task-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterButtons = document.querySelectorAll('.filter-btn');

// ---------- Storage helpers ----------
function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load tasks:', e);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ---------- CRUD operations ----------
function addTask(text) {
  const task = {
    id: Date.now().toString(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString()
  };
  tasks.unshift(task);
  saveTasks();
  render();
}

function updateTaskText(id, newText) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.text = newText;
    saveTasks();
    render();
  }
}

function toggleTaskCompleted(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render();
}

// ---------- Validation ----------
function validateInput(value) {
  const trimmed = value.trim();
  if (trimmed === '') {
    return 'Task cannot be empty.';
  }
  if (trimmed.length > 100) {
    return 'Task must be under 100 characters.';
  }
  const duplicate = tasks.some(
    t => t.text.toLowerCase() === trimmed.toLowerCase()
  );
  if (duplicate) {
    return 'This task already exists.';
  }
  return '';
}

// ---------- Rendering ----------
function getFilteredTasks() {
  if (currentFilter === 'active') {
    return tasks.filter(t => !t.completed);
  }
  if (currentFilter === 'completed') {
    return tasks.filter(t => t.completed);
  }
  return tasks;
}

function render() {
  const filtered = getFilteredTasks();
  taskList.innerHTML = '';

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTaskCompleted(task.id));

    const span = document.createElement('span');
    span.className = 'task-text' + (task.completed ? ' completed' : '');
    span.textContent = task.text;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => enterEditMode(li, task));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actions);
    taskList.appendChild(li);
  });

  emptyState.style.display = filtered.length === 0 ? 'block' : 'none';

  const activeCount = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
}

function enterEditMode(li, task) {
  li.innerHTML = '';

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit-input';
  editInput.value = task.text;
  editInput.maxLength = 100;

  li.appendChild(editInput);
  editInput.focus();
  editInput.select();

  function commit() {
    const newText = editInput.value.trim();
    if (newText !== '' && newText !== task.text) {
      updateTaskText(task.id, newText);
    } else {
      render();
    }
  }

  editInput.addEventListener('blur', commit);
  editInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Escape') {
      render();
    }
  });
}

// ---------- Event listeners ----------
form.addEventListener('submit', e => {
  e.preventDefault();
  const value = input.value;
  const error = validateInput(value);

  if (error) {
    formError.textContent = error;
    return;
  }

  formError.textContent = '';
  addTask(value.trim());
  input.value = '';
  input.focus();
});

input.addEventListener('input', () => {
  if (formError.textContent) {
    formError.textContent = '';
  }
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// ---------- Init ----------
render();
