// src/socket.js
import { io } from "socket.io-client";

const socket = io(process.env.REACT_APP_API_URL, {
  autoConnect: true,
  transports: ["websocket"],
});

console.log("🧠 SOCKET INSTANCE CREATED");

export default socket;