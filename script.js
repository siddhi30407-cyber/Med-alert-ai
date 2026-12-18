const form = document.getElementById("medicineForm");
const medicineList = document.getElementById("medicineList");
const searchInput = document.getElementById("searchInput");

let medicines = JSON.parse(
  localStorage.getItem("medalert_medicines") || "[]"
);

function saveMedicines() {
  localStorage.setItem(
    "medalert_medicines",
    JSON.stringify(medicines)
  );
}

function todayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("medicineName").value.trim();
  const dosage = document.getElementById("dosage").value.trim();
  const time = document.getElementById("medicineTime").value;
  const frequency = document.getElementById("frequency").value;
  const notes = document.getElementById("notes").value.trim();

  if (!name || !dosage || !time) {
    alert("Please fill all required fields.");
    return;
  }

  const medicine = {
    id: Date.now() + Math.random(),
    name,
    dosage,
    time,
    frequency,
    notes,
    takenDates: []
  };

  medicines.push(medicine);

  saveMedicines();
  form.reset();
  displayMedicines();

  alert("Medicine added successfully!");
});

function displayMedicines() {
  const searchText = searchInput.value.toLowerCase();

  const filtered = medicines
    .filter(m => m.name.toLowerCase().includes(searchText))
    .sort((a, b) => a.time.localeCompare(b.time));

  if (filtered.length === 0) {
    medicineList.innerHTML =
      '<p class="empty">No medicines found. Add a medicine above.</p>';
  } else {
    medicineList.innerHTML = filtered.map(medicine => {
      const isTaken = medicine.takenDates.includes(todayDate());

      return `
        <div class="medicine-card">
          <div>
            <h3>💊 ${escapeHTML(medicine.name)}</h3>
            <p><strong>Dosage:</strong> ${escapeHTML(medicine.dosage)}</p>
            <p><strong>Time:</strong> ${escapeHTML(medicine.time)}</p>
            <p><strong>Frequency:</strong> ${escapeHTML(medicine.frequency)}</p>
            ${medicine.notes
              ? `<p><strong>Notes:</strong> ${escapeHTML(medicine.notes)}</p>`
              : ""}
            <p class="${isTaken ? "taken-label" : ""}">
              ${isTaken ? "✓ Taken today" : "● Pending today"}
            </p>
          </div>

          <div class="actions">
            <button
              class="${isTaken ? "pending-btn" : "taken-btn"}"
              onclick="toggleTaken(${medicine.id})">
              ${isTaken ? "Undo Taken" : "Mark Taken"}
            </button>

            <button class="delete-btn"
              onclick="deleteMedicine(${medicine.id})">
              Delete
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  updateStats();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function toggleTaken(id) {
  const medicine = medicines.find(m => m.id === id);
  if (!medicine) return;

  const today = todayDate();

  if (medicine.takenDates.includes(today)) {
    medicine.takenDates = medicine.takenDates.filter(
      date => date !== today
    );
  } else {
    medicine.takenDates.push(today);
  }

  saveMedicines();
  displayMedicines();
}

function deleteMedicine(id) {
  const confirmed = confirm("Delete this medicine?");

  if (!confirmed) return;

  medicines = medicines.filter(m => m.id !== id);

  saveMedicines();
  displayMedicines();
}

function updateStats() {
  const today = todayDate();

  const taken = medicines.filter(m =>
    m.takenDates.includes(today)
  ).length;

  document.getElementById("totalCount").textContent =
    medicines.length;

  document.getElementById("takenCount").textContent = taken;

  document.getElementById("pendingCount").textContent =
    medicines.length - taken;
}

searchInput.addEventListener("input", displayMedicines);

displayMedicines();