import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./database.ts";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "campus-copilot-secret-123";

app.use(express.json());

// --- Auth Middleware ---
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// --- API Routes ---

// Auth
app.post("/api/auth/register", async (req, res) => {
  const { email, password, name } = req.body;
  const hash = await bcrypt.hash(password, 10);
  try {
    const info = db.prepare("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)").run(email, hash, name);
    const token = jwt.sign({ id: info.lastInsertRowid, email, name }, JWT_SECRET);
    res.json({ token, user: { id: info.lastInsertRowid, email, name } });
  } catch (e) {
    res.status(400).json({ error: "Email already exists" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (user && await bcrypt.compare(password, user.password_hash)) {
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

app.get("/api/auth/me", authenticate, (req: any, res) => {
  res.json({ user: req.user });
});

// Queries
app.get("/api/queries", authenticate, (req: any, res) => {
  const queries = db.prepare("SELECT * FROM queries WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
  res.json(queries);
});

app.post("/api/queries", authenticate, (req: any, res) => {
  const { query, response, academic_level, subject, format, confusion_score } = req.body;
  const info = db.prepare(`
    INSERT INTO queries (user_id, query, response, academic_level, subject, format, confusion_score)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, query, response, academic_level, subject, format, confusion_score);
  res.json({ id: info.lastInsertRowid });
});

app.patch("/api/queries/:id", authenticate, (req: any, res) => {
  const { is_bookmarked } = req.body;
  db.prepare("UPDATE queries SET is_bookmarked = ? WHERE id = ? AND user_id = ?").run(is_bookmarked ? 1 : 0, req.params.id, req.user.id);
  res.json({ success: true });
});

// Analytics
app.get("/api/analytics", authenticate, (req: any, res) => {
  const stats = db.prepare(`
    SELECT 
      DATE(created_at) as date, 
      COUNT(*) as count, 
      AVG(confusion_score) as avg_confusion 
    FROM queries 
    WHERE user_id = ? 
    GROUP BY DATE(created_at) 
    LIMIT 30
  `).all(req.user.id);
  
  const subjects = db.prepare(`
    SELECT subject, COUNT(*) as count 
    FROM queries 
    WHERE user_id = ? 
    GROUP BY subject
  `).all(req.user.id);

  res.json({ stats, subjects });
});

// --- Vite Middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
