const STORAGE_KEY = "savings_planner_v1";

const defaultState = {
  goal: 0,
  transactions: []
};

let state = loadState();

const goalInput = document.getElementById("goalInput");
const saveGoalBtn = document.getElementById("saveGoalBtn");
const amountInput = document.getElementById("amountInput");
const addTxBtn = document.getElementById("addTxBtn");
const savedAmountEl = document.getElementById("savedAmount");
const goalAmountEl = document.getElementById("goalAmount");
const progressFillEl = document.getElementById("progressFill");
const progressTextEl = document.getElementById("progressText");
const historyListEl = document.getElementById("historyList");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      goal: Number(parsed.goal) || 0,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : []
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSavedTotal() {
  return state.transactions.reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function formatNum(n) {
  return Number(n).toLocaleString("th-TH");
}

function render() {
  const saved = getSavedTotal();
  const goal = state.goal;
  const pct = goal > 0 ? Math.min(100, Math.max(0, Math.round((saved / goal) * 100))) : 0;

  savedAmountEl.textContent = formatNum(saved);
  goalAmountEl.textContent = formatNum(goal);
  progressFillEl.style.width = `${pct}%`;
  progressTextEl.textContent = `ความคืบหน้า ${pct}%`;

  historyListEl.innerHTML = "";
  if (state.transactions.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "ยังไม่มีรายการบันทึก";
    historyListEl.appendChild(empty);
    return;
  }

  state.transactions
    .slice()
    .reverse()
    .forEach((tx) => {
      const li = document.createElement("li");
      const dateSpan = document.createElement("span");
      dateSpan.textContent = tx.date;

      const amtSpan = document.createElement("span");
      const sign = tx.amount >= 0 ? "+" : "";
      amtSpan.textContent = `${sign}${formatNum(tx.amount)} บาท`;
      amtSpan.className = tx.amount >= 0 ? "pos" : "neg";

      li.appendChild(dateSpan);
      li.appendChild(amtSpan);
      historyListEl.appendChild(li);
    });
}

saveGoalBtn.addEventListener("click", () => {
  const val = Number(goalInput.value);
  if (!Number.isFinite(val) || val <= 0) return;
  state.goal = val;
  saveState();
  goalInput.value = "";
  render();
});

addTxBtn.addEventListener("click", () => {
  const val = Number(amountInput.value);
  if (!Number.isFinite(val) || val === 0) return;
  const now = new Date().toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short"
  });
  state.transactions.push({ amount: val, date: now });
  saveState();
  amountInput.value = "";
  render();
});

render();
