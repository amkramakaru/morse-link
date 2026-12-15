import { WebSocketServer } from "ws";
import { handleJoin, handleMorse, leaveRoom, ClientMessage, handleCheckRoom } from "./room";

const PORT = 12345;

const wss = new WebSocketServer({ port: PORT, host: "0.0.0.0" });

console.log(`WebSocket server running on ws://localhost:${PORT}`);

wss.on("connection", (ws) => {
  console.log("Client connected");

  ws.on("message", (raw) => {
    let message: ClientMessage;

    try {
      message = JSON.parse(raw.toString());
    }
    catch {
      ws.send(JSON.stringify({ type: "error", message: "Invalid JSON" }));
      return;
    }

    if (message.type === "join") {
      handleJoin(ws, message.roomId, message.unitMs);
      return;
    }

    if (message.type === "morse_start" || message.type === "morse_end") {
      handleMorse(ws, message);
      return;
    }

    if (message.type === "check_room") {
      handleCheckRoom(ws, message.roomId);
      return;
    }


  });

  ws.on("close", () => {
    leaveRoom(ws);
    console.log("Client disconnected");
  });

  ws.on("error", (err) => {
    console.error(err);
  });
});
