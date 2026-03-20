const { connectDB } = require("../config/db");
require("dotenv").config();

const collectionName = process.env.COLLECTION_NAME;

// Insert dữ liệu mẫu
async function insertSample() {
  const db = await connectDB();
  const col = db.collection(collectionName);

  await col.deleteMany({}); // reset data

  await col.insertOne({
    orderid: 1,
    products: [
      {
        product_id: "quanau",
        product_name: "quan au",
        size: "XL",
        price: 10,
        quantity: 1,
      },
      {
        product_id: "somi",
        product_name: "ao so mi",
        size: "XL",
        price: 10.5,
        quantity: 2,
      },
    ],
    total_amount: 31,
    delivery_address: "Hanoi",
  });

  console.log("✅ Inserted sample data");
}

// Get all orders
async function getAllOrders() {
  const db = await connectDB();
  return await db.collection(collectionName).find().toArray();
}

// Calculate total
async function calculateTotal() {
  const db = await connectDB();

  const result = await db.collection(collectionName)
    .aggregate([
      { $unwind: "$products" },
      {
        $group: {
          _id: null,
          total: {
            $sum: {
              $multiply: ["$products.price", "$products.quantity"],
            },
          },
        },
      },
    ])
    .toArray();

  return result[0]?.total || 0;
}

// Count somi
async function countSomi() {
  const db = await connectDB();

  const result = await db.collection(collectionName)
    .aggregate([
      { $unwind: "$products" },
      { $match: { "products.product_id": "somi" } },
      {
        $group: {
          _id: null,
          totalQuantity: { $sum: "$products.quantity" },
        },
      },
    ])
    .toArray();

  return result[0]?.totalQuantity || 0;
}

module.exports = {
  insertSample,
  getAllOrders,
  calculateTotal,
  countSomi,
};