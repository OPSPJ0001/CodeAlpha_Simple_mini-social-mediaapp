const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// DB setup
const db = new sqlite3.Database(":memory:");
db.serialize(() => {
  db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT)");
  db.run("CREATE TABLE posts (id INTEGER PRIMARY KEY, username TEXT, content TEXT)");
});

// Register
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, password], err => {
    if(err){ res.status(500).send("Error registering user"); }
    else { res.send("User registered successfully"); }
  });
});

// Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username=? AND password=?", [username, password], (err, row) => {
    if(row){ res.send("Login successful"); }
    else { res.status(401).send("Invalid credentials"); }
  });
});

// Create post
app.post("/posts", (req, res) => {
  const { content } = req.body;
  const username = "User"; // In real app, extract from session
  db.run("INSERT INTO posts (username, content) VALUES (?, ?)", [username, content], err => {
    if(err){ res.status(500).send("Error creating post"); }
    else { res.send("Post created"); }
  });
});

// Get posts
app.get("/posts", (req, res) => {
  db.all("SELECT * FROM posts ORDER BY id DESC", [], (err, rows) => {
    res.json(rows);
  });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));