import { Server as SocketIOServer } from "socket.io";

declare global {
  var io: SocketIOServer | undefined;
}

export function getIO(): SocketIOServer | null {
  if (typeof window !== "undefined") {
    return null; // Client-side, return null
  }
  return global.io || null;
}

