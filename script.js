const STORAGE_KEY = "bloodconnect_data_v1";

const defaultData = {
  donors: [
    {
      id: 1,
      name: "Amit Sharma",
      age: 24,
      blood: "A+",
      phone: "9876543210",
      city: "Pune",
      lastDonation: "2026-02-12",
      available: "Available"
    },
    {
      id: 2,
      name: "Sneha Patil",
      age: 22,
      blood: "O+",
      phone: "9876501234",
      city: "Mumbai",
      lastDonation: "2026-01-20",
      available: "Available"
    },
    {
      id: 3,
      name: "Rahul Deshmukh",
      age: 29,
      blood: "B+",
      phone: "9123456789",
      city: "Solapur",
      lastDonation: "2025-12-10",
      available: "Unavailable"
    },
    {
      id: 4,
      name: "Priya Jadhav",
      age: 26,
      blood: "AB-",
      phone: "9988776655",
      city: "Nagpur",
      lastDonation: "2026-03-05",
      available: "Available"
    }
  ],

  requests: [
    {
      id: 101,
      patient: "Ramesh Kulkarni",
      blood: "O+",
      units: 2,
      hospital: "City Care Hospital",
      city: "Pune",
      phone: "9000011111",
      emergency: "Urgent",
      status: "Pending"
    }
  ]
};

function getData() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
    return defaultData;
  }

  return JSON.parse(savedData);
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function validatePhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

function compatibleDonors(requiredBlood) {
  const compatibility = {
    "A+": ["A+", "A-", "O+", "O-"],
    "A-": ["A-", "O-"],
    "B+": ["B+", "B-", "O+", "O-"],
    "B-": ["B-", "O-"],
    "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    "AB-": ["A-", "B-", "AB-", "O-"],
    "O+": ["O+", "O-"],
    "O-": ["O-"]
  };

  return compatibility[requiredBlood] || [];
}

function renderStats() {
  const data = getData();

  document.getElementById("totalDonors").textContent = data.donors.length;

  document.getElementById("availableDonors").textContent =
    data.donors.filter(donor => donor.available === "Available").length;

  document.getElementById("totalRequests").textContent = data.requests.length;

  document.getElementById("fulfilledRequests").textContent =
    data.requests.filter(req => req.status === "Fulfilled").length;
}

function renderDonors(donors = null) {
  const data = getData();
  const donorGrid = document.getElementById("donorGrid");
  const list = donors || data.donors;

  donorGrid.innerHTML = "";

  if (list.length === 0) {
    donorGrid.innerHTML = `<div class="empty">No donor found. Try another blood group or city.</div>`;
    return;
  }

  list.forEach(donor => {
    const card = document.createElement("div");
    card.className = "donor-card";

    card.innerHTML = `
      <div class="blood-badge">${donor.blood}</div>
      <h3>${donor.name}</h3>
      <p><strong>Age:</strong> ${donor.age}</p>
      <p><strong>City:</strong> ${donor.city}</p>
      <p><strong>Phone:</strong> ${donor.phone}</p>
      <p><strong>Last Donation:</strong> ${donor.lastDonation || "Not Available"}</p>
      <p>
        <span class="status ${donor.available === "Available" ? "available" : "unavailable"}">
          ${donor.available}
        </span>
      </p>
    `;

    donorGrid.appendChild(card);
  });
}

function renderRequestTable() {
  const data = getData();
  const tbody = document.getElementById("requestTable");

  tbody.innerHTML = "";

  if (data.requests.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">No blood requests available.</td>
      </tr>
    `;
    return;
  }

  data.requests.forEach(req => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${req.patient}</td>
      <td>${req.blood}</td>
      <td>${req.units}</td>
      <td>${req.hospital}</td>
      <td>${req.city}</td>
      <td>${req.emergency}</td>
      <td>${req.status}</td>
      <td>
        ${
          req.status === "Pending"
            ? `<button class="action-btn done-btn" onclick="markRequestFulfilled(${req.id})">Fulfill</button>`
            : `<button class="action-btn delete-btn" onclick="deleteRequest(${req.id})">Delete</button>`
        }
      </td>
    `;

    tbody.appendChild(row);
  });
}

function renderDonorTable() {
  const data = getData();
  const tbody = document.getElementById("donorTable");

  tbody.innerHTML = "";

  if (data.donors.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">No donors registered.</td>
      </tr>
    `;
    return;
  }

  data.donors.forEach(donor => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${donor.name}</td>
      <td>${donor.age}</td>
      <td>${donor.blood}</td>
      <td>${donor.phone}</td>
      <td>${donor.city}</td>
      <td>${donor.available}</td>
      <td>
        <button class="action-btn delete-btn" onclick="deleteDonor(${donor.id})">Delete</button>
      </td>
    `;

    tbody.appendChild(row);
  });
}

function renderBloodChart() {
  const data = getData();
  const chart = document.getElementById("bloodChart");

  const groups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const counts = groups.map(group => {
    return {
      group,
      count: data.donors.filter(donor => donor.blood === group).length
    };
  });

  const maxCount = Math.max(...counts.map(item => item.count), 1);

  chart.innerHTML = "";

  counts.forEach(item => {
    const width = (item.count / maxCount) * 100;

    const row = document.createElement("div");
    row.className = "chart-row";

    row.innerHTML = `
      <strong>${item.group}</strong>
      <div class="bar">
        <span style="width: ${width}%"></span>
      </div>
      <span>${item.count}</span>
    `;

    chart.appendChild(row);
  });
}

function searchDonors() {
  const data = getData();

  const blood = document.getElementById("filterBlood").value;
  const city = document.getElementById("filterCity").value.toLowerCase().trim();
  const availability = document.getElementById("filterAvailability").value;

  let filtered = data.donors;

  if (blood) {
    const allowedBloodGroups = compatibleDonors(blood);
    filtered = filtered.filter(donor => allowedBloodGroups.includes(donor.blood));
  }

  if (city) {
    filtered = filtered.filter(donor => donor.city.toLowerCase().includes(city));
  }

  if (availability) {
    filtered = filtered.filter(donor => donor.available === availability);
  }

  renderDonors(filtered);
}

function resetSearch() {
  document.getElementById("filterBlood").value = "";
  document.getElementById("filterCity").value = "";
  document.getElementById("filterAvailability").value = "";
  renderDonors();
}

function addDonor(event) {
  event.preventDefault();

  const name = document.getElementById("donorName").value.trim();
  const age = Number(document.getElementById("donorAge").value);
  const blood = document.getElementById("donorBlood").value;
  const phone = document.getElementById("donorPhone").value.trim();
  const city = document.getElementById("donorCity").value.trim();
  const lastDonation = document.getElementById("lastDonation").value;
  const available = document.getElementById("donorAvailable").value;

  if (age < 18 || age > 65) {
    showToast("Donor age must be between 18 and 65.");
    return;
  }

  if (!validatePhone(phone)) {
    showToast("Enter valid 10 digit Indian mobile number.");
    return;
  }

  const data = getData();

  const phoneExists = data.donors.some(donor => donor.phone === phone);

  if (phoneExists) {
    showToast("This mobile number is already registered.");
    return;
  }

  const newDonor = {
    id: Date.now(),
    name,
    age,
    blood,
    phone,
    city,
    lastDonation,
    available
  };

  data.donors.push(newDonor);
  saveData(data);

  document.getElementById("donorForm").reset();

  refreshUI();
  showToast("Donor registered successfully!");
}

function addRequest(event) {
  event.preventDefault();

  const patient = document.getElementById("patientName").value.trim();
  const blood = document.getElementById("requestBlood").value;
  const units = Number(document.getElementById("bloodUnits").value);
  const hospital = document.getElementById("hospitalName").value.trim();
  const city = document.getElementById("requestCity").value.trim();
  const phone = document.getElementById("requestPhone").value.trim();
  const emergency = document.getElementById("emergencyLevel").value;

  if (!validatePhone(phone)) {
    showToast("Enter valid 10 digit Indian mobile number.");
    return;
  }

  if (units < 1) {
    showToast("Blood units must be at least 1.");
    return;
  }

  const data = getData();

  const newRequest = {
    id: Date.now(),
    patient,
    blood,
    units,
    hospital,
    city,
    phone,
    emergency,
    status: "Pending"
  };

  data.requests.unshift(newRequest);
  saveData(data);

  document.getElementById("requestForm").reset();

  refreshUI();
  showToast("Blood request submitted successfully!");
}

function deleteDonor(id) {
  const confirmDelete = confirm("Are you sure you want to delete this donor?");

  if (!confirmDelete) return;

  const data = getData();
  data.donors = data.donors.filter(donor => donor.id !== id);
  saveData(data);

  refreshUI();
  showToast("Donor deleted successfully.");
}

function deleteRequest(id) {
  const confirmDelete = confirm("Are you sure you want to delete this request?");

  if (!confirmDelete) return;

  const data = getData();
  data.requests = data.requests.filter(req => req.id !== id);
  saveData(data);

  refreshUI();
  showToast("Request deleted successfully.");
}

function markRequestFulfilled(id) {
  const data = getData();

  data.requests = data.requests.map(req => {
    if (req.id === id) {
      return {
        ...req,
        status: "Fulfilled"
      };
    }
    return req;
  });

  saveData(data);
  refreshUI();
  showToast("Request marked as fulfilled.");
}

function convertToCSV(items) {
  if (items.length === 0) {
    return "";
  }

  const headers = Object.keys(items[0]);
  const rows = items.map(item =>
    headers.map(header => `"${item[header]}"`).join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

function downloadCSV(filename, csvData) {
  if (!csvData) {
    showToast("No data available to export.");
    return;
  }

  const blob = new Blob([csvData], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

function exportDonors() {
  const data = getData();
  const csv = convertToCSV(data.donors);
  downloadCSV("bloodconnect_donors.csv", csv);
}

function exportRequests() {
  const data = getData();
  const csv = convertToCSV(data.requests);
  downloadCSV("bloodconnect_requests.csv", csv);
}

function resetDemoData() {
  const confirmReset = confirm("This will reset all data to demo data. Continue?");

  if (!confirmReset) return;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
  refreshUI();
  showToast("Demo data restored.");
}

function toggleTheme() {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("bloodconnect_theme", isDark ? "dark" : "light");

  document.getElementById("themeBtn").textContent = isDark ? "☀️" : "🌙";
}

function loadTheme() {
  const theme = localStorage.getItem("bloodconnect_theme");

  if (theme === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeBtn").textContent = "☀️";
  }
}

function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("active");
}

function closeMenuOnClick() {
  document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
      document.getElementById("navLinks").classList.remove("active");
    });
  });
}

function refreshUI() {
  renderStats();
  renderDonors();
  renderRequestTable();
  renderDonorTable();
  renderBloodChart();
}

document.getElementById("donorForm").addEventListener("submit", addDonor);
document.getElementById("requestForm").addEventListener("submit", addRequest);
document.getElementById("searchBtn").addEventListener("click", searchDonors);
document.getElementById("resetBtn").addEventListener("click", resetSearch);
document.getElementById("exportDonorsBtn").addEventListener("click", exportDonors);
document.getElementById("exportRequestsBtn").addEventListener("click", exportRequests);
document.getElementById("clearDataBtn").addEventListener("click", resetDemoData);
document.getElementById("themeBtn").addEventListener("click", toggleTheme);
document.getElementById("menuBtn").addEventListener("click", toggleMenu);

loadTheme();
closeMenuOnClick();
refreshUI();