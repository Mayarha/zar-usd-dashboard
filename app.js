// Data source: Frankfurter (free, no API key). Provides daily ECB reference rates.
const API_BASE = "https://api.frankfurter.dev/v1";
const CACHE_KEY = "zar-usd-latest";

const DEFAULT_RANGE = "1M";

const RANGES = {
  "1M": { months: 1 },
  "6M": { months: 6 },
  "1Y": { months: 12 },
  "5Y": { months: 60 },
};

const rateEl = document.getElementById("rate");
const updatedEl = document.getElementById("updated");
const statusEl = document.getElementById("status");
const chartStatusEl = document.getElementById("chart-status");
const canvas = document.getElementById("chart");
const dataStateEl = document.getElementById("data-state");
const rawLatestEl = document.getElementById("raw-latest");
const rawHistoryEl = document.getElementById("raw-history");

let chart = null;

function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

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

function showRate({ rate, date, fetchedAt }) {
  rateEl.textContent = `1 ZAR = ${rate.toFixed(4)} USD`;
  const fetchedText = fetchedAt
    ? new Date(fetchedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
    : "unknown";
  updatedEl.textContent = `Rate date: ${date} · Fetched: ${fetchedText}`;
}

function setDataState(state) {
  const labels = {
    live: "Live fetch",
    cached: "Cached value",
    unavailable: "Unavailable",
  };
  dataStateEl.className = `badge ${state}`;
  dataStateEl.textContent = labels[state];
}

function updateRawLinks(rangeKey) {
  rawLatestEl.href = `${API_BASE}/latest?base=ZAR&symbols=USD`;

  const end = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - RANGES[rangeKey].months);
  rawHistoryEl.href = `${API_BASE}/${toISODate(start)}..${toISODate(end)}?base=ZAR&symbols=USD`;
}

async function fetchHistory(rangeKey) {
  const end = new Date();
  const start = new Date();
  start.setMonth(start.getMonth() - RANGES[rangeKey].months);

  const url = `${API_BASE}/${toISODate(start)}..${toISODate(end)}?base=ZAR&symbols=USD`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data = await response.json();
  if (!data.rates || typeof data.rates !== "object") {
    throw new Error("Unexpected response from rate service");
  }

  // Frankfurter returns { rates: { "YYYY-MM-DD": { USD: number } } }; sort by date.
  const points = Object.keys(data.rates)
    .sort()
    .map((day) => ({ x: day, y: data.rates[day].USD }));
  return points;
}

function drawChart(points) {
  const labels = points.map((p) => p.x);
  const values = points.map((p) => p.y);

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "1 ZAR in USD",
          data: values,
          borderColor: "#0b7a75",
          backgroundColor: "rgba(11, 122, 117, 0.1)",
          fill: true,
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.parsed.y.toFixed(5)} USD`,
          },
        },
      },
      scales: {
        x: { ticks: { maxTicksLimit: 8 } },
        y: {
          ticks: {
            callback: (value) => Number(value).toFixed(4),
          },
        },
      },
    },
  });
}

async function loadChart(rangeKey) {
  chartStatusEl.textContent = "Loading chart…";
  updateRawLinks(rangeKey);
  try {
    const points = await fetchHistory(rangeKey);
    if (points.length === 0) {
      throw new Error("No data returned for this period");
    }
    drawChart(points);
    chartStatusEl.textContent = "";
  } catch (error) {
    console.error(error);
    chartStatusEl.textContent = "Could not load the chart. Check your connection and try again.";
  }
}

function setActiveButton(rangeKey) {
  document.querySelectorAll(".range-buttons button").forEach((button) => {
    button.classList.toggle("active", button.dataset.range === rangeKey);
  });
}

async function init() {
  document.querySelectorAll(".range-buttons button").forEach((button) => {
    button.addEventListener("click", () => {
      const rangeKey = button.dataset.range;
      setActiveButton(rangeKey);
      loadChart(rangeKey);
    });
  });

  loadChart(DEFAULT_RANGE);

  try {
    const latest = await fetchLatestRate();
    const saved = { ...latest, fetchedAt: new Date().toISOString() };
    showRate(saved);
    setDataState("live");
    localStorage.setItem(CACHE_KEY, JSON.stringify(saved));
    statusEl.textContent = "";
  } catch (error) {
    console.error(error);
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      showRate(JSON.parse(cached));
      setDataState("cached");
      statusEl.textContent = "Could not refresh the rate. Showing the last saved value.";
    } else {
      rateEl.textContent = "Rate unavailable";
      setDataState("unavailable");
      statusEl.textContent = "Could not load the rate. Check your connection and try again.";
    }
  }
}

init();
