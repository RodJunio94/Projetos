const { loadTasks, saveTasks } = window.TwTodos.storage;

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const storageNotice = document.querySelector("#storage-notice");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll("[data-filter]");

let activeFilter = "all";
let storageAvailable = true;
let tasks = [];

try {
  tasks = loadTasks();
} catch (error) {
  storageAvailable = false;
  showStorageNotice(`${error.message} As alterações desta sessão não serão salvas.`);
  console.error(error);
}

function showStorageNotice(message) {
  storageNotice.textContent = message;
  storageNotice.hidden = false;
}

function persistTasks() {
  if (!storageAvailable) {
    return;
  }

  try {
    saveTasks(tasks);
  } catch (error) {
    storageAvailable = false;
    showStorageNotice(`${error.message} As alterações seguintes ficarão apenas nesta sessão.`);
    console.error(error);
  }
}

function createTaskRow(task) {
  const row = document.createElement("li");
  row.className = `task-row${task.completed ? " completed" : ""}`;

  const checkbox = document.createElement("input");
  checkbox.className = "task-check";
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Marcar "${task.title}" como ${task.completed ? "pendente" : "concluída"}`);
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    persistTasks();
    render();
  });

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", `Excluir "${task.title}"`);
  deleteButton.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    persistTasks();
    render();
  });

  row.append(checkbox, title, deleteButton);
  return row;
}

function renderEmptyState() {
  const empty = document.createElement("li");
  empty.className = "empty-state";

  const icon = document.createElement("div");
  icon.className = "empty-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = activeFilter === "completed" ? "✓" : "✦";

  const message = document.createElement("p");
  message.className = "mb-0";
  message.textContent = activeFilter === "completed"
    ? "Nenhuma tarefa concluída por aqui."
    : activeFilter === "active"
      ? "Tudo em dia! Nenhuma tarefa pendente."
      : "Sua lista está vazia. Adicione uma tarefa para começar.";

  empty.append(icon, message);
  list.append(empty);
}

function render() {
  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === "active") return !task.completed;
    if (activeFilter === "completed") return task.completed;
    return true;
  });
  const pendingCount = tasks.filter((task) => !task.completed).length;

  list.replaceChildren();
  if (visibleTasks.length === 0) {
    renderEmptyState();
  } else {
    visibleTasks.forEach((task) => list.append(createTaskRow(task)));
  }

  count.textContent = `${pendingCount} ${pendingCount === 1 ? "tarefa pendente" : "tarefas pendentes"}`;
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
  clearCompletedButton.classList.toggle("disabled", clearCompletedButton.disabled);
}

function selectFilter(filter, selectedButton) {
  activeFilter = filter;
  filterButtons.forEach((button) => {
    const selected = button === selectedButton;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function createTaskId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) {
    input.focus();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    title,
    completed: false
  });
  persistTasks();
  selectFilter("all", document.querySelector('[data-filter="all"]'));
  input.value = "";
  render();
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectFilter(button.dataset.filter, button);
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  persistTasks();
  render();
});

render();
