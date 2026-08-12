// ========== 水果管理 - 纯前端动态网站 ==========
// 数据持久化在浏览器 localStorage，无需任何后端服务器。

const STORAGE_KEY = "fruits";

// 默认数据（来自 fruit.txt）
const DEFAULT_FRUITS = [
  { id: "banana", name: "香蕉", color: "yellow", emoji: "🍌" },
  { id: "apple", name: "苹果", color: "red", emoji: "🍎" },
];

// 水果名称 -> 表情映射（新增时自动匹配）
const EMOJI_MAP = {
  香蕉: "🍌", 苹果: "🍎", 草莓: "🍓", 橙子: "🍊", 橘子: "🍊",
  柠檬: "🍋", 葡萄: "🍇", 西瓜: "🍉", 樱桃: "🍒", 桃: "🍑",
  芒果: "🥭", 梨: "🍐", 菠萝: "🍍", 猕猴桃: "🥝", 椰子: "🥥",
  蓝莓: "🫐", 火龙果: "🐉", 石榴: "🧡", 荔枝: "🫘", 榴莲: "🫧",
};

// ---------- 数据读写 ----------
function loadFruits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("读取本地数据失败，使用默认数据", e);
  }
  return DEFAULT_FRUITS;
}

function saveFruits(fruits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fruits));
}

function createId() {
  return "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- 界面元素 ----------
const form = document.getElementById("fruit-form");
const nameInput = document.getElementById("fruit-name");
const colorSelect = document.getElementById("fruit-color");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const editingIdInput = document.getElementById("editing-id");
const searchInput = document.getElementById("search-input");
const listEl = document.getElementById("fruit-list");
const emptyEl = document.getElementById("empty-state");
const countEl = document.getElementById("count");
const resetBtn = document.getElementById("reset-btn");
const exportBtn = document.getElementById("export-btn");

let fruits = loadFruits();
let searchText = "";

// ---------- 渲染 ----------
function render() {
  const keyword = searchText.trim().toLowerCase();
  const filtered = fruits.filter((f) => f.name.toLowerCase().includes(keyword));

  listEl.innerHTML = "";
  filtered.forEach((f) => listEl.appendChild(createItem(f)));

  emptyEl.hidden = filtered.length > 0;
  countEl.textContent = `共 ${filtered.length} 种水果`;
}

function createItem(fruit) {
  const li = document.createElement("li");
  li.className = "fruit-item";

  const icon = document.createElement("span");
  icon.className = "fruit-icon";
  icon.textContent = fruit.emoji;

  const name = document.createElement("span");
  name.className = "fruit-name";
  name.textContent = fruit.name;

  const badge = document.createElement("span");
  badge.className = "badge " + fruit.color;
  badge.textContent = colorLabel(fruit.color);

  const actions = document.createElement("div");
  actions.className = "item-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.title = "编辑";
  editBtn.textContent = "✏️";
  editBtn.addEventListener("click", () => startEdit(fruit.id));

  const delBtn = document.createElement("button");
  delBtn.className = "icon-btn";
  delBtn.title = "删除";
  delBtn.textContent = "🗑️";
  delBtn.addEventListener("click", () => deleteFruit(fruit.id));

  actions.append(editBtn, delBtn);
  li.append(icon, name, badge, actions);
  return li;
}

function colorLabel(color) {
  const map = {
    red: "红色", orange: "橙色", yellow: "黄色",
    green: "绿色", purple: "紫色", brown: "棕色",
  };
  return map[color] || color;
}

function pickEmoji(name) {
  for (const [key, emoji] of Object.entries(EMOJI_MAP)) {
    if (name.includes(key)) return emoji;
  }
  return "🍏";
}

// ---------- 增 ----------
function addFruit(name, color) {
  const fruit = {
    id: createId(),
    name: name.trim(),
    color,
    emoji: pickEmoji(name.trim()),
  };
  fruits.push(fruit);
  saveFruits(fruits);
}

// ---------- 改 ----------
function startEdit(id) {
  const fruit = fruits.find((f) => f.id === id);
  if (!fruit) return;
  editingIdInput.value = id;
  nameInput.value = fruit.name;
  colorSelect.value = fruit.color;
  submitBtn.textContent = "保存";
  cancelBtn.hidden = false;
  nameInput.focus();
}

function updateFruit(id, name, color) {
  const fruit = fruits.find((f) => f.id === id);
  if (!fruit) return;
  fruit.name = name.trim();
  fruit.color = color;
  fruit.emoji = pickEmoji(fruit.name);
  saveFruits(fruits);
}

function cancelEdit() {
  editingIdInput.value = "";
  nameInput.value = "";
  submitBtn.textContent = "添加";
  cancelBtn.hidden = true;
}

// ---------- 删 ----------
function deleteFruit(id) {
  fruits = fruits.filter((f) => f.id !== id);
  saveFruits(fruits);
  if (editingIdInput.value === id) cancelEdit();
  render();
}

// ---------- 事件绑定 ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  const color = colorSelect.value;
  const editingId = editingIdInput.value;

  if (editingId) {
    updateFruit(editingId, name, color);
    cancelEdit();
  } else {
    addFruit(name, color);
    nameInput.value = "";
    nameInput.focus();
  }
  render();
});

cancelBtn.addEventListener("click", () => {
  cancelEdit();
  render();
});

searchInput.addEventListener("input", () => {
  searchText = searchInput.value;
  render();
});

resetBtn.addEventListener("click", () => {
  if (!confirm("确定恢复默认数据吗？当前数据将被覆盖。")) return;
  fruits = DEFAULT_FRUITS.map((f) => ({ ...f }));
  saveFruits(fruits);
  cancelEdit();
  render();
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(fruits, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fruits.json";
  a.click();
  URL.revokeObjectURL(url);
});

// 初始渲染
render();
