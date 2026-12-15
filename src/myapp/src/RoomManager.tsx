//XserverのPHPを使用したWeb通信を使用してます。
const API_BASE = "https://amkramakaru.xsrv.jp/api";
export type RoomStatus = {
    type: "room_status";
    roomId: string;
    exists: boolean;
    peerCount: number;
    unitMs: number | null;
};

export type JoinedResponse = {
    type: "joined";
    roomId: string;
    peerCount: number;
    unitMs: number;
    isNewRoom: boolean;
    lastMessageId: number;
};
export type ErrorResponse = {
    type: "error";
    message: string;
};

export async function checkRoom(
    roomId: string
): Promise<RoomStatus | ErrorResponse> {

    const response = await fetch(`${API_BASE}/check_room.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            roomId: roomId.trim(),
        }),
    });

    const data = await response.json();

    return data;
}


export async function joinRoom(
    roomId: string,
    clientId: string,
    unitMs: number
): Promise<JoinedResponse | ErrorResponse> {

    const response = await fetch(`${API_BASE}/join.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            roomId: roomId.trim(),
            clientId,
            unitMs,
        }),
    });

    const data = await response.json();

    return data;
}

export async function leaveRoom(
    roomId: string,
    clientId: string
): Promise<void> {

    const response = await fetch(`${API_BASE}/leave.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            roomId,
            clientId,
        }),
    });

    if (!response.ok) {
        throw new Error("Failed to leave room");
    }
}


export async function sendMorse(
    roomId: string,
    clientId: string,
    type: "morse_start" | "morse_end",
    timestamp: number
): Promise<void> {

    const response = await fetch(`${API_BASE}/send.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            roomId,
            clientId,
            type,
            timestamp,
        }),
    });

    if (!response.ok) {
        throw new Error("Failed to send Morse");
    }
}


export type PollMessage = {
    id: number;
    type: "morse_start" | "morse_end";
    timestamp: number;
};

export type PollResponse = {
    type: "poll";
    messages: PollMessage[];
    lastMessageId: number;
    peerCount: number;
};


export async function pollMessages(
    roomId: string,
    clientId: string,
    lastMessageId: number
): Promise<PollResponse | ErrorResponse> {

    const response = await fetch(`${API_BASE}/poll.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            roomId,
            clientId,
            lastMessageId,
        }),
    });

    const data = await response.json();

    return data;
}