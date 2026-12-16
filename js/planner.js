const taskForm = document.getElementById("task-form");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const statusMessage = document.getElementById("planner-status");
const storageKey = "meskerem-daily-planner";

let tasks = JSON.parse(localStorage.getItem(storageKey) || "[]");

function saveTasks() {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function formatDate(date) {
    if (!date) {
        return "No due date";
    }
    return new Date(date + "T00:00:00").toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function renderTasks() {
    taskList.replaceChildren();
    emptyState.hidden = tasks.length > 0;

    tasks.forEach(function (task) {
        const item = document.createElement("li");
        item.className = "entry-item" + (task.completed ? " is-complete" : "");

        const content = document.createElement("div");
        content.className = "entry-content";
        const title = document.createElement("strong");
        title.textContent = task.title;
        const dueDate = document.createElement("small");
        dueDate.textContent = formatDate(task.date);
        content.append(title, dueDate);

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.textContent = task.completed ? "Undo" : "Done";
        completeButton.setAttribute("aria-label", (task.completed ? "Reopen " : "Complete ") + task.title);
        completeButton.addEventListener("click", function () {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete " + task.title);
        deleteButton.addEventListener("click", function () {
            tasks = tasks.filter(function (entry) {
                return entry.id !== task.id;
            });
            saveTasks();
            renderTasks();
            statusMessage.textContent = "Activity deleted.";
        });

        item.append(content, completeButton, deleteButton);
        taskList.append(item);
    });
}

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(taskForm);
    const title = formData.get("title").trim();

    if (!title) {
        statusMessage.textContent = "Enter an activity before adding it.";
        return;
    }

    tasks.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        title: title,
        date: formData.get("date"),
        completed: false
    });
    saveTasks();
    renderTasks();
    taskForm.reset();
    statusMessage.textContent = "Activity added to your plan.";
    document.getElementById("task-title").focus();
});

renderTasks();
