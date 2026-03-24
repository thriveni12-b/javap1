const API = "http://localhost:8080/todos";

const homePage = document.getElementById("homePage");
const loginPage = document.getElementById("loginPage");
const todoPage = document.getElementById("todoPage");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");
const list = document.getElementById("list");
const taskInput = document.getElementById("taskInput");

let allTasks = [];
let currentFilter = "all";

function showPage(page) {
  [homePage, loginPage, todoPage].forEach((p) => {
    p.classList.remove("active");
    p.classList.add("hidden");
  });
  page.classList.remove("hidden");
  page.classList.add("active");
  message.textContent = "";
}

document.getElementById("btnGoLogin").onclick = () => showPage(loginPage);
document.getElementById("btnGoTodo").onclick = () => { showPage(todoPage); loadTasks(); };
document.getElementById("btnBackHome").onclick = () => showPage(homePage);

document.getElementById("themeToggle").onclick = () => {
  const isDark = document.body.classList.toggle("dark");
  document.getElementById("themeToggle").textContent = isDark ? "☀️ Light" : "🌙 Dark";
  localStorage.setItem("todo-theme", isDark ? "dark" : "light");
};

if (localStorage.getItem("todo-theme") === "dark") {
  document.body.classList.add("dark");
  document.getElementById("themeToggle").textContent = "☀️ Light";
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value.trim();
  if (!user || !pass) {
    document.getElementById("loginError").textContent = "Username and password are required.";
    return;
  }
  document.getElementById("loginError").textContent = "";
  showPage(todoPage);
  loadTasks();
});

// Filter tabs
document.querySelectorAll(".tab").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  };
});

async function loadTasks() {
  try {
    const res = await fetch(API);
    allTasks = await res.json();
    renderTasks();
  } catch {
    message.textContent = "Cannot load tasks. Backend not running.";
    message.style.color = "#c53b3b";
  }
}

function isOverdue(todo) {
  if (!todo.dueDate || todo.completed) return false;
  return new Date(todo.dueDate) < new Date(new Date().toDateString());
}

function renderTasks() {
  const today = new Date().toDateString();
  let filtered = allTasks;

  if (currentFilter === "active") filtered = allTasks.filter((t) => !t.completed);
  else if (currentFilter === "completed") filtered = allTasks.filter((t) => t.completed);
  else if (currentFilter === "high") filtered = allTasks.filter((t) => t.priority === "high");
  else if (currentFilter === "overdue") filtered = allTasks.filter(isOverdue);

  // Sort: high priority first, then by due date
  filtered = [...filtered].sort((a, b) => {
    const pOrder = { high: 0, medium: 1, low: 2 };
    if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
    if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return 0;
  });

  list.innerHTML = filtered.length === 0 ? "<li class='empty-state'>No tasks here.</li>" : "";

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    const overdue = isOverdue(todo);
    li.className = overdue ? "overdue" : "";

    const priorityBadge = `<span class="badge badge-${todo.priority}">${todo.priority}</span>`;
    const dueBadge = todo.dueDate
      ? `<span class="due-date ${overdue ? "overdue-text" : ""}">${overdue ? "⚠️ " : "📅 "}${todo.dueDate}</span>`
      : "";
    const statusClass = todo.completed ? "completed" : "";

    li.innerHTML = `
      <div class="todo-row">
        <label class="todo-label">
          <input type="checkbox" ${todo.completed ? "checked" : ""} onchange="toggleTask(${todo.id})" />
          <span class="task-text ${statusClass}">${todo.task}</span>
        </label>
        <div class="todo-meta">
          ${priorityBadge}
          ${dueBadge}
          <button class="danger" onclick="deleteTask(${todo.id})">Delete</button>
        </div>
      </div>`;
    list.appendChild(li);
  });

  // Progress
  const total = allTasks.length;
  const done = allTasks.filter((t) => t.completed).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressLabel").textContent = `${done} / ${total} completed`;
  const remaining = allTasks.filter((t) => !t.completed).length;
  document.getElementById("remainingCount").textContent = `${remaining} task${remaining !== 1 ? "s" : ""} remaining`;
}

async function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    message.textContent = "Please type a task first.";
    message.style.color = "#c53b3b";
    return;
  }
  const priority = document.getElementById("prioritySelect").value;
  const dueDate = document.getElementById("dueDateInput").value || null;

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task: text, completed: false, priority, dueDate })
  });
  taskInput.value = "";
  document.getElementById("dueDateInput").value = "";
  message.textContent = "Task added.";
  message.style.color = "#2f45ff";
  loadTasks();
}

async function toggleTask(id) {
  await fetch(`${API}/${id}/toggle`, { method: "PATCH" });
  loadTasks();
}

async function deleteTask(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  message.textContent = "Task deleted.";
  message.style.color = "#2f45ff";
  loadTasks();
}



document.getElementById("clearCompleted").onclick = async () => {
  const completed = allTasks.filter((t) => t.completed);
  await Promise.all(completed.map((t) => fetch(`${API}/${t.id}`, { method: "DELETE" })));
  message.textContent = `Cleared ${completed.length} completed task(s).`;
  message.style.color = "#2f45ff";
  loadTasks();
};

document.getElementById("addBtn").onclick = addTask;
taskInput.addEventListener("keydown", (e) => { if (e.key === "Enter") addTask(); });

window.deleteTask = deleteTask;
window.toggleTask = toggleTask;

showPage(homePage);
