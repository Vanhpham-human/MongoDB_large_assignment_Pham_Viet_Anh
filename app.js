require("dotenv").config();
const express = require("express");

const {
  insertSample,
  getAllOrders,
  calculateTotal,
  countSomi,
} = require("./services/orderService");

const app = express();
app.use(express.urlencoded({ extended: true }));

// ================== ROUTES ==================

// Trang chính
app.get("/", async (req, res) => {
  const orders = await getAllOrders();
  const total = await calculateTotal();
  const somi = await countSomi();

  res.send(`
    <html>
    <head>
      <title>Order App</title>
      <style>
        body { font-family: Arial; padding: 20px; }
        table { border-collapse: collapse; width: 70%; }
        th, td { border: 1px solid black; padding: 8px; text-align: center; }
        th { background: #eee; }
      </style>
    </head>
    <body>
    
    <h1>🛒 Order Management</h1>
    
    <h3>Add Product</h3>
    <form method="POST" action="/add">
      Name: <input name="product_name" required>
      ID: <input name="product_id" required>
      Size: <input name="size" required>
      Price: <input name="price" type="number" step="0.1" required>
      Qty: <input name="quantity" type="number" required>
      Address: <input name="address" required>
      <button type="submit">Add</button>
    </form>
    
    <table>
      <tr>
        <th>No</th>
        <th>Name</th>
        <th>Price</th>
        <th>Qty</th>
        <th>Total</th>
        <th>Action</th>
      </tr>

      ${orders.map(order => 
        order.products.map((p, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${p.product_name}</td>
            <td>${p.price}</td>
            <td>${p.quantity}</td>
            <td>${p.price * p.quantity}</td>
            <td>
              <a href="/delete/${order.orderid}" onclick="return confirm('Delete?')">
                ❌ Delete
              </a>
            </td>
          </tr>
        `).join("")
      ).join("")}
    </table>

    <h2>💰 Total: ${total}</h2>
    <h2>📊 Somi: ${somi}</h2>

    <br>
    <a href="/init">👉 Insert Sample Data</a>

    </body>
    </html>
  `);
});

// 👉 insert sample
app.get("/init", async (req, res) => {
  await insertSample();
  res.send("✅ Data inserted! <a href='/'>Back</a>");
});

// 👉 add product
app.post("/add", async (req, res) => {
  const db = await require("./config/db").connectDB();
  const col = db.collection(process.env.COLLECTION_NAME);

  await col.insertOne({
    orderid: Date.now(),
    products: [
      {
        product_id: req.body.product_id,
        product_name: req.body.product_name,
        size: req.body.size,
        price: Number(req.body.price),
        quantity: Number(req.body.quantity),
      },
    ],
    delivery_address: req.body.address,
  });

  res.redirect("/");
});

// 👉 delete
app.get("/delete/:id", async (req, res) => {
  const db = await require("./config/db").connectDB();
  const col = db.collection(process.env.COLLECTION_NAME);

  await col.deleteOne({ orderid: Number(req.params.id) });

  res.redirect("/");
});

// ================== START SERVER ==================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running: http://localhost:${PORT}`);
});