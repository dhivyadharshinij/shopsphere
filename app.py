import os
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import sqlite3
from pathlib import Path

ROOT = Path(__file__).parent
DB = ROOT / "products.db"
app = Flask(__name__, static_folder="frontend", static_url_path="")
CORS(app)

SEED = [
    ("Classic White Sneakers", "Footwear", 1499, "Clean everyday sneakers with a comfortable fit.", "👟", 4.5),
    ("Minimal Backpack", "Accessories", 999, "A lightweight backpack for college and daily travel.", "🎒", 4.3),
    ("Wireless Headphones", "Electronics", 1999, "Wireless audio with soft cushioned ear pads.", "🎧", 4.6),
    ("Steel Water Bottle", "Lifestyle", 399, "Reusable insulated bottle for everyday hydration.", "🥤", 4.2),
    ("Smart Watch", "Electronics", 2499, "A simple smartwatch for activity and notifications.", "⌚", 4.4),
    ("Cotton T-shirt", "Fashion", 599, "Soft cotton casual T-shirt.", "👕", 4.1),
]

def connect():
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    with connect() as con:
        con.execute("""CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL, category TEXT NOT NULL, price REAL NOT NULL,
            description TEXT NOT NULL, emoji TEXT NOT NULL, rating REAL NOT NULL
        )""")
        if con.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
            con.executemany("INSERT INTO products(name,category,price,description,emoji,rating) VALUES(?,?,?,?,?,?)", SEED)

@app.get("/api/health")
def health():
    return jsonify(status="ok", message="ShopSphere API is running")

@app.get("/api/products")
def products():
    search = request.args.get("search", "").strip().lower()
    category = request.args.get("category", "All")
    sort = request.args.get("sort", "featured")
    sql = "SELECT * FROM products WHERE (lower(name) LIKE ? OR lower(description) LIKE ?)"
    args = [f"%{search}%", f"%{search}%"]
    if category != "All":
        sql += " AND category = ?"
        args.append(category)
    sql += {"price-low": " ORDER BY price ASC", "price-high": " ORDER BY price DESC", "rating": " ORDER BY rating DESC"}.get(sort, " ORDER BY id ASC")
    with connect() as con:
        rows = [dict(r) for r in con.execute(sql, args).fetchall()]
    return jsonify(rows)

@app.get("/api/categories")
def categories():
    with connect() as con:
        names = [r[0] for r in con.execute("SELECT DISTINCT category FROM products ORDER BY category")]
    return jsonify(["All"] + names)

@app.post("/api/products")
def add_product():
    data = request.get_json(silent=True) or {}
    required = ["name", "category", "price", "description"]
    if any(not str(data.get(k, "")).strip() for k in required):
        return jsonify(error="Please provide name, category, price and description."), 400
    try:
        price = float(data["price"])
        if price < 0: raise ValueError()
    except (TypeError, ValueError):
        return jsonify(error="Price must be a positive number."), 400
    with connect() as con:
        cur = con.execute("INSERT INTO products(name,category,price,description,emoji,rating) VALUES(?,?,?,?,?,?)",
            (data["name"].strip(), data["category"].strip(), price, data["description"].strip(), data.get("emoji", "🛍️"), 4.5))
        product_id = cur.lastrowid
        row = dict(con.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone())
    return jsonify(row), 201

@app.delete("/api/products/<int:product_id>")
def delete_product(product_id):
    with connect() as con:
        cur = con.execute("DELETE FROM products WHERE id=?", (product_id,))
    if cur.rowcount == 0:
        return jsonify(error="Product not found."), 404
    return jsonify(message="Product deleted.")

@app.get("/")
def home():
    return send_from_directory("frontend", "index.html")

@app.errorhandler(404)
def not_found(_):
    # Let the client-side router handle application routes.
    if request.path.startswith("/api/"):
        return jsonify(error="Not found"), 404
    return send_from_directory("frontend", "index.html")

if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)
