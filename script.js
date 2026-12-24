
/* =====================================
   ELEMENTS
===================================== */

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");

const remainingCount = document.getElementById("remaining-count");
const totalCount = document.getElementById("total-count");
const progressBar = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-percent");

const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

const STORAGE_KEY = "todo-list-tasks";

let tasks = loadTasks();
let currentFilter = "all";
let searchTerm = "";


/* =====================================
   LOCAL STORAGE
===================================== */

function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


/* =====================================
   ADD TASK
===================================== */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title.length === 0) {
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        title: title,
        completed: false,
        createdAt: Date.now()
    };

    tasks.unshift(newTask);

    // Clear input immediately
    taskInput.value = "";
    searchInput.value = "";
    searchTerm = "";

    // Show newly added task
    currentFilter = "all";
    updateFilterButtons();

    saveTasks();
    renderTasks();

    // Ready for next task
    taskInput.focus();

});


/* =====================================
   FILTER BUTTONS
===================================== */

function updateFilterButtons() {

    filterButtons.forEach(button => {

        const isActive = button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

    });

}

filterButtons.forEach(button => {

    button.addEventListener("click", function(event) {

        event.preventDefault();

        const selectedFilter = this.dataset.filter;

        if (!["all", "active", "completed"].includes(selectedFilter)) {
            return;
        }

        currentFilter = selectedFilter;

        updateFilterButtons();
        renderTasks();

    });

});


/* =====================================
   SEARCH
===================================== */

searchInput.addEventListener("input", function() {

    searchTerm = this.value.toLowerCase().trim();

    renderTasks();

});


/* =====================================
   TASK CHECKBOX
===================================== */

taskList.addEventListener("change", function(event) {

    if (!event.target.matches(".task-check")) {
        return;
    }

    const taskItem = event.target.closest(".task-item");

    if (!taskItem) return;

    const task = tasks.find(item => item.id === taskItem.dataset.id);

    if (!task) return;

    task.completed = event.target.checked;

    saveTasks();
    renderTasks();

});


/* =====================================
   EDIT AND DELETE
===================================== */

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const taskItem = button.closest(".task-item");

    if (!taskItem) return;

    const id = taskItem.dataset.id;

    if (button.classList.contains("edit-btn")) {
        editTask(id);
    }

    if (button.classList.contains("delete-btn")) {
        deleteTask(id);
    }

});


/* =====================================
   EDIT TASK
===================================== */

function editTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const updatedTitle = prompt("Edit your task:", task.title);

    if (updatedTitle === null) return;

    const cleanTitle = updatedTitle.trim();

    if (!cleanTitle) {
        alert("Task cannot be empty.");
        return;
    }

    task.title = cleanTitle;

    saveTasks();
    renderTasks();

}


/* =====================================
   DELETE TASK
===================================== */

function deleteTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    tasks = tasks.filter(item => item.id !== id);

    saveTasks();
    renderTasks();

}


/* =====================================
   CLEAR COMPLETED
===================================== */

clearCompletedBtn.addEventListener("click", function() {

    const completedCount = tasks.filter(task => task.completed).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmed = confirm(
        `Delete all ${completedCount} completed tasks?`
    );

    if (!confirmed) return;

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();

});


/* =====================================
   FORMAT TASK TIME
===================================== */

function formatTaskTime(timestamp) {

    if (!timestamp) return "Previously added";

    return new Date(timestamp).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });

}


/* =====================================
   DISPLAY TASKS
===================================== */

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
        checkbox.setAttribute("aria-label", "Complete task");


        const details = document.createElement("div");

        details.className = "task-details";


        const taskText = document.createElement("span");

        taskText.className = "task-text";
        taskText.textContent = task.title;


        const taskTime = document.createElement("span");

        taskTime.className = "task-time";
        taskTime.textContent = "ADDED · " + formatTaskTime(task.createdAt);


        details.append(taskText, taskTime);


        const actions = document.createElement("div");

        actions.className = "task-actions";


        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "EDIT";


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "DELETE";


        actions.append(editButton, deleteButton);

        item.append(checkbox, details, actions);

        taskList.appendChild(item);

    });


    // Empty message

    if (filteredTasks.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        if (tasks.length === 0) {
            message.textContent = "No tasks yet. Add your first task.";
        } else {
            message.textContent = "No matching tasks found.";
        }

        taskList.appendChild(message);

    }

    updateStats();

}


/* =====================================
   UPDATE STATISTICS
===================================== */

function updateStats() {

    const completed = tasks.filter(task => task.completed).length;

    const remaining = tasks.length - completed;

    const progress = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    remainingCount.textContent = remaining;

    totalCount.textContent = `${tasks.length} TOTAL TASKS`;

    progressText.textContent = `${progress}%`;

    progressBar.style.width = `${progress}%`;

}


/* =====================================
   KEYBOARD SHORTCUT
===================================== */

document.addEventListener("keydown", function(event) {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();
        taskInput.focus();

    }

    if (
        event.key === "Escape" &&
        document.activeElement === taskInput
    ) {

        taskInput.blur();

    }

});


/* =====================================
   LIVE INDIAN CLOCK
===================================== */

function updateLiveClock() {

    const clock = document.getElementById("live-clock");

    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });

}

updateLiveClock();

setInterval(updateLiveClock, 1000);


/* =====================================
   CURRENT DATE
===================================== */

const dateElement = document.getElementById("today-date");

if (dateElement) {

    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).toUpperCase();

}


/* =====================================
   INITIALIZE
===================================== */

updateFilterButtons();
renderTasks();
