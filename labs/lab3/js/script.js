"use strict";

let inventory = [
  {
    name: "Starlight Elixir",
    type: "Potion",
    price: 32.5,
    quantity: 8,
    description: "Restores clarity and focus for an hour-long quest.",
  },
  {
    name: "Emberleaf Tonic",
    type: "Potion",
    price: 24.75,
    quantity: 12,
    description: "Gentle heat for cold nights and frostbound travelers.",
  },
  {
    name: "Cedarwind Wand",
    type: "Wand",
    price: 88.0,
    quantity: 4,
    description: "Conducts air magic with a whisper-light flick.",
  },
  {
    name: "Voyager Lute",
    type: "Instrument",
    price: 140.0,
    quantity: 2,
    description: "A polished lute tuned for sonic shielding.",
  },
  {
    name: "Inkbound Codex",
    type: "Scroll",
    price: 58.25,
    quantity: 5,
    description: "A reusable scroll that stores one spell at a time.",
  },
  {
    name: "Aurora Prism",
    type: "Crystal",
    price: 76.4,
    quantity: 3,
    description: "Captures stray light and releases it on command.",
  },
  {
    name: "Harbor Bell",
    type: "Relic",
    price: 64.99,
    quantity: 6,
    description: "Summons safe passage when rung near water.",
  },
  {
    name: "Map of Echoes",
    type: "Relic",
    price: 51.0,
    quantity: 7,
    description: "A chart that redraws itself for hidden routes.",
  },
  {
    name: "Signal Harmonica",
    type: "Instrument",
    price: 39.5,
    quantity: 9,
    description: "Carries coded melodies over long distances.",
  },
  {
    name: "Vellum Atlas",
    type: "Scroll",
    price: 46.0,
    quantity: 4,
    description: "Shows landmarks aligned to your current path.",
  },
];

const ui = {
  inventoryList: document.querySelector("#inventory-list"),
  inventoryEmpty: document.querySelector("#inventory-empty"),
  inventoryTitle: document.querySelector("#inventory-title"),
  message: document.querySelector("#message"),
  totalValue: document.querySelector("#total-value"),
  lastAction: document.querySelector("#last-action"),
  statDistinct: document.querySelector("#stat-distinct"),
  statUnits: document.querySelector("#stat-units"),
  statValue: document.querySelector("#stat-value"),
  categoryView: document.querySelector("#category-view"),
  duplicateView: document.querySelector("#duplicate-view"),
  addForm: document.querySelector("#add-form"),
  addName: document.querySelector("#add-name"),
  addType: document.querySelector("#add-type"),
  addPrice: document.querySelector("#add-price"),
  addQuantity: document.querySelector("#add-quantity"),
  addDescription: document.querySelector("#add-description"),
  removeName: document.querySelector("#remove-name"),
  searchQuery: document.querySelector("#search-query"),
  discountValue: document.querySelector("#discount-value"),
  listBtn: document.querySelector("#list-btn"),
  totalBtn: document.querySelector("#total-btn"),
  groupBtn: document.querySelector("#group-btn"),
  duplicateBtn: document.querySelector("#duplicate-btn"),
  removeBtn: document.querySelector("#remove-btn"),
  searchBtn: document.querySelector("#search-btn"),
  clearSearchBtn: document.querySelector("#clear-search-btn"),
  discountBtn: document.querySelector("#discount-btn"),
};

const normalize = (value) => value.trim().toLowerCase();
const formatCurrency = (value) => `$${value.toFixed(2)}`;
const roundCurrency = (value) => Math.round(value * 100) / 100;

function showMessage(text, tone = "info") {
  ui.message.textContent = text;
  ui.message.classList.remove("is-error", "is-success");

  switch (tone) {
    case "error":
      ui.message.classList.add("is-error");
      break;
    case "success":
      ui.message.classList.add("is-success");
      break;
    default:
      break;
  }
}

function setLastAction(text) {
  ui.lastAction.textContent = text;
}

function updateStats() {
  const totalUnits = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = inventory.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  ui.statDistinct.textContent = inventory.length.toString();
  ui.statUnits.textContent = totalUnits.toString();
  ui.statValue.textContent = formatCurrency(totalValue);
  ui.totalValue.textContent = formatCurrency(totalValue);
}

function getDuplicateNames(items = inventory) {
  const seen = new Set();
  const duplicates = new Set();

  for (const item of items) {
    const key = normalize(item.name);
    if (seen.has(key)) {
      duplicates.add(key);
    } else {
      seen.add(key);
    }
  }

  return duplicates;
}

function renderInventory(items) {
  ui.inventoryList.innerHTML = "";
  const duplicates = getDuplicateNames(inventory);

  if (items.length === 0) {
    ui.inventoryEmpty.hidden = false;
    return;
  }

  ui.inventoryEmpty.hidden = true;

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";

    if (duplicates.has(normalize(item.name))) {
      card.classList.add("is-duplicate");
    }

    const type = document.createElement("span");
    type.className = "card__type";
    type.textContent = item.type;

    const name = document.createElement("h3");
    name.className = "card__name";
    name.textContent = item.name;

    const desc = document.createElement("p");
    desc.className = "card__desc";
    desc.textContent = item.description;

    const meta = document.createElement("div");
    meta.className = "card__meta";
    meta.textContent = `${formatCurrency(item.price)} | Qty ${item.quantity}`;

    const total = document.createElement("div");
    total.className = "card__meta";
    total.textContent = `Value ${formatCurrency(item.price * item.quantity)}`;

    card.append(type, name, desc, meta, total);
    ui.inventoryList.appendChild(card);
  });
}

function listItems() {
  ui.inventoryTitle.textContent = "All items in stock";
  renderInventory(inventory);
  updateStats();
  setLastAction("Displayed full inventory.");
}

function addItem(item) {
  if (!item.name || !item.type || !item.description) {
    throw new Error("Name, type, and description are required.");
  }
  if (!Number.isFinite(item.price) || item.price <= 0) {
    throw new Error("Price must be a positive number.");
  }
  if (!Number.isInteger(item.quantity) || item.quantity < 0) {
    throw new Error("Quantity must be a whole number 0 or higher.");
  }

  inventory.push(item);
  listItems();
  showMessage(`Added ${item.name} to the inventory.`, "success");
  setLastAction(`Added ${item.name}.`);
}

function removeItem(itemName) {
  const found = getItem(itemName);
  if (!found) {
    throw new Error(`No item found with the name "${itemName}".`);
  }

  const nameKey = normalize(itemName);
  inventory = inventory.filter((item) => normalize(item.name) !== nameKey);

  listItems();
  showMessage(`Removed items named ${itemName}.`, "success");
  setLastAction(`Removed ${itemName}.`);
}

function getItem(itemName) {
  const nameKey = normalize(itemName);
  return inventory.find((item) => normalize(item.name) === nameKey) || null;
}

function searchItems(query) {
  const cleaned = normalize(query);
  if (!cleaned) {
    throw new Error("Please enter a search query.");
  }

  const results = inventory.filter((item) => {
    return (
      normalize(item.name).includes(cleaned) ||
      normalize(item.type).includes(cleaned)
    );
  });

  ui.inventoryTitle.textContent = `Search results for "${query}"`;
  renderInventory(results);
  setLastAction(`Searched for "${query}".`);
  showMessage(`Found ${results.length} matching item(s).`, "success");
}

function calculateTotalValue() {
  const total = inventory.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  ui.totalValue.textContent = formatCurrency(total);
  ui.statValue.textContent = formatCurrency(total);
  showMessage("Calculated total inventory value.", "success");
  setLastAction("Calculated inventory value.");
  return total;
}

function groupByCategory() {
  const grouped = new Map();

  for (const item of inventory) {
    if (!grouped.has(item.type)) {
      grouped.set(item.type, []);
    }
    grouped.get(item.type).push(item);
  }

  ui.categoryView.innerHTML = "";

  grouped.forEach((items, type) => {
    const card = document.createElement("div");
    card.className = "category";

    const title = document.createElement("h4");
    title.textContent = `${type} (${items.length})`;

    const list = document.createElement("ul");
    items.forEach((item) => {
      const entry = document.createElement("li");
      entry.textContent = `${item.name} - ${formatCurrency(item.price)}`;
      list.appendChild(entry);
    });

    card.append(title, list);
    ui.categoryView.appendChild(card);
  });

  showMessage("Grouped items by type.", "success");
  setLastAction("Grouped inventory by type.");
  return grouped;
}

function findDuplicates() {
  const duplicates = getDuplicateNames();
  ui.duplicateView.innerHTML = "";

  if (duplicates.size === 0) {
    ui.duplicateView.textContent = "No duplicate item names detected.";
  } else {
    const list = document.createElement("ul");
    const displayNames = new Map();
    inventory.forEach((item) => {
      const key = normalize(item.name);
      if (duplicates.has(key) && !displayNames.has(key)) {
        displayNames.set(key, item.name);
      }
    });

    displayNames.forEach((label) => {
      const entry = document.createElement("li");
      entry.textContent = label;
      list.appendChild(entry);
    });
    ui.duplicateView.appendChild(list);
  }

  renderInventory(inventory);
  showMessage("Duplicate scan complete.", "success");
  setLastAction("Checked for duplicate item names.");
  return duplicates;
}

function applyDiscount(discountPercentage) {
  const percent = Number(discountPercentage);
  if (!Number.isFinite(percent) || percent <= 0 || percent > 90) {
    throw new Error("Discount must be between 1 and 90.");
  }

  inventory = inventory.map((item) => {
    const discounted = roundCurrency(item.price * (1 - percent / 100));
    return { ...item, price: discounted };
  });

  listItems();
  showMessage(`Applied ${percent}% discount to all items.`, "success");
  setLastAction(`Applied ${percent}% discount.`);
}

function handleError(error) {
  showMessage(error.message, "error");
  setLastAction("Action failed.");
}

ui.addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const newItem = {
      name: ui.addName.value.trim(),
      type: ui.addType.value.trim(),
      price: Number(ui.addPrice.value),
      quantity: Number(ui.addQuantity.value),
      description: ui.addDescription.value.trim(),
    };

    addItem(newItem);
    ui.addForm.reset();
  } catch (error) {
    handleError(error);
  }
});

ui.removeBtn.addEventListener("click", () => {
  try {
    const name = ui.removeName.value.trim();
    if (!name) {
      throw new Error("Please enter a name to remove.");
    }
    removeItem(name);
    ui.removeName.value = "";
  } catch (error) {
    handleError(error);
  }
});

ui.searchBtn.addEventListener("click", () => {
  try {
    searchItems(ui.searchQuery.value);
  } catch (error) {
    handleError(error);
  }
});

ui.clearSearchBtn.addEventListener("click", () => {
  ui.searchQuery.value = "";
  listItems();
  showMessage("Search cleared.", "success");
});

ui.discountBtn.addEventListener("click", () => {
  try {
    applyDiscount(ui.discountValue.value);
    ui.discountValue.value = "";
  } catch (error) {
    handleError(error);
  }
});

ui.listBtn.addEventListener("click", () => {
  listItems();
  showMessage("Inventory refreshed.", "success");
});

ui.totalBtn.addEventListener("click", () => {
  calculateTotalValue();
});

ui.groupBtn.addEventListener("click", () => {
  groupByCategory();
});

ui.duplicateBtn.addEventListener("click", () => {
  findDuplicates();
});

listItems();
