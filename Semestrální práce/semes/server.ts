import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import admin from "firebase-admin";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load config for Firebase
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

// Initialize Firebase Admin
try {
  admin.initializeApp({
    projectId: config.projectId,
    databaseURL: config.databaseURL // Realtime Database URL from config
  });
} catch (e) {
  console.error("Firebase Admin initialization error:", e);
}

const rtdb = admin.database();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Middleware to verify Firebase ID Token
  const verifyToken = async (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const idToken = authHeader.split("Bearer ")[1];
    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      req.user = decodedToken;
      next();
    } catch (error) {
      console.error("Token verification error:", error);
      res.status(401).json({ error: "Invalid token" });
    }
  };

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // POST /api/meals → vytvoření jídla
  app.post("/api/meals", verifyToken, async (req: any, res) => {
    try {
      const meal = {
        ...req.body,
        userId: req.user.uid,
        createdAt: admin.database.ServerValue.TIMESTAMP,
      };
      const newMealRef = rtdb.ref("meals").push();
      await newMealRef.set(meal);
      res.status(201).json({ id: newMealRef.key, ...meal });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/meals → seznam jídel
  app.get("/api/meals", verifyToken, async (req: any, res) => {
    try {
      const date = req.query.date as string;
      const ref = rtdb.ref("meals");
      
      // RTDB queries are limited to one filter. We filter by userId and then manually by date.
      const snapshot = await ref.orderByChild("userId").equalTo(req.user.uid).once("value");
      const mealsData = snapshot.val() || {};
      
      let meals = Object.keys(mealsData).map(key => ({
        id: key,
        ...mealsData[key]
      }));

      if (date) {
        meals = meals.filter(m => m.date === date);
      }

      // Sort by date desc
      meals.sort((a, b) => b.date.localeCompare(a.date));

      res.json(meals);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // PUT /api/meals/:id → update
  app.put("/api/meals/:id", verifyToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const mealRef = rtdb.ref(`meals/${id}`);
      const snapshot = await mealRef.once("value");
      const meal = snapshot.val();

      if (!meal || meal.userId !== req.user.uid) {
        return res.status(404).json({ error: "Meal not found or unauthorized" });
      }

      await mealRef.update({
        ...req.body,
        updatedAt: admin.database.ServerValue.TIMESTAMP,
      });
      res.json({ id, ...req.body });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // DELETE /api/meals/:id → delete
  app.delete("/api/meals/:id", verifyToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const mealRef = rtdb.ref(`meals/${id}`);
      const snapshot = await mealRef.once("value");
      const meal = snapshot.val();

      if (!meal || meal.userId !== req.user.uid) {
        return res.status(404).json({ error: "Meal not found or unauthorized" });
      }

      await mealRef.remove();
      res.status(24).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/summary?date=YYYY-MM-DD
  app.get("/api/summary", verifyToken, async (req: any, res) => {
    try {
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ error: "Date is required" });

      const ref = rtdb.ref("meals");
      const snapshot = await ref.orderByChild("userId").equalTo(req.user.uid).once("value");
      const mealsData = snapshot.val() || {};

      const meals = Object.keys(mealsData)
        .map(key => mealsData[key])
        .filter(m => m.date === date);

      const summary = meals.reduce((acc, m) => {
        acc.totalCalories += Number(m.calories || 0);
        acc.totalProtein += Number(m.protein || 0);
        acc.totalCarbs += Number(m.carbs || 0);
        acc.totalFat += Number(m.fat || 0);
        acc.mealCount += 1;
        return acc;
      }, {
        date,
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        mealCount: 0
      });

      res.json(summary);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // GET /api/export → export dat do CSV
  app.get("/api/export", verifyToken, async (req: any, res) => {
    try {
      const ref = rtdb.ref("meals");
      const snapshot = await ref.orderByChild("userId").equalTo(req.user.uid).once("value");
      const mealsData = snapshot.val() || {};

      const meals = Object.keys(mealsData)
        .map(key => ({ id: key, ...mealsData[key] }));
      
      meals.sort((a, b) => b.date.localeCompare(a.date));
      
      const header = "Date,Name,Calories,Protein,Carbs,Fat\n";
      const rows = meals.map(m => 
        `"${m.date}","${m.name}",${m.calories},${m.protein},${m.carbs},${m.fat}`
      ).join("\n");

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=meals_export.csv');
      res.status(200).send(header + rows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
