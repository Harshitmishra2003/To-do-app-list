// ==== 🔥 Firebase Setup ====
const auth = firebase.auth();
const db = firebase.firestore();
let currentUser = null;

// ==== 🔐 Auth State Observer ====
auth.onAuthStateChanged(user => {
  const authContainer = document.getElementById("auth-container");
  const todoContainer = document.getElementById("todo-container");

  if (user) {
    currentUser = user;
    if (authContainer) authContainer.style.display = "none";
    if (todoContainer) todoContainer.style.display = "block";
    loadTasks();
  } else {
    currentUser = null;
    if (authContainer) authContainer.style.display = "block";
    if (todoContainer) todoContainer.style.display = "none";

    // If on dashboard, redirect unauthenticated users to login
    if (window.location.pathname.includes("dashboard") || window.location.pathname.includes("todo")) {
      window.location.href = "login.html";
    }
  }
});


// ==== ✅ LOGIN ====
function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  auth.signInWithEmailAndPassword(email, password)
    .catch(err => alert("Login Error: " + err.message));
}


// ==== ✅ SIGNUP ====
function signup() {
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    return alert("Please fill in all fields.");
  }

  if (password !== confirmPassword) {
    return alert("Passwords do not match.");
  }

  auth.createUserWithEmailAndPassword(email, password)
    .then(userCredential => {
      const user = userCredential.user;
      return db.collection("users").doc(user.uid).set({
        firstName,
        lastName,
        email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    })
    .then(() => {
      alert("Account created successfully!");
      window.location.href = "dashboard.html";
    })
    .catch(error => {
      alert("Signup Error: " + error.message);
    });
}


// ==== ➕ ADD TASK ====
function addTask() {
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;

  if (!title) {
    return alert("Task title is required.");
  }

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .add({
      title,
      description,
      dueDate,
      priority,
      completed: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => {
      document.getElementById("taskTitle").value = "";
      document.getElementById("taskDescription").value = "";
      document.getElementById("dueDate").value = "";
      document.getElementById("priority").value = "medium";
      loadTasks(); // Refresh list
    })
    .catch(error => {
      alert("Error adding task: " + error.message);
    });
}


// ==== 📋 LOAD TASKS ====
function loadTasks() {
  const taskList = document.getElementById("taskList");
  if (!taskList) return;

  taskList.innerHTML = "";

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .orderBy("createdAt", "desc")
    .get()
    .then(snapshot => {
      snapshot.forEach(doc => {
        const task = doc.data();

        const li = document.createElement("li");
        li.className = task.completed ? "completed" : "";
        li.innerHTML = `
          <strong>${task.title}</strong> (${task.priority})
          <br>${task.description || ""}
          <br>Due: ${task.dueDate || "No date"}
        `;

        // Checkbox to mark complete
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.onchange = () => {
          db.collection("users").doc(currentUser.uid)
            .collection("tasks").doc(doc.id)
            .update({ completed: checkbox.checked })
            .then(loadTasks);
        };

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => {
          db.collection("users").doc(currentUser.uid)
            .collection("tasks").doc(doc.id)
            .delete()
            .then(loadTasks);
        };

        const actions = document.createElement("div");
        actions.className = "actions";
        actions.appendChild(checkbox);
        actions.appendChild(deleteBtn);

        li.appendChild(actions);
        taskList.appendChild(li);
      });
    })
    .catch(error => console.error("Error loading tasks:", error));
}


// ==== 🚪 LOGOUT ====
function logout() {
  auth.signOut().then(() => {
    window.location.href = "login.html";
  });
}



// updated 


// Auth state observer: redirect if not logged in
auth.onAuthStateChanged(user => {
  if (user) {
    currentUser = user;
    setupTaskListener(); // realtime listener
  } else {
    window.location.href = "login.html";
  }
});

// Add a new task
function addTask() {
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;

  if (!title) {
    return alert("Please enter a task title.");
  }

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .add({
      title,
      description,
      dueDate,
      priority,
      completed: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => clearTaskInputs())
    .catch(err => alert("Error adding task: " + err.message));
}

function clearTaskInputs() {
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDescription").value = "";
  document.getElementById("dueDate").value = "";
  document.getElementById("priority").value = "medium";
}

// Setup real-time listener for tasks
function setupTaskListener() {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "<li>Loading tasks...</li>";

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .orderBy("createdAt", "desc")
    .onSnapshot(snapshot => {
      taskList.innerHTML = ""; // clear list

      if (snapshot.empty) {
        taskList.innerHTML = "<li>No tasks yet.</li>";
        return;
      }

      snapshot.forEach(doc => {
        const task = doc.data();
        const li = document.createElement("li");
        li.setAttribute("data-id", doc.id);

        // Checkbox to mark complete
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.onchange = () => toggleCompleted(doc.id, checkbox.checked);

        // Title (editable)
        const titleSpan = document.createElement("span");
        titleSpan.textContent = task.title;
        titleSpan.contentEditable = true;
        titleSpan.className = task.completed ? "completed" : "";
        titleSpan.onblur = () => editTaskField(doc.id, "title", titleSpan.textContent.trim());

        // Description (editable)
        const descSpan = document.createElement("span");
        descSpan.textContent = task.description || "";
        descSpan.contentEditable = true;
        descSpan.className = task.completed ? "completed" : "";
        descSpan.onblur = () => editTaskField(doc.id, "description", descSpan.textContent.trim());

        // Due Date (editable)
        const dueDateInput = document.createElement("input");
        dueDateInput.type = "date";
        dueDateInput.value = task.dueDate || "";
        dueDateInput.onchange = () => editTaskField(doc.id, "dueDate", dueDateInput.value);

        // Priority (editable)
        const prioritySelect = document.createElement("select");
        ["low", "medium", "high"].forEach(level => {
          const option = document.createElement("option");
          option.value = level;
          option.textContent = level.charAt(0).toUpperCase() + level.slice(1);
          if (task.priority === level) option.selected = true;
          prioritySelect.appendChild(option);
        });
        prioritySelect.onchange = () => editTaskField(doc.id, "priority", prioritySelect.value);

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deleteTask(doc.id);

        // Append all to li
        li.appendChild(checkbox);
        li.appendChild(titleSpan);
        li.appendChild(document.createElement("br"));
        li.appendChild(descSpan);
        li.appendChild(document.createElement("br"));
        li.appendChild(document.createTextNode("Due: "));
        li.appendChild(dueDateInput);
        li.appendChild(document.createTextNode(" Priority: "));
        li.appendChild(prioritySelect);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
      });
    }, err => {
      alert("Failed to load tasks: " + err.message);
    });
}

// Toggle completed state
function toggleCompleted(taskId, isCompleted) {
  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .doc(taskId)
    .update({ completed: isCompleted })
    .catch(err => alert("Failed to update task: " + err.message));
}

// Edit task field (title, description, dueDate, priority)
function editTaskField(taskId, field, value) {
  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .doc(taskId)
    .update({ [field]: value })
    .catch(err => alert("Failed to update task: " + err.message));
}

// Delete task
function deleteTask(taskId) {
  if (!confirm("Delete this task?")) return;
  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .doc(taskId)
    .delete()
    .catch(err => alert("Failed to delete task: " + err.message));
}

// Logout function
function logout() {
  auth.signOut()
    .then(() => {
      window.location.href = "login.html";
    });
}
