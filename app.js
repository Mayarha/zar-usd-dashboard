// Data source: Frankfurter (free, no API key). Provides daily ECB reference rates.
const API_BASE = "https://api.frankfurter.dev/v1";
const CACHE_KEY = "zar-usd-latest";

const rateEl = document.getElementById("rate");
const updatedEl = document.getElementById("updated");
const statusEl = document.getElementById("status");

async function fetchLatestRate() {
  const response = await fetch(`${API_BASE}/latest?base=ZAR&symbols=USD`);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data = await response.json();
  const rate = data.rates && data.rates.USD;
  if (typeof rate !== "number") {
    throw new Error("Unexpected response from rate service");
  }
  return { rate, date: data.date };
}

function showRate({ rate, date }) {
  rateEl.textContent = `1 ZAR = ${rate.toFixed(4)} USD`;
  updatedEl.textContent = `Rate date: ${date}`;
}

async function init() {
  try {
    const latest = await fetchLatestRate();
    showRate(latest);
    localStorage.setItem(CACHE_KEY, JSON.stringify(latest));
    statusEl.textContent = "";
  } catch (error) {
    console.error(error);
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      showRate(JSON.parse(cached));
      statusEl.textContent = "Could not refresh the rate. Showing the last saved value.";
    } else {
      rateEl.textContent = "Rate unavailable";
      statusEl.textContent = "Could not load the rate. Check your connection and try again.";
    }
  }
}

init();
