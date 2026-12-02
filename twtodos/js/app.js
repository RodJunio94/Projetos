const { loadTasks, saveTasks } = window.TwTodos.storage;

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const storageNotice = document.querySelector("#storage-notice");
const reorderStatus = document.querySelector("#reorder-status");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll("[data-filter]");

let activeFilter = "all";
let storageAvailable = true;
let draggedTaskId = null;
let editingTaskId = null;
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

function getVisibleTasks() {
  return tasks.filter((task) => {
    if (activeFilter === "active") return !task.completed;
    if (activeFilter === "completed") return task.completed;
    return true;
  });
}

function reorderTask(sourceId, targetId, position, restoreFocus = false) {
  const sourceIndex = tasks.findIndex((task) => task.id === sourceId);
  const targetIndex = tasks.findIndex((task) => task.id === targetId);

  if (sourceIndex < 0 || targetIndex < 0 || sourceId === targetId) {
    return;
  }

  if (
    (position === "before" && sourceIndex + 1 === targetIndex) ||
    (position === "after" && targetIndex + 1 === sourceIndex)
  ) {
    return;
  }

  const [movedTask] = tasks.splice(sourceIndex, 1);
  const adjustedTargetIndex = tasks.findIndex((task) => task.id === targetId);
  const insertIndex = adjustedTargetIndex + (position === "after" ? 1 : 0);
  tasks.splice(insertIndex, 0, movedTask);

  persistTasks();
  render();

  const visiblePosition = getVisibleTasks().findIndex((task) => task.id === sourceId) + 1;
  reorderStatus.textContent = `"${movedTask.title}" movida para a posição ${visiblePosition}.`;

  if (restoreFocus) {
    const handle = Array.from(list.querySelectorAll(".drag-handle"))
      .find((button) => button.dataset.taskId === sourceId);
    if (handle) handle.focus();
  }
}

function focusTaskControl(selector, taskId, selectText = false) {
  const control = Array.from(list.querySelectorAll(selector))
    .find((item) => item.dataset.taskId === taskId);
  if (!control) return;

  control.focus();
  if (selectText) control.select();
}

function createTaskRow(task) {
  const row = document.createElement("li");
  const isEditing = editingTaskId === task.id;
  row.className = `task-row${task.completed ? " completed" : ""}${isEditing ? " editing" : ""}`;
  row.dataset.taskId = task.id;

  const dragHandle = document.createElement("button");
  dragHandle.className = "drag-handle";
  dragHandle.type = "button";
  dragHandle.textContent = "⠿";
  dragHandle.draggable = !isEditing;
  dragHandle.disabled = isEditing;
  dragHandle.dataset.taskId = task.id;
  dragHandle.setAttribute("aria-label", `Reordenar "${task.title}". Use as setas para mover.`);
  dragHandle.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown");
  dragHandle.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

    event.preventDefault();
    const visibleTasks = getVisibleTasks();
    const currentIndex = visibleTasks.findIndex((item) => item.id === task.id);
    const targetIndex = currentIndex + (event.key === "ArrowUp" ? -1 : 1);
    if (targetIndex < 0 || targetIndex >= visibleTasks.length) return;

    reorderTask(
      task.id,
      visibleTasks[targetIndex].id,
      event.key === "ArrowUp" ? "before" : "after",
      true
    );
  });
  dragHandle.addEventListener("dragstart", (event) => {
    draggedTaskId = task.id;
    row.classList.add("dragging");
    if (event.dataTransfer) {
      event.dataTransfer.setData("text/plain", task.id);
      event.dataTransfer.effectAllowed = "move";
    }
  });
  dragHandle.addEventListener("dragend", () => {
    draggedTaskId = null;
    list.querySelectorAll(".dragging, .drop-target").forEach((item) => {
      item.classList.remove("dragging", "drop-target");
    });
  });

  row.addEventListener("dragover", (event) => {
    if (!draggedTaskId || draggedTaskId === task.id) return;

    event.preventDefault();
    row.classList.add("drop-target");
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  });
  row.addEventListener("dragleave", (event) => {
    if (!event.relatedTarget || !row.contains(event.relatedTarget)) {
      row.classList.remove("drop-target");
    }
  });
  row.addEventListener("drop", (event) => {
    event.preventDefault();
    const sourceId = event.dataTransfer
      ? event.dataTransfer.getData("text/plain") || draggedTaskId
      : draggedTaskId;
    const bounds = row.getBoundingClientRect();
    const position = event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
    draggedTaskId = null;
    list.querySelectorAll(".dragging, .drop-target").forEach((item) => {
      item.classList.remove("dragging", "drop-target");
    });
    if (sourceId) reorderTask(sourceId, task.id, position);
  });

  const checkbox = document.createElement("input");
  checkbox.className = "task-check";
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.disabled = isEditing;
  checkbox.setAttribute("aria-label", `Marcar "${task.title}" como ${task.completed ? "pendente" : "concluída"}`);
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    persistTasks();
    render();
  });

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const editButton = document.createElement("button");
  editButton.className = "edit-button";
  editButton.type = "button";
  editButton.textContent = "Editar";
  editButton.setAttribute("aria-label", `Editar "${task.title}"`);
  editButton.dataset.taskId = task.id;
  editButton.addEventListener("click", () => {
    editingTaskId = task.id;
    render();
    focusTaskControl(".edit-input", task.id, true);
  });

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

  row.append(dragHandle, checkbox);

  if (isEditing) {
    const editForm = document.createElement("form");
    editForm.className = "edit-form";

    const editInput = document.createElement("input");
    editInput.className = "form-control form-control-sm edit-input";
    editInput.type = "text";
    editInput.value = task.title;
    editInput.maxLength = 160;
    editInput.required = true;
    editInput.dataset.taskId = task.id;
    editInput.setAttribute("aria-label", `Editar descrição de "${task.title}"`);
    editInput.addEventListener("input", () => editInput.setCustomValidity(""));

    const editActions = document.createElement("div");
    editActions.className = "edit-actions";

    const saveButton = document.createElement("button");
    saveButton.className = "btn btn-primary btn-sm";
    saveButton.type = "submit";
    saveButton.textContent = "Salvar";

    const cancelButton = document.createElement("button");
    cancelButton.className = "btn btn-outline-secondary btn-sm";
    cancelButton.type = "button";
    cancelButton.textContent = "Cancelar";
    cancelButton.addEventListener("click", () => {
      editingTaskId = null;
      render();
      focusTaskControl(".edit-button", task.id);
    });

    editForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const updatedTitle = editInput.value.trim();
      if (!updatedTitle) {
        editInput.setCustomValidity("Digite uma descrição para a tarefa.");
        editInput.reportValidity();
        return;
      }

      const changed = updatedTitle !== task.title;
      task.title = updatedTitle;
      editingTaskId = null;
      if (changed) persistTasks();
      render();
      focusTaskControl(".edit-button", task.id);
    });

    editActions.append(saveButton, cancelButton);
    editForm.append(editInput, editActions);
    row.append(editForm);
  } else {
    row.append(title, editButton);
  }

  row.append(deleteButton);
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
  const visibleTasks = getVisibleTasks();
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
    editingTaskId = null;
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
