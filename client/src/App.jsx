import { useRef } from "react";
import { useState } from "react";
import { useEffect } from "react";

function App() {
  // const [room, setRoom] = useState("lobby");
  const [myId, setMyId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = new WebSocket("ws://localhost:8080");

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setChatLog((prev) => [...prev, `${data.fromRoom}: ${data.text}`]);
    };

    return () => socketRef.current.close();
  }, []);

  // Tell the server who I am
  const registerMe = () => {
    socketRef.current.send(JSON.stringify({ type: "register", myId: myId }));
    alert(`Registered as ${myId}`);
  };

  // Send to a specific ID
  const sendPrivate = () => {
    const payload = {
      type: "private_chat",
      targetId: targetId,
      message: message,
    };
    socketRef.current.send(JSON.stringify(payload));
    // Add my own message to my screen too
    setChatLog((prev) => [...prev, `Me to ${targetId}: ${message}`]);
    setMessage("");
  };
  return (
    <div style={{ padding: "20px" }}>
      <div>
        <input
          placeholder="My ID (e.g. Alice)"
          value={myId}
          onChange={(e) => setMyId(e.target.value)}
        />
        <button onClick={registerMe}>Login</button>
      </div>
      <hr />
      <div>
        <input
          placeholder="Recipient ID (e.g. Bob)"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
        />
        <input
          placeholder="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button onClick={sendPrivate}>Send Private Message</button>
      </div>
      <ul>
        {chatLog.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
    </div>
  );
}
export default App;
