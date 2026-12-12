const STORAGE_KEY = "cloudCampusStudents";
const form = document.getElementById("studentForm");
const tableBody = document.getElementById("studentTable");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const formMessage = document.getElementById("formMessage");

let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(student =>
    [student.name, student.roll, student.email, student.department]
      .some(value => value.toLowerCase().includes(query))
  );

  tableBody.innerHTML = "";
  filtered.forEach(student => {
    const row = document.createElement("tr");
    const initials = student.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();

    const nameCell = document.createElement("td");
    const nameWrap = document.createElement("div");
    nameWrap.className = "student-name";
    const avatar = document.createElement("span");
    avatar.className = "student-avatar";
    avatar.textContent = initials;
    const nameText = document.createElement("span");
    nameText.textContent = student.name;
    nameWrap.append(avatar, nameText);
    nameCell.append(nameWrap);

    const rollCell = document.createElement("td");
    rollCell.textContent = student.roll;
    const departmentCell = document.createElement("td");
    departmentCell.textContent = student.department;
    const statusCell = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = "status-pill";
    pill.textContent = "Active";
    statusCell.append(pill);

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteStudent(student.id));
    actionCell.append(deleteButton);

    row.append(nameCell, rollCell, departmentCell, statusCell, actionCell);
    tableBody.append(row);
  });

  emptyState.style.display = filtered.length ? "none" : "block";
  if (!students.length) {
    emptyState.querySelector("strong").textContent = "No students yet";
    emptyState.querySelector("p").textContent = "Add your first student using the form above.";
  } else if (!filtered.length) {
    emptyState.querySelector("strong").textContent = "No matching students";
    emptyState.querySelector("p").textContent = "Try another name, roll number, email, or department.";
  }

  document.getElementById("totalCount").textContent = students.length;
  document.getElementById("activeCount").textContent = students.length;
  document.getElementById("departmentCount").textContent = new Set(students.map(s => s.department)).size;
  document.getElementById("recordSummary").textContent = `Showing ${filtered.length} of ${students.length} records`;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const student = {
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    name: document.getElementById("name").value.trim(),
    roll: document.getElementById("roll").value.trim(),
    email: document.getElementById("email").value.trim(),
    department: document.getElementById("department").value
  };

  if (!student.name || !student.roll || !student.email || !student.department) return;
  if (students.some(s => s.roll.toLowerCase() === student.roll.toLowerCase())) {
    formMessage.textContent = "That roll number already exists.";
    formMessage.style.color = "#d45a62";
    return;
  }

  students.unshift(student);
  saveStudents();
  renderStudents();
  form.reset();
  formMessage.textContent = "Student added successfully!";
  formMessage.style.color = "#27996e";
});

function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;
  students = students.filter(student => student.id !== id);
  saveStudents();
  renderStudents();
  formMessage.textContent = "Student deleted.";
}

searchInput.addEventListener("input", renderStudents);

document.getElementById("exportBtn").addEventListener("click", () => {
  if (!students.length) {
    alert("There are no student records to export yet.");
    return;
  }
  const headers = ["Name", "Roll Number", "Email", "Department"];
  const rows = students.map(s => [s.name, s.roll, s.email, s.department]);
  const csv = [headers, ...rows]
    .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cloud-campus-students.csv";
  link.click();
  URL.revokeObjectURL(url);
});

renderStudents();
