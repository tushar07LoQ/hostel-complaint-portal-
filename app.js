import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD-p0momkkR_LtOXKtAQAeeDZBDTAzU7Vo",
  authDomain: "hostel-complaint-portal-bd565.firebaseapp.com",
  projectId: "hostel-complaint-portal-bd565",
  storageBucket: "hostel-complaint-portal-bd565.firebasestorage.app",
  messagingSenderId: "107214099483",
  appId: "1:107214099483:web:082a271cf4d1d8dc94d4be"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const form = document.getElementById("complaintForm");
const complaintList = document.getElementById("complaintList");

async function loadComplaints() {
  complaintList.innerHTML = "Loading complaints...";

  const q = query(collection(db, "complaints"), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    complaintList.innerHTML = "<p>No complaints yet.</p>";
    return;
  }

  complaintList.innerHTML = "";

  querySnapshot.forEach((complaintDoc) => {
    const data = complaintDoc.data();
    const isResolved = data.status === "Resolved";
    const statusClass = isResolved ? "resolved" : "pending";
    const buttonText = isResolved ? "Mark as Pending" : "Mark as Resolved";

    complaintList.innerHTML += `
      <div class="complaint-item">
        <p><strong>Name:</strong> ${data.studentName}</p>
        <p><strong>Room No:</strong> ${data.roomNo}</p>
        <p><strong>Category:</strong> ${data.category}</p>
        <p><strong>Urgency:</strong> ${data.urgency}</p>
        <p><strong>Description:</strong> ${data.description}</p>
        <p><strong>Status:</strong> <span class="status ${statusClass}">${data.status}</span></p>
        <button onclick="toggleStatus('${complaintDoc.id}', '${data.status}')">${buttonText}</button>
      </div>
    `;
  });
}

window.toggleStatus = async function (id, currentStatus) {
  try {
    const complaintRef = doc(db, "complaints", id);
    const newStatus = currentStatus === "Resolved" ? "Pending" : "Resolved";

    await updateDoc(complaintRef, {
      status: newStatus
    });

    alert("Complaint status updated to " + newStatus);
    loadComplaints();
  } catch (error) {
    console.error("Error updating complaint:", error);
    alert("Error updating complaint: " + error.message);
  }
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const studentName = document.getElementById("studentName").value;
  const roomNo = document.getElementById("roomNo").value;
  const category = document.getElementById("category").value;
  const urgency = document.getElementById("urgency").value;
  const description = document.getElementById("description").value;

  await addDoc(collection(db, "complaints"), {
    studentName,
    roomNo,
    category,
    urgency,
    description,
    status: "Pending",
    createdAt: serverTimestamp()
  });

  form.reset();
  alert("Complaint submitted successfully!");
  loadComplaints();
});

loadComplaints();