
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const searchInput = document.getElementById("search-input");

const remainingCount = document.getElementById("remaining-count");
const totalCount = document.getElementById("total-count");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

const STORAGE_KEY = "todo-list-tasks";

let tasks = loadTasks();
let currentFilter = "all";
let searchTerm = "";


/* LOAD SAVED TASKS */

function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(savedTasks) ? savedTasks : [];
    } catch {
        return [];
    }
}


/* SAVE TASKS */

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


/* GENERATE UNIQUE ID */

function generateId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}


/* FORMAT CREATION TIME */

function formatTaskTime(timestamp) {

    if (!timestamp) {
        return "Previously added";
    }

    return new Date(timestamp).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}


/* ADD TASK */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") return;

    const newTask = {
        id: generateId(),
        title: title,
        completed: false,
        createdAt: Date.now()
    };

    tasks.unshift(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});


/* FILTER BUTTONS */

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });

});


/* SEARCH TASKS */

searchInput.addEventListener("input", function() {

    searchTerm = searchInput.value.toLowerCase().trim();

    renderTasks();

});


/* EDIT AND DELETE EVENTS */

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const taskItem = button.closest(".task-item");

    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    if (button.classList.contains("edit-btn")) {
        editTask(taskId);
    }

    if (button.classList.contains("delete-btn")) {
        deleteTask(taskId);
    }

});


/* COMPLETE TASK */

taskList.addEventListener("change", function(event) {

    if (!event.target.classList.contains("task-check")) return;

    const taskItem = event.target.closest(".task-item");

    if (!taskItem) return;

    const task = tasks.find(item => item.id === taskItem.dataset.id);

    if (task) {

        task.completed = event.target.checked;

        saveTasks();
        renderTasks();

    }

});


/* EDIT TASK */

function editTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const updatedTitle = prompt("Edit your task:", task.title);

    if (updatedTitle === null) return;

    const cleanTitle = updatedTitle.trim();

    if (cleanTitle === "") {
        alert("Task cannot be empty.");
        return;
    }

    task.title = cleanTitle;

    saveTasks();
    renderTasks();
}


/* DELETE TASK WITH CONFIRMATION */

function deleteTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(item => item.id !== id);

    saveTasks();
    renderTasks();
}


/* CLEAR COMPLETED TASKS */

clearCompletedBtn.addEventListener("click", function() {

    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmClear = confirm(
        `Delete all ${completedCount} completed tasks?`
    );

    if (!confirmClear) return;

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
});


/* DISPLAY TASKS */

function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchTerm);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;

    });


    filteredTasks.forEach(task => {

        const item = document.createElement("li");

        item.className = "task-item";
        item.dataset.id = task.id;

        if (task.completed) {
            item.classList.add("completed");
        }


        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Mark task complete"
        );


        const details = document.createElement("div");

        details.className = "task-details";


        const taskText = document.createElement("span");

        taskText.className = "task-text";
        taskText.textContent = task.title;


        const taskTime = document.createElement("span");

        taskTime.className = "task-time";

        taskTime.textContent =
            "ADDED · " + formatTaskTime(task.createdAt);


        details.append(taskText, taskTime);


        const actions = document.createElement("div");

        actions.className = "task-actions";


        const editButton = document.createElement("button");

        editButton.className = "edit-btn";
        editButton.textContent = "EDIT";
        editButton.type = "button";


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "DELETE";
        deleteButton.type = "button";


        actions.append(editButton, deleteButton);

        item.append(checkbox, details, actions);

        taskList.appendChild(item);

    });


    emptyState.classList.toggle(
        "hidden",
        filteredTasks.length > 0
    );

    updateStats();

}


/* UPDATE STATISTICS */

function updateStats() {

    const completed = tasks.filter(task => task.completed).length;

    const remaining = tasks.length - completed;

    const progress = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    remainingCount.textContent = remaining;

    totalCount.textContent = `${tasks.length} tasks`;

    progressText.textContent = `${progress}%`;

    progressBar.style.width = `${progress}%`;

}


/* KEYBOARD SHORTCUT */

document.addEventListener("keydown", function(event) {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        taskInput.focus();

    }

    if (event.key === "Escape" &&
        document.activeElement === taskInput) {

        taskInput.blur();

    }

});


/* LIVE INDIAN CLOCK */

function updateLiveClock() {

    const now = new Date();

    const time = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });

    document.getElementById("live-clock").textContent = time;

}

updateLiveClock();

setInterval(updateLiveClock, 1000);


/* CURRENT DATE */

document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).toUpperCase();


/* INITIAL DISPLAY */

renderTasks();
