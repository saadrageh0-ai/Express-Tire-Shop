let inventory = [];
let neededTires = [];

//--- Head ---// 
////--- Title + Date ---//
let intro = document.createElement("div");
intro.className = "intro";
document.body.append(intro);

let title = document.createElement("h1");
title.className = "title";
title.textContent = "Express Tire Shop Inventory";
intro.append(title);

let dayOfTheWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

let currentDate = new Date();

let todayDate = document.createElement("h3");
todayDate.className = "date";
intro.append(todayDate);

let shopLocation = "westMemphis";

let locationSelect = document.createElement("select");
locationSelect.className = "location-select";
intro.append(locationSelect);

let wmOption = document.createElement("option");
wmOption.value = "westMemphis";
wmOption.textContent = "West Memphis";
locationSelect.append(wmOption);

let marionOption = document.createElement("option");
marionOption.value = "marion";
marionOption.textContent = "Marion";
locationSelect.append(marionOption);

locationSelect.addEventListener("change", function () {
  shopLocation = locationSelect.value;
  loadLists();
})

let logoutBtn = document.createElement("a");
logoutBtn.className = "logout-btn";
logoutBtn.href = "/logout";
logoutBtn.textContent = "Log out";
intro.append(logoutBtn);

function renderDate() {
  let dayName = dayOfTheWeek[currentDate.getDay()];
  let dateString = currentDate.toLocaleDateString();
  todayDate.textContent = `${dayName} ${dateString}`
};

renderDate();

//-- Menu --//
let menu = document.createElement("div");
menu.className = "menu";
document.body.append(menu);

let plusBtn = document.createElement("input");
plusBtn.className = "plus-btn";
plusBtn.value = "+";
plusBtn.type = "button";
menu.append(plusBtn);

let menuChoices = document.createElement("div");
menuChoices.className = "menu-choices";
menuChoices.hidden = true;
menu.append(menuChoices);

plusBtn.addEventListener("click", function () {
  menuChoices.hidden = !menuChoices.hidden;
});

let addChoice = document.createElement("input");
addChoice.className = "add-choices";
addChoice.value = "Add";
addChoice.type = "button";
menuChoices.append(addChoice);


addChoice.addEventListener("click", function () {
  addSection.hidden = !addSection.hidden
});

let searchChoice = document.createElement("input");
searchChoice.className = "seaarch-choices";
searchChoice.value = "Search";
searchChoice.type = "button";
menuChoices.append(searchChoice);

searchChoice.addEventListener("click", function () {
  searchSection.hidden = !searchSection.hidden;
});

let sellChoice = document.createElement("input");
sellChoice.className = "sell-choices";
sellChoice.value = "Sell";
sellChoice.type = "button";
menuChoices.append(sellChoice);

sellChoice.addEventListener("click", function () {
  sellSection.hidden = !sellSection.hidden;
});

let neededChoice = document.createElement("input");
neededChoice.className = "needed-choices";
neededChoice.value = "Need";
neededChoice.type = "button";
menuChoices.append(neededChoice);

neededChoice.addEventListener("click", function () {
  neededSection.hidden = !neededSection.hidden;
});

//-- Inventory --//
let inventorySection = document.createElement("div");
inventorySection.className = "inventory-section";
document.body.append(inventorySection);

let inventoryTitle = document.createElement("h2");
inventoryTitle.className = "inventory";
inventoryTitle.textContent = "Inventory";
inventorySection.append(inventoryTitle);

let newTitle = document.createElement("h3");
newTitle.className = "new-title";
newTitle.textContent = "New Tires";
inventorySection.append(newTitle);

let totalNew = document.createElement("p");
totalNew.className = "total-new";
inventorySection.append(totalNew);

let totalUsed = document.createElement("p");
totalUsed.className = "total-used";

function renderTotal() {
  let count = 0;
  let usedCount = 0;

  for (let tire of inventory) {
    if (tire.condition === "New") {
      count = count + tire.quantity;
    } else if (tire.condition === "Used") {
      usedCount = usedCount + tire.quantity;
    }
  }
  totalNew.textContent = "Total number of new tires: " + count
  totalUsed.textContent = "Total number of used tires: " + usedCount;
}

//-- Add to the Inventory --//
let addSection = document.createElement("div");
addSection.className = "add-section";
document.body.append(addSection);

addSection.hidden = true;

let addLabel = document.createElement("h3");
addLabel.className = "add-label";
addLabel.textContent = "Add Tires";
addSection.append(addLabel);

let addName = document.createElement("input");
addName.className = "add-input";
addName.type = "text";
addName.placeholder = "Name of Brand";
addSection.append(addName);

let addSize = document.createElement("input");
addSize.className = "add-size";
addSize.type = "text";
addSize.placeholder = "P225/45R18";
addSection.append(addSize);

let addQuantity = document.createElement("input");
addQuantity.className = "add-quantity";
addQuantity.type = "number";
addQuantity.placeholder = "Number of Tires";
addQuantity.min = 0;
addSection.append(addQuantity);

let addType = document.createElement("select");
addType.className = "add-type";
addType.value = "New";
addSection.append(addType);

let newTires = document.createElement("option");
newTires.textContent = "New";
newTires.value = "New";
addType.append(newTires);

let usedTires = document.createElement("option");
usedTires.textContent = "Used";
usedTires.value = "Used"
addType.append(usedTires);

let addPrice = document.createElement("input");
addPrice.className = "price";
addPrice.type = "number";
addPrice.placeholder = "Cost of Tire";
addPrice.min = 0;
addSection.append(addPrice);

addPrice.hidden = "";

addType.addEventListener("input", function () {
  addPrice.hidden = addType.value === usedTires.textContent;
});

let addBtn = document.createElement("input");
addBtn.className = "add";
addBtn.value = "Add";
addBtn.type = "button";
addSection.append(addBtn);

let addMsg = document.createElement("p");
addMsg.className = "add-msg";
addSection.append(addMsg);

// Column names above each table
function makeTableHead(labels) {
  let head = document.createElement("div");
  head.className = "table-head";
  for (let label of labels) {
    let cell = document.createElement("span");
    cell.textContent = label;
    head.append(cell);
  }
  return head;
}

inventorySection.append(makeTableHead(["Size", "Brand", "Qty", "Price", ""]));

let addList = document.createElement("ol");
addList.className = "add-list";
inventorySection.append(addList);

let usedTitle = document.createElement("h3");
usedTitle.className = "used-title";
usedTitle.textContent = "Used Tires";
inventorySection.append(usedTitle);

inventorySection.append(totalUsed);

inventorySection.append(makeTableHead(["Size", "Brand", "Qty", "", ""]));

let usedList = document.createElement("ol");
usedList.className = "used-list";
inventorySection.append(usedList);

let editIndex = null;
let editItem = null;

function renderItem(list) {
  let index = inventory.length;

  let itemsList = document.createElement("li");
  itemsList.className = "items-list";

  let deleteBtn = document.createElement("input");
  deleteBtn.className = "delete-btn";
  deleteBtn.type = "button";
  deleteBtn.value = "🗑";

  deleteBtn.addEventListener("click", function () {
    fetch("/api/" + shopLocation + "/inventory/" + list.id, {
      method: "DELETE"
    })
      .then(function () {
        inventory = inventory.filter(function (tire) {
          return tire.id !== list.id
        });
        updatedSellOption();
        itemsList.remove();
      })
  });

  let editBtn = document.createElement("input");
  editBtn.className = "edit-btn";
  editBtn.type = "button";
  editBtn.value = "✎";
  
  editBtn.addEventListener("click", function () {
    editItem = itemsList;
    addSection.hidden = false;

    addName.value = list.brand;
    addSize.value = list.size;
    addQuantity.value = list.quantity;
    addType.value = list.condition;
    addPrice.value = list.price;

    editIndex = list.id;
    addPrice.hidden = addType.value === usedTires.textContent;
  });

  let name = document.createElement("div");
  name.className = "tire-name";
  name.textContent = list.brand;

  let details = document.createElement("div");
  details.className = "tire-details";

  let chips = [list.size, String(list.quantity), list.condition];
  for (let text of chips) {
    let chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = text;
    if (text === list.condition) {
      chip.classList.add("chip-" + list.condition.toLowerCase());
    }
    if (text === list.size) {
      chip.classList.add("chip-size");
    }
    if (text === String(list.quantity)) {
      chip.classList.add("chip-qty");
    }
    details.append(chip);
  }

  itemsList.append(name);
  itemsList.append(details);

  if (list.condition === "New") {
    let price = document.createElement("div");
    price.className = "tire-price";
    price.textContent = `$${list.price}`;
    itemsList.append(price);
  }

  let buttons = document.createElement("div");
  buttons.className = "item-buttons";
  buttons.append(deleteBtn);
  buttons.append(editBtn);

  if (list.condition === "New") {
    addList.append(itemsList);
  } else {
    usedList.append(itemsList);
  }
  itemsList.append(buttons);

}

addBtn.addEventListener("click", function () {
  list = {
    brand: addName.value,
    size: addSize.value,
    quantity: Number(addQuantity.value),
    condition: addType.value,
  }

  if (addName.value.trim() === "") {
    alert("Please entry valid brand name");
    return;
  }
  if (addSize.value === "") {
    alert("Please entry valid size");
    return;
  }

  if (addQuantity.value <= 0) {
    alert("Please entry valid number");
    return;
  }

  if (addType.value === "") {
    alert("Please choose tire condition");
    return;
  }

  if (list.condition === "New") {
    if (addPrice.value <= 0) {
      alert("Please entry valid price");
      return;
    }
    list.price = Number(addPrice.value);
  }

  if (editIndex === null) {
    fetch("/api/" + shopLocation + "/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(list)
    })
      .then(function () {
        return fetch("/api/" + shopLocation + "/inventory");     // ask for the updated list
      })
      .then(function (response) {
        return response.json();
      })
      .then(function (tires) {
        inventory = tires;
        addList.textContent = "";
        usedList.textContent = "";           // clear the list on the page
        for (let tire of inventory) {
          renderItem(tire);                 // draw it again from the server's data
        }
        updatedSellOption();
      });
  } else {
    fetch("/api/" + shopLocation + "/inventory/" + editIndex, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(list)
    })
      .then(function () {
        return fetch("/api/" + shopLocation + "/inventory/");
      })
      .then(function (response) {
        return response.json();
      })
      .then(function (tires) {
        inventory = tires;
        addList.textContent = "";
        usedList.textContent = "";
        for (let tires of inventory) {
          renderItem(tires);
        }
        updatedSellOption();
      });
    editIndex = null;
    editItem = null;
  }

  addMsg.textContent = `Brand: ${list.brand} | Size: ${list.size} | Number: ${list.quantity} | Condition: ${list.condition}`;

  if (list.condition === "New") {
    addMsg.textContent += ` | Price: $${list.price}`;
  }

  addMsg.textContent += ` was added to the inventory`;

  setTimeout(function () {
    addMsg.textContent = ""
  }, 3000)

  addName.value = "";
  addSize.value = "";
  addQuantity.value = "";
  addPrice.value = "";
  addName.focus();
})

for (let tire of inventory) {
  renderItem(tire);
};

//-- Search Section --//
let searchSection = document.createElement("div");
searchSection.className = "search-section";
document.body.append(searchSection);

searchSection.hidden = true;

let searchTitle = document.createElement("h3");
searchTitle.className = "seach-title";
searchTitle.textContent = "Search Section"
searchSection.append(searchTitle);

let search = document.createElement("input");
search.className = "search";
search.type = "text";
search.placeholder = "Search for Tire"
searchSection.append(search);


// Column names above the results (hidden until something is found)
let searchHead = makeTableHead(["Size", "Brand", "Qty", "Price"]);
searchHead.hidden = true;
searchSection.append(searchHead);

let searchResults = document.createElement("ul");
searchResults.className = "search-results";
searchSection.append(searchResults);

// One tire = one table row: size, brand, qty, price, New/Used
// (used by both Search and Sell)
function makeTireRow(tire) {
  let row = document.createElement("li");
  row.className = "items-list search-row";

  let size = document.createElement("span");
  size.className = "chip chip-size";
  size.textContent = tire.size;

  let name = document.createElement("div");
  name.className = "tire-name";
  name.textContent = tire.brand;

  let qty = document.createElement("span");
  qty.className = "chip chip-qty";
  qty.textContent = tire.quantity;

  let price = document.createElement("div");
  price.className = "tire-price";
  if (tire.condition === "New") {
    price.textContent = `$${tire.price}`;
  }

  let condition = document.createElement("span");
  condition.className = "chip chip-" + tire.condition.toLowerCase();
  condition.textContent = tire.condition;

  row.append(size, name, qty, price, condition);
  return row;
}

// Does this tire match what was typed? (words in any order, 2255018 finds 225/50R18)
function tireMatches(tire, text) {
  let words = text.toLowerCase().trim().split(" ");
  let sizeNumbers = tire.size.replace(/[^0-9]/g, "");
  let allInfo = (tire.brand + " " + tire.size + " " + tire.condition + " " + sizeNumbers).toLowerCase();
  return words.every(word => allInfo.includes(word));
}

search.addEventListener("input", function () {
  let text = search.value.toLowerCase().trim();
  searchResults.textContent = "";
  searchHead.hidden = true;

  if (text === "") return;

  for (let tire of inventory) {
    if (tireMatches(tire, text)) {
      searchResults.append(makeTireRow(tire));
      searchHead.hidden = false;
    }
  }
  if (searchResults.children.length === 0) {
    let noTire = document.createElement("li");
    noTire.className = "no-tire";
    noTire.textContent = `No Tire Found`;
    searchResults.append(noTire);
  }
})

//-- Sell Section --//
let sellSection = document.createElement("div");
sellSection.className = "sell-section";
document.body.append(sellSection);

sellSection.hidden = true;

let sellTitle = document.createElement("h3");
sellTitle.className = "sell-title";
sellTitle.textContent = "Sell Tires";
sellSection.append(sellTitle);

let filterSell = document.createElement("input");
filterSell.className = "filter-sell";
filterSell.type = "text";
filterSell.placeholder = "Find the tire (size or brand)";
sellSection.append(filterSell);

filterSell.addEventListener("input", updatedSellOption);

let sellHint = document.createElement("p");
sellHint.className = "sell-hint";
sellHint.textContent = "Tap the tire you are selling:";
sellSection.append(sellHint);

// Same table as Search: tap a row to pick that tire
let sellHead = makeTableHead(["Size", "Brand", "Qty", "Price"]);
sellSection.append(sellHead);

let sellRows = document.createElement("ul");
sellRows.className = "search-results sell-rows";
sellSection.append(sellRows);

let selectedSellId = null;

function updatedSellOption() {
  let filter = filterSell.value.toLowerCase().trim();
  sellRows.textContent = "";

  // The picked tire might be gone (sold out, deleted, other location)
  let stillThere = inventory.some(function (tire) {
    return tire.id === selectedSellId;
  });
  if (!stillThere) {
    selectedSellId = null;
  }

  for (let tire of inventory) {
    if (filter === "" || tireMatches(tire, filter)) {
      let row = makeTireRow(tire);
      if (tire.id === selectedSellId) {
        row.classList.add("selected");
      }
      row.addEventListener("click", function () {
        selectedSellId = tire.id;
        updatedSellOption();
        sellInput.focus();
      });
      sellRows.append(row);
    }
  }

  sellHead.hidden = sellRows.children.length === 0;
  if (sellRows.children.length === 0) {
    let noTire = document.createElement("li");
    noTire.className = "no-tire";
    noTire.textContent = "No Tires Found";
    sellRows.append(noTire);
  }
  renderTotal();
}
updatedSellOption();


let sellInput = document.createElement("input");
sellInput.className = "sell-input";
sellInput.placeholder = "Number to sell";
sellInput.type = "number";
sellInput.min = 1;
sellSection.append(sellInput);


let sellBtn = document.createElement("input");
sellBtn.className = "sell-btn";
sellBtn.type = "button";
sellBtn.value = "Sell";
sellSection.append(sellBtn);

let sellMsg = document.createElement("p");
sellMsg.className = "sell-msg";
sellSection.append(sellMsg);

sellInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    sellBtn.click();
  }
});

sellBtn.addEventListener("click", function () {
  let amount = Number(sellInput.value);

  if (selectedSellId === null) {
    alert("Tap the tire you are selling first");
    return;
  }
  if (amount <= 0) {
    alert("Please enter how many tires you sold");
    return;
  }

  fetch("/api/" + shopLocation + "/inventory/" + selectedSellId + "/sell", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amount })
  })
    .then(function (response) {
      if (!response.ok) {
        alert("Not enough tires to sell");
        return;
      }
      sellMsg.textContent = "Sold " + amount + " — added to Needed and to this month's sales";
      setTimeout(function () {
        sellMsg.textContent = "";
      }, 3000);
      sellInput.value = "";
      loadLists();      // redraw inventory, needed list and sales
    });
});

//-- Sold This Month --//
let salesTitle = document.createElement("h3");
salesTitle.className = "sales-title";
sellSection.append(salesTitle);

let salesSummary = document.createElement("p");
salesSummary.className = "sales-summary";
sellSection.append(salesSummary);

let salesHead = makeTableHead(["Date", "Tire", "Sold", "Total"]);
salesHead.classList.add("sales-head");
sellSection.append(salesHead);

let salesList = document.createElement("ul");
salesList.className = "search-results sales-list";
sellSection.append(salesList);

let sales = [];

function renderSales() {
  let monthName = new Date().toLocaleDateString("en-US", { month: "long" });
  salesTitle.textContent = "Sold in " + monthName;
  salesList.textContent = "";

  let tireCount = 0;
  let money = 0;

  for (let sale of sales) {
    tireCount = tireCount + sale.amount;
    if (sale.total) {
      money = money + sale.total;
    }

    let row = document.createElement("li");
    row.className = "items-list sales-row";

    let date = document.createElement("span");
    date.className = "sale-date";
    date.textContent = new Date(sale.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    let tire = document.createElement("div");
    tire.className = "tire-name";
    tire.textContent = sale.size + " " + sale.brand;

    let amount = document.createElement("span");
    amount.className = "chip chip-qty";
    amount.textContent = sale.amount;

    let total = document.createElement("div");
    total.className = "tire-price";
    total.textContent = sale.total ? "$" + sale.total : "Used";

    row.append(date, tire, amount, total);
    salesList.append(row);
  }

  salesHead.hidden = sales.length === 0;
  salesSummary.textContent = sales.length === 0
    ? "No tires sold yet this month"
    : tireCount + " tires sold · $" + money + " (new tires)";
}


//-- Needed Section --//
let neededSection = document.createElement("div");
neededSection.className = "needed-section";
document.body.append(neededSection);

neededSection.hidden = true;

let neededTiresTitle = document.createElement("h3");
neededTiresTitle.className = "needed-tires-title";
neededTiresTitle.textContent = "Needed Tires";
neededSection.append(neededTiresTitle);

let neededBrand = document.createElement("input");
neededBrand.className = "needed-brand";
neededBrand.placeholder = "Name of Brand";
neededBrand.type = "text";
neededSection.append(neededBrand);

let neededSize = document.createElement("input");
neededSize.className = "needed-size";
neededSize.type = "text";
neededSize.placeholder = "215/60R17";
neededSection.append(neededSize);

let neededQuantity = document.createElement("input");
neededQuantity.className = "needed-quantity";
neededQuantity.placeholder = "Number of Tires";
neededQuantity.type = "number";
neededQuantity.min = 1;
neededSection.append(neededQuantity);

let neededType = document.createElement("select");
neededType.className = "needed-type";
neededType.value = "New";
neededSection.append(neededType);

let neededNew = document.createElement("option");
neededNew.className = "needed-new";
neededNew.textContent = "New";
neededType.append(neededNew);

let neededUsed = document.createElement("option");
neededUsed.className = "needed-used";
neededUsed.textContent = "Used";
neededType.append(neededUsed);

let neededBtn = document.createElement("input");
neededBtn.className = "needed-btn";
neededBtn.value = "Add";
neededBtn.type = "button";
neededSection.append(neededBtn);

let neededList = document.createElement("ul");
neededList.className = "needed-list";
neededSection.append(neededList);

function renderNeeded(tire) {
  let li = document.createElement("li");
  li.className = "needed-li";

  li.textContent = `
  Name of Brand: ${tire.brand} |
  Tire Size: ${tire.size} |
  Number of Tires: ${tire.number} |
  Condition: ${tire.type}`;

  let neededDeleteBtn = document.createElement("input");
  neededDeleteBtn.className = "needed-delete-btn";
  neededDeleteBtn.type = "button";
  neededDeleteBtn.value = "Delete"
  li.append(neededDeleteBtn);

  neededDeleteBtn.addEventListener("click", function () {
    fetch("/api/" + shopLocation + "/needed/" + tire.id, {
      method: "DELETE"
    })
      .then(function () {
        neededTires = neededTires.filter(function (item) {
          return item.id !== tire.id;
        });
        li.remove();
      });
  });


  neededList.append(li);
}

neededBtn.addEventListener("click", function () {
  let neededTire = {
    brand: neededBrand.value,
    size: neededSize.value,
    number: Number(neededQuantity.value),
    type: neededType.value
  };

  if (neededBrand.value.trim() === "") {
    alert("Please enter valid brand name");
    return;
  }
  if (neededSize.value === "") {
    alert("Please enter valid size");
    return;
  }
  if (neededQuantity.value <= 0) {
    alert("Please enter valid number");
    return;
  }
  if (neededType.value === "") {
    alert("Please choose tire condition");
    return;
  }

  fetch("/api/" + shopLocation + "/needed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(neededTire)
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (savedTire) {
      neededTires.push(savedTire);
      renderNeeded(savedTire);
    });

  neededBrand.value = "";
  neededSize.value = "";
  neededQuantity.value = "";
  neededBrand.focus();
});

function loadLists() {
  addList.textContent = "";
  usedList.textContent = "";
  neededList.textContent = "";

  fetch("/api/" + shopLocation + "/needed")
    .then(function (response) {
      return response.json();
    })
    .then(function (tires) {
      neededTires = tires;
      for (let tires of neededTires) {
        renderNeeded(tires);
      }
    })

  fetch("/api/" + shopLocation + "/inventory")
    .then(function (response) {
      return response.json();
    })
    .then(function (tires) {
      inventory = tires;
      for (let tire of inventory) {
        renderItem(tire);
      }
      updatedSellOption();
    });

  fetch("/api/" + shopLocation + "/sales")
    .then(function (response) {
      return response.json();
    })
    .then(function (list) {
      sales = list;
      renderSales();
    });
}

loadLists();
//-- Keyboard: Enter adds, Up/Down move between inputs --//
function setupKeyboard(fields, submitBtn) {
  for (let field of fields) {
    field.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        submitBtn.click();
        return;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();

      let visible = fields.filter(function (f) { return !f.hidden; });
      let pos = visible.indexOf(field);
      let next = event.key === "ArrowDown" ? pos + 1 : pos - 1;

      if (next >= 0 && next < visible.length) {
        visible[next].focus();
      }
    });
  }
}

setupKeyboard([addName, addSize, addQuantity, addType, addPrice], addBtn);
setupKeyboard([neededBrand, neededSize, neededQuantity, neededType], neededBtn);
