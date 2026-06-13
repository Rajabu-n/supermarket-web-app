const { Pool, Client } = require("pg");
require("dotenv").config();

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : new Pool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT
    });

const products = [
  // Vegetables
  { name: "Tomato", price: 40.00, image: "/products/tomato.jpg", category: "Vegetables", unit: "1 kg", stock: 25 },
  { name: "Potato", price: 30.00, image: "/products/potato.jpg", category: "Vegetables", unit: "1 kg", stock: 30 },
  { name: "Onion", price: 35.00, image: "/products/onion.jpg", category: "Vegetables", unit: "1 kg", stock: 30 },
  { name: "Carrot", price: 60.00, image: "/products/carrot.jpg", category: "Vegetables", unit: "500g", stock: 15 },
  { name: "Cabbage", price: 25.00, image: "/products/cabbage.jpg", category: "Vegetables", unit: "1 pc", stock: 20 },
  { name: "Capsicum", price: 80.00, image: "/products/capsicum.jpg", category: "Vegetables", unit: "500g", stock: 12 },
  { name: "Beetroot", price: 45.00, image: "/products/beetroot.jpg", category: "Vegetables", unit: "500g", stock: 15 },
  { name: "Brinjal", price: 40.00, image: "/products/brinjal.jpg", category: "Vegetables", unit: "500g", stock: 18 },
  { name: "Lady Finger", price: 50.00, image: "/products/lady_finger.jpg", category: "Vegetables", unit: "500g", stock: 20 },
  
  // Fruits
  { name: "Apple", price: 180.00, image: "/products/apple.jpg", category: "Fruits", unit: "1 kg", stock: 15 },
  { name: "Banana", price: 50.00, image: "/products/banana.jpg", category: "Fruits", unit: "1 dozen", stock: 25 },
  { name: "Grapes", price: 90.00, image: "/products/grapes.jpg", category: "Fruits", unit: "500g", stock: 15 },
  { name: "Mango", price: 150.00, image: "/products/mango.jpg", category: "Fruits", unit: "1 kg", stock: 10 },
  { name: "Orange", price: 120.00, image: "/products/orange.jpg", category: "Fruits", unit: "1 kg", stock: 15 },
  { name: "Papaya", price: 60.00, image: "/products/papaya.jpg", category: "Fruits", unit: "1 pc", stock: 8 },
  { name: "Pomegranate", price: 200.00, image: "/products/pomegranate.jpg", category: "Fruits", unit: "1 kg", stock: 12 },
  { name: "Strawberry", price: 100.00, image: "/products/strawberry", category: "Fruits", unit: "1 pack", stock: 10 },
  { name: "Watermelon", price: 80.00, image: "/products/watermelon.jpg", category: "Fruits", unit: "1 pc", stock: 10 },
  
  // Dairy
  { name: "Milk", price: 30.00, image: "/products/milk.jpg", category: "Dairy", unit: "500ml", stock: 40 },
  { name: "Butter", price: 55.00, image: "/products/butter.jpg", category: "Dairy", unit: "100g", stock: 25 },
  { name: "Cheese", price: 120.00, image: "/products/cheese.jpg", category: "Dairy", unit: "200g", stock: 15 },
  { name: "Curd", price: 35.00, image: "/products/curd.jpg", category: "Dairy", unit: "400g", stock: 20 },
  { name: "Ghee", price: 350.00, image: "/products/ghee.jpg", category: "Dairy", unit: "500ml", stock: 15 },
  { name: "Paneer", price: 90.00, image: "/products/paneer.jpg", category: "Dairy", unit: "200g", stock: 15 },
  
  // Snacks
  { name: "Biscuits", price: 20.00, image: "/products/biscuits.jpg", category: "Snacks", unit: "1 pack", stock: 35 },
  { name: "Chips", price: 10.00, image: "/products/chips.jpg", category: "Snacks", unit: "1 pack", stock: 50 },
  { name: "Chocolate", price: 40.00, image: "/products/chocolate.jpg", category: "Snacks", unit: "1 bar", stock: 30 },
  { name: "Namkeen", price: 45.00, image: "/products/namkeen.jpg", category: "Snacks", unit: "150g", stock: 25 },
  { name: "Popcorn", price: 30.00, image: "/products/popcorn.jpg", category: "Snacks", unit: "1 pack", stock: 20 },
  { name: "Wafers", price: 15.00, image: "/products/wafers.jpg", category: "Snacks", unit: "1 pack", stock: 30 }
];

async function init() {
  if (!process.env.DATABASE_URL) {
    // Connect to postgres first to check/create supermarket DB
    const adminClient = new Client({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
      database: "postgres"
    });
    
    try {
      await adminClient.connect();
      const dbCheck = await adminClient.query(
        "SELECT 1 FROM pg_database WHERE datname = $1",
        [process.env.DB_NAME]
      );
      if (dbCheck.rows.length === 0) {
        console.log(`Database "${process.env.DB_NAME}" does not exist. Creating...`);
        await adminClient.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
        console.log(`Database "${process.env.DB_NAME}" created.`);
      } else {
        console.log(`Database "${process.env.DB_NAME}" already exists.`);
      }
    } catch (err) {
      console.error("Error checking or creating database:", err.message);
    } finally {
      await adminClient.end();
    }
  } else {
    console.log("DATABASE_URL detected. Skipping database creation step.");
  }

  const client = await pool.connect();
  try {
    console.log("Connected to PostgreSQL database...");

    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL
      )
    `);
    console.log("Users table initialized.");

    // Create products table
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price NUMERIC(10, 2) NOT NULL,
        image VARCHAR(255),
        category VARCHAR(100),
        unit VARCHAR(50),
        stock INTEGER DEFAULT 10
      )
    `);
    console.log("Products table initialized.");

    // Create cart_items table
    await client.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL DEFAULT 1,
        UNIQUE(user_id, product_id)
      )
    `);
    console.log("Cart items table initialized.");

    // Create orders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        total_amount NUMERIC(10, 2) NOT NULL,
        discount_amount NUMERIC(10, 2) DEFAULT 0.00,
        final_amount NUMERIC(10, 2) NOT NULL,
        shipping_address TEXT NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Orders table initialized.");

    // Create order_items table
    await client.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        price NUMERIC(10, 2) NOT NULL,
        quantity INTEGER NOT NULL
      )
    `);
    console.log("Order items table initialized.");

    // Seed products table if empty
    const productCountResult = await client.query("SELECT COUNT(*) FROM products");
    const count = parseInt(productCountResult.rows[0].count, 10);

    if (count === 0) {
      console.log("Products table is empty. Seeding products...");
      for (const prod of products) {
        await client.query(
          "INSERT INTO products (name, price, image, category, unit, stock) VALUES ($1, $2, $3, $4, $5, $6)",
          [prod.name, prod.price, prod.image, prod.category, prod.unit, prod.stock]
        );
      }
      console.log("Seeding complete. Added 30 products.");
    } else {
      console.log(`Products table already has ${count} items. Skipping seeding.`);
    }

  } catch (err) {
    console.error("Error initializing database:", err);
  } finally {
    client.release();
    await pool.end();
  }
}

init();
