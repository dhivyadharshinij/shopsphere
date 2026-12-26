# ShopSphere — Full-Stack Deployment & Project Architecture

A responsive product catalogue capstone project built with **HTML, CSS, JavaScript, Python Flask and SQLite**.

## Features
- Modular frontend structure (`index.html`, `styles.css`, `app.js`)
- Client-side navigation using the browser History API
- REST API for listing, filtering, adding and deleting products
- SQLite database with automatic sample-data initialization
- Product search, category filter and sorting
- Shopping cart with quantity and total
- Responsive mobile/tablet/desktop layout
- API health check at `/api/health`
- Render deployment configuration included

## Run locally
1. Install Python 3.10 or newer.
2. Open a terminal in this project folder.
3. Create and activate a virtual environment (optional but recommended):
   - Windows: `py -m venv .venv` then `.venv\\Scripts\\activate`
   - macOS/Linux: `python3 -m venv .venv` then `source .venv/bin/activate`
4. Install packages: `pip install -r requirements.txt`
5. Start the server: `python app.py`
6. Open `http://127.0.0.1:5000`.

The SQLite database and six sample products are created automatically on first run.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server status |
| GET | `/api/products` | List products; supports `search`, `category`, `sort` query parameters |
| GET | `/api/categories` | List product categories |
| POST | `/api/products` | Add a product using JSON |
| DELETE | `/api/products/<id>` | Delete a product |

Example POST JSON:
```json
{
  "name": "Canvas Tote Bag",
  "category": "Accessories",
  "price": 499,
  "description": "Reusable everyday tote bag",
  "emoji": "👜"
}
```

## Deploy to Render
1. Create a GitHub repository and upload all project files (keep the `frontend` folder).
2. Sign in to Render and choose **New → Web Service**.
3. Connect the GitHub repository.
4. Select Python as the runtime if prompted.
5. Build command: `pip install -r requirements.txt`
6. Start command: `gunicorn app:app`
7. Click **Create Web Service** and wait for deployment.
8. Open the public `onrender.com` URL and test the shop and `/api/health`.

`render.yaml` is also included for Render Blueprint deployment.

## Important deployment note
The included SQLite database is suitable for a student demonstration. On some free hosting services, local files may reset when an instance restarts or redeploys. For persistent production data, use a managed PostgreSQL database and configure a persistent disk/database connection.

## Project architecture
Browser → HTML/CSS/JavaScript frontend → Flask REST API → SQLite database.

## Suggested submission evidence
- Screenshot of the product catalogue
- Screenshot showing search/filter or sorting
- Screenshot of cart with an item
- Screenshot of `/api/health` showing `{"status":"ok", ...}`
- Public Render URL after you deploy it
