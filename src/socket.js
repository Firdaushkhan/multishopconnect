// src/socket.js
import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  autoConnect: true,
  transports: ["websocket"], // force websocket
});

console.log("🧠 SOCKET INSTANCE CREATED");

export default socket;
