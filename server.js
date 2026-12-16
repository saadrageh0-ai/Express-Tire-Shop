const express = require("express");
const fs = require("fs");
const crypto = require("crypto");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.set("trust proxy", 1);

// A mark on every answer, so sw.js can tell our pages from Render's loading page
app.use(function (req, res, next) {
  res.set("X-Tire-App", "1");
  next();
});

const WEEK = 7 * 24 * 60 * 60 * 1000;

function makeTicket() {
  let expires = Date.now() + WEEK;
  let signature = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(String(expires)).digest("hex");

  return expires + "." + signature
}

function ticketIsValid(ticket) {
  if (!ticket) return false;
  let parts = ticket.split(".");
  let expires = Number(parts[0]);
  let signature = parts[1] || "";
  let expected = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(String(expires)).digest("hex");

  return signature === expected && Date.now() < expires;
}

function readTicket(req) {
  let cookies = (req.headers.cookie || "").split(";");
  for (let cookie of cookies) {
    let parts = cookie.trim().split("=");
    if (parts[0] === "ticket") return parts[1];
  }
  return null;
}

// The phone asks for the home screen icon without being logged in, so these
// 3 files are allowed before the login check. They hold nothing private.
app.get(["/icon-180.png", "/icon-512.png", "/manifest.json"], function (req, res) {
  res.sendFile(__dirname + "/public" + req.path);
});

app.get("/login", function (req, res) {
  res.sendFile(__dirname + "/views/login.html");
});

app.post("/login", function (req, res) {
  if (req.body.username === process.env.APP_USER && req.body.password === process.env.APP_PASSWORD) {
    res.cookie("ticket", makeTicket(), {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure,
      maxAge: WEEK
    });
    res.redirect("/");
    return;
  }
  res.redirect("/login?error=1");
});

app.get("/logout", function (req, res) {
  res.clearCookie("ticket");
  res.redirect("/login");
})

app.use(function (req, res, next) {
  if (ticketIsValid(readTicket(req))) {
    next();
    return;
  }


  if (req.path.startsWith("/api/")) {
    res.status(401).json({ error: "Login required" });
    return
  }
  res.redirect("/login");
});

app.use(express.static("public"));

//--- Database (MongoDB) ---//
const { MongoClient } =
  require("mongodb");
let client = new
  MongoClient(process.env.MONGODB_URI);
let store;

let inventory = {
  westMemphis: [],
  marion: []
};

let neededTires = {
  westMemphis: [],
  marion: []
};

// Every sale ever made. The page only shows this month's (see /sales below),
// so the list "resets" each month but old months are still saved.
let sales = {
  westMemphis: [],
  marion: []
};


async function loadList(name, fileName) {
  let box = await store.findOne({ _id: name });
  if (box) {
    return box.items
  }

  let items = [];
  try {
    items = JSON.parse(fs.readFileSync(fileName, "utf8"));
  } catch (error) {
    items = [];
  }
  await store.replaceOne({ _id: name }, { _id: name, items: items }, { upsert: true });
  console.log("Copied", items.length, "items from", fileName, "into MongoDB");
  return items;
}

function saveList(name, items) {
  store.replaceOne({ _id: name }, { _id: name, items: items }, { upsert: true })
    .catch(function (error) {
      console.log("Save failed:", error.message);
    });
}

function saveTires(location) {
  if (location === "westMemphis") {
    saveList("inventory", inventory.westMemphis)
  } else {
    saveList("inventory-marion", inventory.marion)
  }
}

function saveNeeded(location) {
  if (location === "westMemphis") {
    saveList("needed", neededTires.westMemphis)
  } else {
    saveList("needed-marion", neededTires.marion)
  }
}

function saveSales(location) {
  if (location === "westMemphis") {
    saveList("sales", sales.westMemphis)
  } else {
    saveList("sales-marion", sales.marion)
  }
}

// "2026-12" for a date, using the shop's time zone (Memphis = Central time)
function monthOf(date) {
  let parts = new Date(date).toLocaleDateString("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit"
  });
  return parts.slice(0, 7);
}

app.get("/", function (req, res) {
  res.send("Hello from my tire server!");
});

app.get("/api/:location/inventory", function (req, res) {
  let location = req.params.location;
  res.json((inventory)[location]);
});

// Same brand + size + condition (ignoring upper/lower case and extra spaces) = same tire
function findSameTire(shelf, tire, skipId) {
  return shelf.find(function (item) {
    return item.id !== skipId &&
      String(item.brand).trim().toLowerCase() === String(tire.brand).trim().toLowerCase() &&
      String(item.size).trim().toLowerCase() === String(tire.size).trim().toLowerCase() &&
      item.condition === tire.condition;
  });
}

app.post("/api/:location/inventory", function (req, res) {
  let tire = req.body;
  let location = req.params.location;
  let shelf = inventory[location];

  tire.brand = String(tire.brand).trim();
  tire.size = String(tire.size).trim();
  tire.quantity = Number(tire.quantity);

  let sameTire = findSameTire(shelf, tire);

  // Found one: add to its quantity and keep the latest price
  if (sameTire) {
    sameTire.quantity = Number(sameTire.quantity) + tire.quantity;
    if (tire.condition === "New") {
      sameTire.price = tire.price;
    }
    saveTires(location);
    console.log("Merged:", sameTire);
    res.json(sameTire);
    return;
  }

  // Not found: it's a new tire, so give it an ID and add it
  tire.id = Date.now();
  shelf.push(tire);
  saveTires(location);
  console.log("Added:", tire);
  res.json(tire);
});

app.delete("/api/:location/inventory/:id", function (req, res) {
  let id = Number(req.params.id);
  let location = req.params.location;

  inventory[location] = inventory[location].filter(function (tire) {
    return tire.id !== id
  });

  saveTires(location);
  console.log("Deleted:", id);
  res.json({ ok: true });
})

app.put("/api/:location/inventory/:id", function (req, res) {
  let id = Number(req.params.id);
  let location = req.params.location;

  let tire = inventory[location].find(function (item) {
    return item.id === id;
  });

  if (!tire) {
    res.status(404).json({ error: "Tire is nout found" });
    return
  }

  tire.brand = String(req.body.brand).trim();
  tire.size = String(req.body.size).trim();
  tire.quantity = Number(req.body.quantity);
  tire.condition = req.body.condition;
  tire.price = req.body.price;

  // If the edit makes it the same as another tire, combine them into one
  let sameTire = findSameTire(inventory[location], tire, id);
  if (sameTire) {
    sameTire.quantity = Number(sameTire.quantity) + tire.quantity;
    if (tire.condition === "New") {
      sameTire.price = tire.price;
    }
    inventory[location] = inventory[location].filter(function (item) {
      return item.id !== id;
    });
    saveTires(location);
    console.log("Edited and merged:", sameTire);
    res.json(sameTire);
    return;
  }

  saveTires(location);
  console.log("Edited:", tire);
  res.json(tire);
});

app.post("/api/:location/inventory/:id/sell", function (req, res) {
  let id = Number(req.params.id);
  let amount = Number(req.body.amount);
  let location = req.params.location;

  let tire = inventory[location].find(function (item) {
    return item.id === id;
  });

  if (!tire) {
    res.status(404).json({ error: "Tire not found" });
    return
  }

  if (amount > tire.quantity) {
    res.status(400).json({ error: "Not enough tire" });
    return
  }

  tire.quantity = tire.quantity - amount;

  if (tire.quantity === 0) {
    inventory[location] = inventory[location].filter(function (item) {
      return item.id !== id
    })
  }

  saveTires(location);
  console.log("Sold:", amount, "of", id);

  // 1) Write it in the sales list: how many, when, and how much money
  let sale = {
    id: Date.now(),
    date: new Date().toISOString(),
    brand: tire.brand,
    size: tire.size,
    condition: tire.condition,
    amount: amount
  };
  if (tire.condition === "New") {
    sale.price = Number(tire.price);
    sale.total = Number(tire.price) * amount;
  }
  sales[location].push(sale);
  saveSales(location);

  // 2) Add it to the Needed list (if it's already there, just add to its number)
  let needed = neededTires[location].find(function (item) {
    return String(item.brand).trim().toLowerCase() === String(tire.brand).trim().toLowerCase() &&
      String(item.size).trim().toLowerCase() === String(tire.size).trim().toLowerCase() &&
      item.type === tire.condition;
  });
  if (needed) {
    needed.number = Number(needed.number) + amount;
  } else {
    neededTires[location].push({
      id: Date.now() + 1,
      brand: tire.brand,
      size: tire.size,
      number: amount,
      type: tire.condition
    });
  }
  saveNeeded(location);

  res.json({ ok: true, sale: sale });
})

// This month's sales only (newest first). A new month starts with an empty list.
app.get("/api/:location/sales", function (req, res) {
  let location = req.params.location;
  let thisMonth = monthOf(Date.now());
  let list = sales[location].filter(function (sale) {
    return monthOf(sale.date) === thisMonth;
  });
  res.json(list.reverse());
});

app.get("/api/:location/needed", function (req, res) {
  let location = req.params.location;
  res.json(neededTires[location]);
});

app.post("/api/:location/needed", function (req, res) {
  let location = req.params.location;
  let tire = req.body;
  tire.id = Date.now();
  neededTires[location].push(tire);
  saveNeeded(location);
  console.log("Needed:", tire);
  res.json(tire);
});

// Delete a needed tire by its ID
app.delete("/api/:location/needed/:id", function (req, res) {
  let id = Number(req.params.id);
  let location = req.params.location;

  neededTires[location] = neededTires[location].filter(function (tire) {
    return tire.id !== id;
  });

  saveNeeded(location);
  console.log("Deleted needed:", id);
  res.json({ ok: true });
});

// Connect to MongoDB and load all the lists.
// If the database can't be reached, wait 10 seconds and try again
// (instead of crashing the whole server, which made the site show 503).
async function connectAndLoad() {
  let attempt = 1;

  while (true) {
    try {
      await client.connect();
      store =
        client.db(process.env.DB_NAME || "tireExpress").collection("store");
      console.log("Connected to MongoDB 🍃");

      inventory.westMemphis = await loadList("inventory", "data.json");
      inventory.marion = await loadList("inventory-marion", "marion.json");

      neededTires.westMemphis = await loadList("needed", "needed.json");
      neededTires.marion = await loadList("needed-marion", "needed-marion.json");

      sales.westMemphis = await loadList("sales", "sales.json");
      sales.marion = await loadList("sales-marion", "sales-marion.json");
      return;
    } catch (error) {
      console.log("Could not reach MongoDB (try " + attempt + "):", error.message);
      console.log("Trying again in 10 seconds...");
      attempt = attempt + 1;

      // Start fresh with a new connection for the next try
      await client.close().catch(function () { });
      client = new MongoClient(process.env.MONGODB_URI);
      await new Promise(function (resolve) {
        setTimeout(resolve, 10000);
      });
    }
  }
}

async function start() {
  await connectAndLoad();

  let port = process.env.PORT || 3000;
  app.listen(port, function () {
    console.log("Server is running on http://localhost:" + port);
  });
}
start();