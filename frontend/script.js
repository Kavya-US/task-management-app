const API_URL = "http://localhost:5000/api/tasks";
const token = localStorage.getItem("token");

// Load tasks when page opens
async function loadTasks() {
    try {
        const response = await fetch(API_URL, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const tasks = await response.json();

        const taskList = document.getElementById("taskList");
        taskList.innerHTML = "";

        if (tasks.length === 0) {
            taskList.innerHTML = "<p>No tasks yet. Add your first task! 🎯</p>";
            return;
        }

        tasks.forEach(task => {
            const taskDiv = document.createElement("div");
            taskDiv.className = "task";

            if (task.completed) {
                taskDiv.classList.add("completed");
            }

            taskDiv.innerHTML = `
                <h3>${task.title}</h3>
                <p>${task.description || "No description"}</p>
                <p>Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No date"}</p>

                <button onclick="completeTask('${task._id}')">
                    ${task.completed ? "Undo" : "Complete"}
                </button>

                <button onclick="editTask('${task._id}')">
                    Edit
                </button>

                <button onclick="deleteTask('${task._id}')">
                    Delete
                </button>
            `;

            taskList.appendChild(taskDiv);
        });

    } catch (error) {
        console.error("Error loading tasks:", error);
    }
}


// Add a new task
async function addTask() {
    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;
    const dueDate = document.getElementById("dueDate").value;

    if (!title) {
        alert("Please enter a task title.");
        return;
    }

    try {
        await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title,
                description,
                dueDate
            })
        });

        document.getElementById("title").value = "";
        document.getElementById("description").value = "";
        document.getElementById("dueDate").value = "";

        loadTasks();

    } catch (error) {
        console.error("Error adding task:", error);
    }
}


// Edit task
async function editTask(id) {
    const newTitle = prompt("Enter the new task title:");

    if (!newTitle) {
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                title: newTitle
            })
        });

        loadTasks();

    } catch (error) {
        console.error("Error editing task:", error);
    }
}


// Complete / Undo task
async function completeTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const task = await response.json();

        await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                completed: !task.completed
            })
        });

        loadTasks();

    } catch (error) {
        console.error("Error updating task:", error);
    }
}


// Delete task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        loadTasks();

    } catch (error) {
        console.error("Error deleting task:", error);
    }
}
// Logout
function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

// Start the application
loadTasks();