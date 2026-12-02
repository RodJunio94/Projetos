(() => {
  const STORAGE_KEY = "twtodos.tasks";

  function isTask(value) {
    return value !== null &&
      typeof value === "object" &&
      typeof value.id === "string" &&
      value.id.length > 0 &&
      typeof value.title === "string" &&
      value.title.trim().length > 0 &&
      typeof value.completed === "boolean";
  }

  function loadTasks() {
    let serialized;

    try {
      serialized = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      throw new Error("O navegador não permitiu acessar as tarefas salvas.");
    }

    if (serialized === null) {
      return [];
    }

    let tasks;
    try {
      tasks = JSON.parse(serialized);
    } catch {
      throw new Error("Os dados salvos estão inválidos e não foram alterados.");
    }

    if (!Array.isArray(tasks) || !tasks.every(isTask)) {
      throw new Error("O formato das tarefas salvas é inválido e não foi alterado.");
    }

    return tasks;
  }

  function saveTasks(tasks) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      throw new Error("Não foi possível salvar as alterações neste dispositivo.");
    }
  }

  window.TwTodos = window.TwTodos || {};
  window.TwTodos.storage = Object.freeze({ loadTasks, saveTasks });
})();
