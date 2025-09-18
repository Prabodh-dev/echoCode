import { Server, type Socket } from "socket.io";

export function attachSocket(io: Server) {
  io.on("connection", (sock: Socket) => {
    sock.on("ping", () => sock.emit("pong", { t: Date.now() }));
  });
}
