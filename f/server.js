import express from "express";
import bodyParser from "body-parser";
import path from "path";

const app = express();
const port = 3001;
const __dirname = path.resolve();

// Serve static React build
app.use(express.static(path.join(__dirname, "dist"))); // or "dist" if Vite

app.use(bodyParser.json());

let senderIds = [
  {
    id: "1",
    name: "COMPANY",
    details: "Status: Active • Type: Alphanumeric",
    limit: 1000,
  },
  {
    id: "2",
    name: "+1234567890",
    details: "Status: Pending • Type: Numeric",
    limit: null,
  },
];

app.get("/api/sender-ids", (req, res) => {
  res.json(senderIds);
});

app.put("/api/sender-ids/:id", (req, res) => {
  const { id } = req.params;
  const { limit } = req.body;

  const senderId = senderIds.find((s) => s.id === id);

  if (senderId) {
    senderId.limit = limit;
    res.json(senderId);
  } else {
    res.status(404).json({ error: "Sender ID not found" });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
