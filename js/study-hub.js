const studyForm = document.getElementById("study-form");
const studyList = document.getElementById("study-list");
const studyEmpty = document.getElementById("study-empty");
const studyStatus = document.getElementById("study-status");
const resourceForm = document.getElementById("resource-form");
const resourceList = document.getElementById("resource-list");
const resourceEmpty = document.getElementById("resource-empty");
const resourceStatus = document.getElementById("resource-status");
const studyStorageKey = "meskerem-study-hub-tasks";
const resourceStorageKey = "meskerem-study-hub-resources";

let studyTasks = JSON.parse(localStorage.getItem(studyStorageKey) || "[]");
let resources = JSON.parse(localStorage.getItem(resourceStorageKey) || "[]");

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

function renderStudyTasks() {
    studyList.replaceChildren();
    studyEmpty.hidden = studyTasks.length > 0;

    studyTasks.forEach(function (task) {
        const item = document.createElement("li");
        item.className = "entry-item" + (task.completed ? " is-complete" : "");
        const content = document.createElement("div");
        content.className = "entry-content";
        const title = document.createElement("strong");
        title.textContent = task.title;
        const details = document.createElement("small");
        details.textContent = task.subject + " · " + formatDate(task.date);
        content.append(title, details);

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.textContent = task.completed ? "Undo" : "Done";
        toggleButton.setAttribute("aria-label", (task.completed ? "Reopen " : "Complete ") + task.title);
        toggleButton.addEventListener("click", function () {
            task.completed = !task.completed;
            localStorage.setItem(studyStorageKey, JSON.stringify(studyTasks));
            renderStudyTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete " + task.title);
        deleteButton.addEventListener("click", function () {
            studyTasks = studyTasks.filter(function (entry) {
                return entry.id !== task.id;
            });
            localStorage.setItem(studyStorageKey, JSON.stringify(studyTasks));
            renderStudyTasks();
            studyStatus.textContent = "Study task deleted.";
        });

        item.append(content, toggleButton, deleteButton);
        studyList.append(item);
    });
}

function renderResources() {
    resourceList.replaceChildren();
    resourceEmpty.hidden = resources.length > 0;

    resources.forEach(function (resource) {
        const item = document.createElement("li");
        item.className = "entry-item";
        const content = document.createElement("div");
        content.className = "entry-content";
        const title = document.createElement("strong");
        const link = document.createElement("a");
        link.href = resource.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = resource.title;
        link.setAttribute("aria-label", resource.title + " (opens in a new tab)");
        title.append(link);
        content.append(title);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete resource " + resource.title);
        deleteButton.addEventListener("click", function () {
            resources = resources.filter(function (entry) {
                return entry.id !== resource.id;
            });
            localStorage.setItem(resourceStorageKey, JSON.stringify(resources));
            renderResources();
            resourceStatus.textContent = "Resource deleted.";
        });

        item.append(content, deleteButton);
        resourceList.append(item);
    });
}

studyForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(studyForm);
    const title = formData.get("title").trim();
    const subject = formData.get("subject").trim();
    if (!title || !subject) {
        studyStatus.textContent = "Enter a task and subject before saving.";
        return;
    }

    studyTasks.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        title: title,
        subject: subject,
        date: formData.get("date"),
        completed: false
    });
    localStorage.setItem(studyStorageKey, JSON.stringify(studyTasks));
    renderStudyTasks();
    studyForm.reset();
    studyStatus.textContent = "Study task added.";
});

resourceForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(resourceForm);
    const title = formData.get("title").trim();
    const urlValue = formData.get("url").trim();
    let url;

    try {
        url = new URL(urlValue);
    } catch (error) {
        resourceStatus.textContent = "Enter a valid web address starting with https://.";
        return;
    }

    if (!["http:", "https:"].includes(url.protocol)) {
        resourceStatus.textContent = "Only http and https resource links are allowed.";
        return;
    }
    if (!title) {
        resourceStatus.textContent = "Enter a name for the resource.";
        return;
    }

    resources.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        title: title,
        url: url.href
    });
    localStorage.setItem(resourceStorageKey, JSON.stringify(resources));
    renderResources();
    resourceForm.reset();
    resourceStatus.textContent = "Resource saved.";
});

renderStudyTasks();
renderResources();
