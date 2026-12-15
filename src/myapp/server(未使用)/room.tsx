import { WebSocket } from "ws";

export type ClientMessage =
    | { type: "check_room"; roomId: string }
    | { type: "join"; roomId: string; unitMs: number }
    | { type: "morse_start"; timestamp: number }
    | { type: "morse_end"; timestamp: number };

export type ServerMessage =
    | { type: "joined"; roomId: string; peerCount: number; isNewRoom: boolean; unitMs: number }
    | { type: "room_status"; roomId: string; exists: boolean; peerCount: number; unitMs: number | null }
    | { type: "peer_count"; peerCount: number }
    | { type: "morse_start"; timestamp: number }
    | { type: "morse_end"; timestamp: number }
    | { type: "error"; message: string };


// roomId → Set<WebSocket>
type Room = { clients: Set<WebSocket>; unitMs: number };
const rooms = new Map<string, Room>();
// ws → roomId
const clientRooms = new Map<WebSocket, string>();

// メッセージ送信
function send(ws: WebSocket, message: ServerMessage) {
    if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
    }
}

// room 内全員に送信
function broadcast(roomId: string, message: ServerMessage, except?: WebSocket) {
    const room = rooms.get(roomId);
    if (!room) return;

    for (const client of room.clients) {
        if (client === except) continue;
        send(client, message);
    }
}

// ルーム退出
export function leaveRoom(ws: WebSocket) {
    const roomId = clientRooms.get(ws);
    if (!roomId) return;
    const room = rooms.get(roomId);

    if (room) {
        room.clients.delete(ws);

        if (room.clients.size === 0) {
            rooms.delete(roomId);
        }
        else {
            broadcast(roomId, { type: "peer_count", peerCount: room.clients.size }, ws);
        }
    }
    clientRooms.delete(ws);
}

// JOIN 処理
export function handleJoin(ws: WebSocket, roomId: string, requestedUnitMs: number) {
    const trimmed = roomId.trim();

    if (!trimmed) {
        send(ws, { type: "error", message: "Room ID is required" });
        return;
    }

    leaveRoom(ws);
    let room = rooms.get(trimmed);
    let isNewRoom = false;

    if (!room) {
        isNewRoom = true;
        room = {
            clients: new Set<WebSocket>(),
            unitMs: requestedUnitMs
        };
        rooms.set(trimmed, room);
    }

    room.clients.add(ws);
    clientRooms.set(ws, trimmed);
    send(ws, { type: "joined", roomId: trimmed, peerCount: room.clients.size, unitMs: room.unitMs, isNewRoom });
    broadcast(trimmed, { type: "peer_count", peerCount: room.clients.size }, ws);
    console.log(`Room ${trimmed}: ${room.clients.size} client(s), unit=${room.unitMs}ms`);
}

// MORSE 処理
export function handleMorse(ws: WebSocket, message: ServerMessage) {
    const roomId = clientRooms.get(ws);

    if (!roomId) {
        send(ws, { type: "error", message: "Join a room first" });
        return;
    }

    broadcast(roomId, message, ws);
}


export function handleCheckRoom(ws: WebSocket, roomId: string) {
    const trimmed = roomId.trim();

    if (!trimmed) {
        send(ws, {
            type: "error",
            message: "Room ID is required"
        });
        return;
    }

    const room = rooms.get(trimmed);

    if (!room) {
        send(ws, {
            type: "room_status",
            roomId: trimmed,
            exists: false,
            peerCount: 0,
            unitMs: null
        });
        return;
    }

    send(ws, {
        type: "room_status",
        roomId: trimmed,
        exists: true,
        peerCount: room.clients.size,
        unitMs: room.unitMs
    });
}
