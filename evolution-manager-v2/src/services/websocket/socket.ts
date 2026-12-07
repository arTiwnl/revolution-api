import { io, Socket } from "socket.io-client";

// Store active sockets, keyed by server URL. Multiple components (e.g. Chat/index.tsx
// and Chat/messages.tsx) connect to the same URL concurrently, so we reference-count
// consumers instead of tearing the socket down whenever any single consumer unmounts.
const activeSockets = new Map<string, Socket>();
const refCounts = new Map<string, number>();

export interface WebSocketConnection {
  readonly url: string;
  on: (event: string, callback: (data: any) => void) => void;
  off: (event: string, callback: (data: any) => void) => void;
  connect: () => void;
  disconnect: () => void;
}

export const connectSocket = (serverUrl: string): WebSocketConnection => {
  refCounts.set(serverUrl, (refCounts.get(serverUrl) ?? 0) + 1);

  const existingSocket = activeSockets.get(serverUrl);
  if (existingSocket) {
    return createSocketWrapper(existingSocket, serverUrl);
  }

  // Create new socket connection
  const socket = io(serverUrl, {
    transports: ["websocket", "polling"],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    timeout: 20000,
  });

  // Store socket
  activeSockets.set(serverUrl, socket);

  // Set up connection event handlers
  socket.on("connect", () => {
    console.log(`✅ WebSocket connected to ${serverUrl}`);
  });

  socket.on("disconnect", (reason) => {
    console.log(`❌ WebSocket disconnected from ${serverUrl}:`, reason);
  });

  socket.on("connect_error", (error) => {
    console.error(`🚫 WebSocket connection error to ${serverUrl}:`, error);
  });

  socket.on("reconnect", (attemptNumber) => {
    console.log(`🔄 WebSocket reconnected to ${serverUrl} after ${attemptNumber} attempts`);
  });

  socket.on("reconnect_error", (error) => {
    console.error(`🔄❌ WebSocket reconnection error to ${serverUrl}:`, error);
  });

  return createSocketWrapper(socket, serverUrl);
};

export const disconnectSocket = (connection: WebSocketConnection): void => {
  const url = connection?.url;
  if (!url || !activeSockets.has(url)) return;

  const remaining = (refCounts.get(url) ?? 1) - 1;

  if (remaining > 0) {
    refCounts.set(url, remaining);
    return;
  }

  // Last consumer released the socket - actually tear it down.
  console.log(`🔌 Disconnecting socket for ${url}`);
  activeSockets.get(url)?.disconnect();
  activeSockets.delete(url);
  refCounts.delete(url);
};

// Create a wrapper that provides a consistent interface
const createSocketWrapper = (socket: Socket, url: string): WebSocketConnection => {
  return {
    url,
    on: (event: string, callback: (data: any) => void) => {
      socket.on(event, callback);
    },
    off: (event: string, callback: (data: any) => void) => {
      // Pass the specific callback - `socket.off(event)` with no handler would remove
      // every listener for that event, including ones registered by other components
      // sharing this same socket instance.
      socket.off(event, callback);
    },
    connect: () => {
      if (!socket.connected) {
        socket.connect();
      }
    },
    disconnect: () => {
      socket.disconnect();
    },
  };
};

// Cleanup function to disconnect all sockets
export const disconnectAllSockets = (): void => {
  console.log("🧹 Disconnecting all websockets...");
  for (const [url, socket] of activeSockets.entries()) {
    console.log(`🔌 Disconnecting socket for ${url}`);
    socket.disconnect();
  }
  activeSockets.clear();
  refCounts.clear();
};

// Export for debugging
export const getActiveSockets = () => activeSockets;
