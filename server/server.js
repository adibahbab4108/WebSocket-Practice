// const { WebSocketServer } = require("ws");

// // Create a server on port 8080
// const wss = new WebSocketServer({ port: 8080 });

// // This object will look like: { "room1": [ws1, ws2], "room2": [ws3] }
// const rooms = {};

// wss.on("connection", (ws) => {
//   console.log("New client connected!");
//   let currentUserId = null;

//   // Listen for messages from the client
//   ws.on("message", (rawData) => {
//     // 1. Turn the string back into a JavaScript Object
//     // Expecting { type: 'join' or 'chat', room: 'abc', message: '...' }
//     const parsed = JSON.parse(data);
//     const { type, room, message } = parsed;

//     if (type === "join") {
//       // 2. Create the room if it doesn't exist
//       if (!rooms[room]) {
//         rooms[room] = [];
//       }
//       // 3. Add this user (ws) to the room list
//       rooms[room].push(ws);
//       console.log(`User joined room: ${room}`);
//     }

//     if (type === "chat") {
//       // 4. Only send the message to people in the SAME room
//       if (rooms[room]) {
//         rooms[room].forEach((client) => {
//           if (client.readyState === 1) {
//             client.send(JSON.stringify({ text: message, fromRoom: room }));
//           }
//         });
//       }
//     }
//   });

//   ws.on("close", () => {
//     // Advanced Tip: In a real app, you'd remove the ws from the rooms object here
//     console.log("Client left");
//   });
// });

// console.log("WebSocket server is running on ws://localhost:8080");

const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8080 });

// The Phonebook: { "user_123": socket_connection }
const clients = new Map();

wss.on('connection', (ws) => {
  let currentUserId = null;

  ws.on('message', (rawData) => {
    const data = JSON.parse(rawData);
    const { type, myId, targetId, message } = data;

    // 1. IDENTIFY: When a user connects, they "register" their ID
    if (type === 'register') {
      currentUserId = myId;
      clients.set(myId, ws);
      console.log(`User ${myId} is now online`);
    }

    // 2. PRIVATE MESSAGE: Find the target user and send only to them
    if (type === 'private_chat') {
      const targetSocket = clients.get(targetId);

      if (targetSocket && targetSocket.readyState === 1) {
        targetSocket.send(JSON.stringify({
          from: currentUserId,
          text: message,
          isPrivate: true
        }));
      } else {
        // Optional: Tell the sender the person is offline
        ws.send(JSON.stringify({ text: "User is offline", from: "System" }));
      }
    }
  });

  ws.on('close', () => {
    if (currentUserId) {
      clients.delete(currentUserId);
      console.log(`User ${currentUserId} went offline`);
    }
  });
});