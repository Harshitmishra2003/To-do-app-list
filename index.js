let currentUser = null;

// Monitor auth state
auth.onAuthStateChanged(user => {
  if (user) {
    currentUser = user;

    // Display user email near logout button
    const emailDisplay = document.getElementById("userEmail");
    if (emailDisplay) {
      emailDisplay.textContent = user.email;
    }

    loadTasks(); // Load tasks for the user
  } else {
    // Redirect to login page if not authenticated
    window.location.href = 'login.html';
  }
});

// Add Task to Firestore
function addTask() {
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;

  if (!title || !currentUser) return;

  const task = {
    title,
    description,
    dueDate,
    priority,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .add(task)
    .then(() => {
      alert("Task added!");
      document.getElementById("taskTitle").value = "";
      document.getElementById("taskDescription").value = "";
      document.getElementById("dueDate").value = "";
      document.getElementById("priority").value = "medium";
      loadTasks();
    })
    .catch(error => {
      console.error("Error adding task: ", error);
    });
}
//delete task funtion   

function deleteTask(taskId) {
  if (!currentUser || !taskId) return;

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .doc(taskId)
    .delete()
    .then(() => {
      loadTasks(); // Refresh after delete
    })
    .catch(error => {
      console.error("Error deleting task: ", error);
    });
}


// Load Tasks for current user
function loadTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  db.collection("users")
    .doc(currentUser.uid)
    .collection("tasks")
    .orderBy("createdAt", "desc")
    .get()
    .then(snapshot => {
      snapshot.forEach(doc => {
        const task = doc.data();

        const li = document.createElement("li");
        li.classList.add(`priority-${task.priority}`);

        const taskText = document.createElement("span");
        taskText.textContent = `${task.title} - ${task.priority}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteTask(doc.id);

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "actions";
        actionsDiv.appendChild(deleteBtn);

        li.appendChild(taskText);
        li.appendChild(actionsDiv);

        list.appendChild(li);
      });
    });
}
// Logout
function logout() {
  auth.signOut().then(() => {
    window.location.href = 'login.html';
  });
}


