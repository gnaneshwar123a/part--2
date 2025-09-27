const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

mongoose
  .connect("mongodb://127.0.0.1:27017/footballDB_one", {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log("MongoDB connected to footballDB_one");
    preloadData();
  })
  .catch(err => console.log("MongoDB connection error", err));

const FootballerSchema = new mongoose.Schema({
  name: String,
  nationality: String,
  club: String,
  position: String,
  age: Number,
  goals: Number,
  assists: Number,
  appearances: Number,
  awards: [String]
});

const Footballer = mongoose.model("Footballer", FootballerSchema);

const initialData = [
  {
    "name": "Lionel Messi",
    "nationality": "Argentina",
    "club": "Inter Miami",
    "position": "Forward",
    "age": 37,
    "goals": 819,
    "assists": 362,
    "appearances": 1080,
    "awards": [
      "7x Ballon d'Or",
      "4x Champions League Winner",
      "2022 World Cup Winner"
    ]
  },
  {
    "name": "Cristiano Ronaldo",
    "nationality": "Portugal",
    "club": "Al Nassr",
    "position": "Forward",
    "age": 39,
    "goals": 890,
    "assists": 250,
    "appearances": 1200,
    "awards": [
      "5x Ballon d'Or",
      "5x Champions League Winner",
      "Euro 2016 Winner"
    ]
  },
  {
    "name": "Kylian Mbappé",
    "nationality": "France",
    "club": "Paris Saint-Germain",
    "position": "Forward",
    "age": 26,
    "goals": 300,
    "assists": 150,
    "appearances": 400,
    "awards": [
      "2018 World Cup Winner",
      "5x Ligue 1 Winner"
    ]
  },
  {
    "name": "Erling Haaland",
    "nationality": "Norway",
    "club": "Manchester City",
    "position": "Forward",
    "age": 24,
    "goals": 220,
    "assists": 60,
    "appearances": 270,
    "awards": [
      "2023 Champions League Winner",
      "Premier League Golden Boot"
    ]
  },
  {
    "name": "Kevin De Bruyne",
    "nationality": "Belgium",
    "club": "Manchester City",
    "position": "Midfielder",
    "age": 33,
    "goals": 100,
    "assists": 250,
    "appearances": 600,
    "awards": [
      "2023 Champions League Winner",
      "4x Premier League Winner"
    ]
  }
];

async function preloadData() {
  try {
    const count = await Footballer.countDocuments();
    if (count === 0) {
      await Footballer.insertMany(initialData);
      console.log("Initial football dataset loaded");
    }
  } catch (e) {
    console.log("Preload error", e);
  }
}

app.get("/players", async (req, res) => {
  try {
    const docs = await Footballer.find();
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch players" });
  }
});

app.post("/players", async (req, res) => {
  try {
    const item = new Footballer(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ error: "Failed to add player" });
  }
});

app.patch("/players/:id", async (req, res) => {
  try {
    const updated = await Footballer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: "Player not found" });
    res.json(updated);
  } catch (e) {
    res.status(400).json({ error: "Update failed" });
  }
});

app.delete("/players/:id", async (req, res) => {
  try {
    const removed = await Footballer.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: "Player not found" });
    res.json({ message: "Player deleted" });
  } catch (e) {
    res.status(400).json({ error: "Delete failed" });
  }
});

app.get("/players/queries/high-goals", async (req, res) => {
  try {
    const docs = await Footballer.find({ goals: { $gt: 500 } });
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: "Query failed" });
  }
});

app.get("/players/queries/midfielders", async (req, res) => {
  try {
    const docs = await Footballer.find({ position: "Midfielder" });
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: "Query failed" });
  }
});

app.get("/players/queries/worldcup-winners", async (req, res) => {
  try {
    const docs = await Footballer.find({ awards: { $regex: "World Cup Winner" } });
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: "Query failed" });
  }
});

app.get("/players/queries/young-high-goals", async (req, res) => {
  try {
    const docs = await Footballer.find({ age: { $lt: 30 }, goals: { $gt: 200 } });
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: "Query failed" });
  }
});

app.get("/players/queries/high-appearances", async (req, res) => {
  try {
    const docs = await Footballer.find({ appearances: { $gt: 1000 } });
    res.json(docs);
  } catch (e) {
    res.status(500).json({ error: "Query failed" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Football API listening on port ${PORT}`));
