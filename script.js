const form = document.getElementById("airdropForm");
const list = document.getElementById("airdropList");
let data = JSON.parse(localStorage.getItem("airdrops")) || [];

function saveData() {
  localStorage.setItem("airdrops", JSON.stringify(data));
  renderData();
}

function renderData() {
  list.innerHTML = "";
  data.forEach((item, index) => {
    const net = (item.reward || 0) - (item.cost || 0);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.project}</td>
      <td>${item.category}</td>
      <td>${item.date}</td>
      <td>${item.status}</td>
      <td>${item.wallet}</td>
      <td><a href="${item.source}" target="_blank">Link</a></td>
      <td>${item.reward || 0}</td>
      <td>${item.cost || 0}</td>
      <td class="${net >= 0 ? 'net-positive' : 'net-negative'}">${net}</td>
      <td>${item.note}</td>
      <td>
        <button onclick="editItem(${index})">Edit</button>
        <button onclick="deleteItem(${index})">Hapus</button>
      </td>
    `;
    list.appendChild(tr);
  });
}

function deleteItem(index) {
  data.splice(index, 1);
  saveData();
}

function editItem(index) {
  const item = data[index];
  document.getElementById("project").value = item.project;
  document.getElementById("category").value = item.category;
  document.getElementById("date").value = item.date;
  document.getElementById("status").value = item.status;
  document.getElementById("wallet").value = item.wallet;
  document.getElementById("source").value = item.source;
  document.getElementById("reward").value = item.reward;
  document.getElementById("cost").value = item.cost;
  document.getElementById("note").value = item.note;
  data.splice(index, 1);
  saveData();
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const item = {
    project: form.project.value,
    category: form.category.value,
    date: form.date.value,
    status: form.status.value,
    wallet: form.wallet.value,
    source: form.source.value,
    reward: parseFloat(form.reward.value) || 0,
    cost: parseFloat(form.cost.value) || 0,
    note: form.note.value
  };
  data.push(item);
  saveData();
  form.reset();
});

renderData();
const form = document.getElementById("airdropForm");
const list = document.getElementById("airdropList");
const monthlySummary = document.getElementById("monthlySummary");
const yearlyStats = document.getElementById("yearlyStats");

let data = JSON.parse(localStorage.getItem("airdrops")) || [];

function saveData() {
  localStorage.setItem("airdrops", JSON.stringify(data));
  renderData();
}

function renderData() {
  list.innerHTML = "";
  const monthly = {};
  let totalReward = 0, totalCost = 0;

  data.forEach((item, index) => {
    const net = (item.reward || 0) - (item.cost || 0);
    const month = item.date.slice(0, 7); // YYYY-MM

    // Hitung bulanan
    if (!monthly[month]) {
      monthly[month] = { reward: 0, cost: 0 };
    }
    monthly[month].reward += item.reward;
    monthly[month].cost += item.cost;

    totalReward += item.reward;
    totalCost += item.cost;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.project}</td>
      <td>${item.category}</td>
      <td>${item.date}</td>
      <td>${item.status}</td>
      <td>${item.wallet}</td>
      <td><a href="${item.source}" target="_blank">Link</a></td>
      <td>${item.reward}</td>
      <td>${item.cost}</td>
      <td class="${net >= 0 ? 'net-positive' : 'net-negative'}">${net}</td>
      <td>${item.note}</td>
      <td>
        <button onclick="editItem(${index})">Edit</button>
        <button onclick="deleteItem(${index})">Hapus</button>
      </td>
    `;
    list.appendChild(tr);
  });

  renderSummary(monthly);
  renderStats(totalReward, totalCost);
  renderChart(monthly);
}

function renderSummary(monthly) {
  monthlySummary.innerHTML = "";
  Object.keys(monthly).sort().forEach(month => {
    const r = monthly[month].reward;
    const c = monthly[month].cost;
    const n = r - c;
    monthlySummary.innerHTML += `
      <tr>
        <td>${month}</td>
        <td>${r.toFixed(2)}</td>
        <td>${c.toFixed(2)}</td>
        <td>${n.toFixed(2)}</td>
      </tr>
    `;
  });
}

function renderStats(totalReward, totalCost) {
  const net = totalReward - totalCost;
  yearlyStats.innerHTML = `
    <p><strong>Total Reward:</strong> $${totalReward.toFixed(2)}</p>
    <p><strong>Total Cost:</strong> $${totalCost.toFixed(2)}</p>
    <p><strong>Total Net Income:</strong> $${net.toFixed(2)}</p>
  `;
}

let chart;

function renderChart(monthly) {
  const labels = Object.keys(monthly).sort();
  const rewardData = labels.map(m => monthly[m].reward);
  const costData = labels.map(m => monthly[m].cost);

  const ctx = document.getElementById("airdropChart").getContext("2d");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Reward ($)",
          data: rewardData,
          backgroundColor: "green",
        },
        {
          label: "Cost ($)",
          data: costData,
          backgroundColor: "red",
        },
      ]
    }
  });
}

function deleteItem(index) {
  data.splice(index, 1);
  saveData();
}

function editItem(index) {
  const item = data[index];
  Object.keys(item).forEach(key => {
    if (form[key]) form[key].value = item[key];
  });
  data.splice(index, 1);
  saveData();
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const item = {
    project: form.project.value,
    category: form.category.value,
    date: form.date.value,
    status: form.status.value,
    wallet: form.wallet.value,
    source: form.source.value,
    reward: parseFloat(form.reward.value) || 0,
    cost: parseFloat(form.cost.value) || 0,
    note: form.note.value,
  };
  data.push(item);
  saveData();
  form.reset();
});

// Fetch airdrop terbaru dari CoinMarketCap API
async function fetchCMC() {
  try {
    const res = await fetch("https://pro-api.coinmarketcap.com/v1/cryptocurrency/airdrops", {
      headers: {
        "X-CMC_PRO_API_KEY": "05b61e29-9e36-41d0-a6c1-39f5f3637cc3"
      }
    });
    const json = await res.json();
    console.log("CMC Airdrop Data:", json);
    // Bisa disimpan atau ditampilkan di UI kalau mau
  } catch (err) {
    console.error("Gagal fetch CMC:", err);
  }
}

fetchCMC();
renderData();