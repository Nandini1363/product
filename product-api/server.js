const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, "products.json");

// Helper function: Read products file
function readProducts() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]");
    }
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

// Helper function: Write products file
function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
}

// GET /products → Return all products
app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

// GET /products/instock → Return products with inStock = true
app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const instockProducts = products.filter((p) => p.inStock === true);
  res.json(instockProducts);
});

// POST /products → Add a new product
app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  // Validate input
  if (!name || typeof price !== "number" || typeof inStock !== "boolean") {
    return res.status(400).json({ error: "Invalid input data." });
  }

  const products = readProducts();
  const newId = products.length > 0 ? products[products.length - 1].id + 1 : 1;

  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

// PUT /products/:id → Update product details
app.put("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const productIndex = products.findIndex((p) => p.id === productId);

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  // Update fields if provided
  if (name !== undefined) products[productIndex].name = name;
  if (price !== undefined) products[productIndex].price = price;
  if (inStock !== undefined) products[productIndex].inStock = inStock;

  writeProducts(products);
  res.json(products[productIndex]);
});

// DELETE /products/:id → Remove product
app.delete("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const products = readProducts();

  const productIndex = products.findIndex((p) => p.id === productId);
  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  products.splice(productIndex, 1);
  writeProducts(products);

  res.json({ message: "Product deleted successfully." });
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
