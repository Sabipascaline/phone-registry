// Backend: serves the website, stores phone descriptions off-chain, reads the contract
require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

const CONTRACT = process.env.CONTRACT || "0x507Bd735F7f1525abFF649cdBed5508360ed1611";
const RPC_URL = process.env.RPC_URL || "https://sepolia.drpc.org";
const ABI = [
  "function isDealer(address) view returns (bool)",
  "function getPhone(bytes32) view returns (address owner, bool isStolen)",
];
const registry = new ethers.Contract(CONTRACT, ABI, new ethers.JsonRpcProvider(RPC_URL));

const DB = path.join(__dirname, "data.json");
const load = () => (fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : {});

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/ethers", express.static(path.join(__dirname, "node_modules/ethers/dist")));

// Anyone can check a phone, no wallet needed
app.get("/api/phones/:hash", async (req, res) => {
  const { hash } = req.params;
  if (!ethers.isHexString(hash, 32)) return res.status(400).json({ error: "Invalid hash" });
  try {
    const [owner, isStolen] = await registry.getPhone(hash);
    res.json({
      registered: owner !== ethers.ZeroAddress,
      owner,
      isStolen,
      description: load()[hash] || "",
    });
  } catch {
    res.status(502).json({ error: "Could not reach the blockchain" });
  }
});

// Only an approved dealer can save a description (proved with a wallet signature)
app.post("/api/phones", async (req, res) => {
  const { hash, description, signature } = req.body || {};
  if (!ethers.isHexString(hash, 32) || typeof description !== "string" || description.length > 100) {
    return res.status(400).json({ error: "Invalid data" });
  }
  try {
    const signer = ethers.verifyMessage(`${hash}:${description}`, signature);
    if (!(await registry.isDealer(signer))) return res.status(403).json({ error: "Not a dealer" });
    const db = load();
    db[hash] = description;
    fs.writeFileSync(DB, JSON.stringify(db, null, 2));
    res.json({ saved: true });
  } catch {
    res.status(400).json({ error: "Could not verify the request" });
  }
});

app.listen(3000, () => console.log("Open http://localhost:3000"));