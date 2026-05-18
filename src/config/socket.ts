import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";

let io: SocketServer;

export function initSocket(server: HttpServer): SocketServer {
  io = new SocketServer(server, {
    cors: { origin: "*" },
  });
  return io;
}

export function getIO(): SocketServer {
  if (!io) throw new Error("Socket.IO not initialised");
  return io;
}
