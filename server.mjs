import express from "express";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
let uri = process.env.MONGODB_URI;
if (!uri) {
  if (process.platform === "linux") process.env.MONGOMS_DISTRO ??= "debian-12";
  fs.mkdirSync("data", { recursive: true });
  const mongo = await MongoMemoryServer.create({
    instance: { storageEngine: "wiredTiger", dbPath: process.cwd() + "/data" },
    binary: {
      version: "8.0.12",
      systemBinary: fs.existsSync(".mongo/mongod")
        ? process.cwd() + "/.mongo/mongod"
        : undefined,
      downloadDir: process.cwd() + "/.mongo",
    },
  });
  uri = mongo.getUri("roomsync");
}
await mongoose.connect(uri);
const Room = mongoose.model(
  "Room",
  new mongoose.Schema({ _id: String, rev: Number, room: Object }),
);
const app = express();
app.use(express.json({ limit: "512kb" }));
app.post("/api", async (req, res) =>
  res.json(await Room.create({ _id: randomUUID(), rev: 0, room: req.body })),
);
app.get("/api/:id", async (req, res) => {
  const r = await Room.findById(req.params.id);
  res.status(r ? 200 : 404).json(r);
});
app.put("/api/:id", async (req, res) => {
  const r = await Room.findOneAndUpdate(
    { _id: req.params.id, rev: Number(req.body.rev) },
    { $set: { room: req.body.room }, $inc: { rev: 1 } },
    { new: true },
  );
  res.status(r ? 200 : 409).json(r);
});
app.use(express.static("dist"));
app.listen(process.env.PORT || 3000, () => console.log("RoomSync ready"));
