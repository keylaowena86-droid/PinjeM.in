import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("pinjemin.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS facilities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    total_quantity INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    nim TEXT NOT NULL,
    organization TEXT NOT NULL,
    category TEXT NOT NULL,
    facility_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    purpose TEXT NOT NULL,
    proposal_url TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (facility_id) REFERENCES facilities (id)
  );

  CREATE TABLE IF NOT EXISTS pics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    contact TEXT NOT NULL
  );
`);

// Seed initial data if empty
const facilitiesCount = db.prepare("SELECT COUNT(*) as count FROM facilities").get() as { count: number };
if (facilitiesCount.count === 0) {
  const insertFacility = db.prepare("INSERT INTO facilities (name, category, description, total_quantity) VALUES (?, ?, ?, ?)");
  
  // Rooms
  insertFacility.run("Classroom A101", "room", "Standard classroom with projector", 1);
  insertFacility.run("TV Studio", "room", "Professional TV production studio", 1);
  insertFacility.run("Radio Studio", "room", "Audio recording and broadcasting studio", 1);
  insertFacility.run("Meeting Room 1", "room", "Small meeting room for 10 people", 1);
  insertFacility.run("Aula", "room", "Large auditorium for events", 1);
  insertFacility.run("Computer Lab 1", "room", "Lab with 30 high-end PCs", 1);

  // Equipment
  insertFacility.run("Sony Alpha A7III", "equipment", "Mirrorless Camera", 5);
  insertFacility.run("Manfrotto Tripod", "equipment", "Heavy duty tripod", 10);
  insertFacility.run("Sennheiser G4", "equipment", "Wireless Lavalier Mic", 8);
  insertFacility.run("Blackmagic ATEM Mini", "equipment", "Video Switcher", 3);
  insertFacility.run("Aputure 300D II", "equipment", "LED Studio Light", 6);

  // AC
  insertFacility.run("Portable AC Unit 1", "ac", "1.5 PK Portable AC", 4);
}

const picsCount = db.prepare("SELECT COUNT(*) as count FROM pics").get() as { count: number };
if (picsCount.count === 0) {
  const insertPic = db.prepare("INSERT INTO pics (name, role, contact) VALUES (?, ?, ?)");
  insertPic.run("Bpk. Andi", "Koordinator Ruangan", "+62 812-3456-7890");
  insertPic.run("Ibu Siti", "Kepala Lab Komputer", "+62 812-9876-5432");
  insertPic.run("Mas Budi", "Teknisi Peralatan", "+62 856-1122-3344");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/facilities", (req, res) => {
    const { date } = req.query;
    const facilities = db.prepare("SELECT * FROM facilities").all() as any[];
    
    if (date) {
      const requests = db.prepare("SELECT facility_id, COUNT(*) as count FROM requests WHERE date = ? AND status != 'rejected' GROUP BY facility_id").all(date) as any[];
      const requestMap = new Map(requests.map(r => [r.facility_id, r.count]));
      
      const facilitiesWithAvailability = facilities.map(f => ({
        ...f,
        available_quantity: Math.max(0, f.total_quantity - (requestMap.get(f.id) || 0))
      }));
      return res.json(facilitiesWithAvailability);
    }
    
    res.json(facilities);
  });

  app.patch("/api/facilities/:id", (req, res) => {
    const { id } = req.params;
    const { total_quantity, name, description } = req.body;
    try {
      db.prepare("UPDATE facilities SET total_quantity = ?, name = ?, description = ? WHERE id = ?")
        .run(total_quantity, name, description, id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post("/api/facilities", (req, res) => {
    const { name, category, description, total_quantity } = req.body;
    try {
      const info = db.prepare("INSERT INTO facilities (name, category, description, total_quantity) VALUES (?, ?, ?, ?)")
        .run(name, category, description, total_quantity);
      res.status(201).json({ id: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.delete("/api/facilities/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM facilities WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get("/api/requests", (req, res) => {
    const requests = db.prepare(`
      SELECT r.*, f.name as facility_name 
      FROM requests r 
      JOIN facilities f ON r.facility_id = f.id
      ORDER BY r.created_at DESC
    `).all();
    res.json(requests);
  });

  app.post("/api/requests", (req, res) => {
    const { name, nim, organization, category, facility_id, date, time, purpose, proposal_url } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO requests (name, nim, organization, category, facility_id, date, time, purpose, proposal_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, nim, organization, category, facility_id, date, time, purpose, proposal_url);
      res.status(201).json({ id: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.patch("/api/requests/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      db.prepare("UPDATE requests SET status = ? WHERE id = ?").run(status, id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.get("/api/pics", (req, res) => {
    const pics = db.prepare("SELECT * FROM pics").all();
    res.json(pics);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
