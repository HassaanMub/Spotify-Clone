const express = require("express");
const axios = require("axios");
const cors = require("cors");
const app = express();
app.use(cors());

app.get("/search", async (req, res) => {
  const q = req.query.q;
  try {
    const response = await axios.get(`https://api.deezer.com/search?q=${q}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).send("Error fetching from Deezer");
  }
});

app.get("/artist/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const response = await axios.get(`https://api.deezer.com/artist/${id}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).send("Error fetching artist from Deezer");
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));