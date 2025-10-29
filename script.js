const API_URL = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd";
const tableBody = document.getElementById("cryptoTable");
const errorDiv = document.getElementById("error");
const refreshBtn = document.getElementById("refreshBtn");
const saveBtn = document.getElementById("saveCoins");
const coinSelector = document.getElementById("coinSelector");
const loader = document.getElementById("loader");

let trackedCoins = JSON.parse(localStorage.getItem("trackedCoins")) || ["bitcoin", "ethereum", "dogecoin"];
let page = 1;

// --- Fetch Prices using Promises (every 30s) ---
function fetchPrices() {
  errorDiv.textContent = "";
  return fetch(`${API_URL}&ids=${trackedCoins.join(",")}&page=${page}`)
    .then(res => {
      if (!res.ok) throw new Error("Failed to fetch data");
      return res.json();
    })
    .then(data => {
      displayPrices(data);
    })
    .catch(err => {
      errorDiv.textContent = "⚠️ Network Error: " + err.message;
    });
}

// --- Display Prices in Table ---
function displayPrices(data) {
  data.forEach(coin => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${coin.name} (${coin.symbol.toUpperCase()})</td>
      <td>$${coin.current_price.toLocaleString()}</td>
      <td style="color:${coin.price_change_percentage_24h >= 0 ? 'lime' : 'red'}">
        ${coin.price_change_percentage_24h.toFixed(2)}%
      </td>
      <td>${new Date(coin.last_updated).toLocaleTimeString()}</td>
    `;
    tableBody.appendChild(row);
  });
}

// --- Manual Refresh using Async/Await ---
async function refreshPrices() {
  try {
    errorDiv.textContent = "";
    tableBody.innerHTML = "";
    const res = await fetch(`${API_URL}&ids=${trackedCoins.join(",")}&page=1`);
    if (!res.ok) throw new Error("Failed to refresh");
    const data = await res.json();
    displayPrices(data);
  } catch (err) {
    errorDiv.textContent = "⚠️ " + err.message;
  }
}

// --- Save Selected Coins to localStorage ---
saveBtn.addEventListener("click", () => {
  const selected = Array.from(coinSelector.selectedOptions).map(opt => opt.value);
  if (selected.length > 0) {
    trackedCoins = selected;
    localStorage.setItem("trackedCoins", JSON.stringify(trackedCoins));
    tableBody.innerHTML = "";
    refreshPrices();
  } else {
    alert("Select at least one coin to track!");
  }
});

// --- Auto Refresh Every 30 Seconds using Promises ---
setInterval(fetchPrices, 30000);

// --- Manual Refresh Button ---
refreshBtn.addEventListener("click", refreshPrices);

// --- Infinite Scroll ---
window.addEventListener("scroll", () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 50) {
    loader.style.display = "block";
    setTimeout(() => {
      page++;
      fetchPrices().then(() => (loader.style.display = "none"));
    }, 1000);
  }
});

// --- Initial Load ---
refreshPrices();
