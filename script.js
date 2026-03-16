/*
  Simple and modern To-Do list logic
  - Adds tasks on button click or Enter
  - Toggles completed state on click
  - Removes tasks when delete button is pressed
  - Persists tasks in localStorage
*/

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");

const STORAGE_KEY = "modern-todo-tasks";

/**
 * Load tasks from localStorage.
 * @returns {Array<{id: string, text: string, completed: boolean}>}
 */
function loadTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const tasks = JSON.parse(raw);
    if (Array.isArray(tasks)) return tasks;
  } catch (error) {
    // If parsing fails, ignore and reset.
  }

  return [];
}

/**
 * Save tasks to localStorage.
 * @param {Array<{id: string, text: string, completed: boolean}>} tasks
 */
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Create a DOM node representing a single task.
 * @param {{id: string, text: string, completed: boolean}} task
 */
function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task";
  li.dataset.id = task.id;

  if (task.completed) {
    li.classList.add("task--completed");
  }

  const text = document.createElement("p");
  text.className = "task__text";
  text.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "task__actions";

  const deleteButton = document.createElement("button");
  deleteButton.className = "task__delete";
  deleteButton.textContent = "✕";
  deleteButton.title = "Delete task";
  deleteButton.type = "button";

  actions.appendChild(deleteButton);
  li.append(text, actions);

  // Toggle completion when the task is clicked (but not the delete button)
  li.addEventListener("click", (event) => {
    if (event.target === deleteButton) return;
    toggleTaskCompleted(task.id);
  });

  deleteButton.addEventListener("click", () => {
    removeTask(task.id);
  });

  return li;
}

/**
 * Render all tasks in the list.
 * @param {Array<{id: string, text: string, completed: boolean}>} tasks
 */
function renderTasks(tasks) {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "task";
    empty.style.opacity = "0.6";
    empty.textContent = "No tasks yet. Add one above!";
    taskList.appendChild(empty);
    updateStats(tasks);
    return;
  }

  const fragment = document.createDocumentFragment();
  tasks.forEach((task) => {
    const element = createTaskElement(task);
    fragment.appendChild(element);
  });

  taskList.appendChild(fragment);
  updateStats(tasks);
}

/**
 * Update the total/completed counters.
 * @param {Array<{completed: boolean}>} tasks
 */
function updateStats(tasks) {
  totalCount.textContent = String(tasks.length);
  const completed = tasks.filter((task) => task.completed).length;
  completedCount.textContent = String(completed);
}

/**
 * Generate a simple unique id.
 * @returns {string}
 */
function generateId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Add a new task.
 * @param {string} text
 */
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  const tasks = loadTasks();
  tasks.unshift({ id: generateId(), text: trimmed, completed: false });
  saveTasks(tasks);
  renderTasks(tasks);
}

/**
 * Toggle a task's completed state.
 * @param {string} id
 */
function toggleTaskCompleted(id) {
  const tasks = loadTasks();
  const updated = tasks.map((task) => {
    if (task.id !== id) return task;
    return { ...task, completed: !task.completed };
  });

  saveTasks(updated);
  renderTasks(updated);
}

/**
 * Remove a task by id.
 * @param {string} id
 */
function removeTask(id) {
  const tasks = loadTasks();
  const updated = tasks.filter((task) => task.id !== id);
  saveTasks(updated);
  renderTasks(updated);
}

/**
 * Handle the input + button events.
 */
function setupEventListeners() {
  addBtn.addEventListener("click", () => {
    addTask(taskInput.value);
    taskInput.value = "";
    taskInput.focus();
  });

  taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addBtn.click();
    }
  });
}

/**
 * Initialize the app on load.
 */
function init() {
  setupEventListeners();
  renderTasks(loadTasks());
}

init();
