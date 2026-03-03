import React, { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const messagesEndRef = useRef(null);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const login = () => {
    if (username && password) setIsLoggedIn(true);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    setMessages([]);
  };

  const sendMessage = () => {
    if (!userInput && !selectedImage && !selectedFile) return;

    const newMsg = { sender: 'You', text: userInput };

    if (selectedImage) {
      const reader = new FileReader();
      reader.onload = () => {
        newMsg.image = reader.result;
        setMessages(prev => [...prev, newMsg]);
        sendToBackend(userInput);
      };
      reader.readAsDataURL(selectedImage);
      setSelectedImage(null);
    } else if (selectedFile) {
      newMsg.file = selectedFile.name;
      setMessages(prev => [...prev, newMsg]);
      sendToBackend(userInput);
      setSelectedFile(null);
    } else {
      setMessages(prev => [...prev, newMsg]);
      sendToBackend(userInput);
    }

    setUserInput('');
  };

  const sendToBackend = (question) => {
    if (!question) return;
    fetch('http://127.0.0.1:5000/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    })
      .then(res => res.json())
      .then(data => {
        setMessages(prev => [...prev, { sender: 'Bot', text: data.answer }]);
      })
      .catch(err => {
        console.error("Backend error:", err);
        setMessages(prev => [...prev, { sender: 'Bot', text: "Error: Could not reach server" }]);
      });
  };

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support speech recognition");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.start();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setUserInput(transcript);
      sendMessage();
    };
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg space-y-4">
        {!isLoggedIn ? (
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-center">🔒 Secure Chat Login</h1>
            <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full p-2 border rounded" />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full p-2 border rounded" />
            <button onClick={login} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Login</button>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">🗨️ AI Chatbot</h2>
            <div className="h-64 overflow-y-auto border p-2 bg-gray-50 rounded">
              {messages.map((msg, idx) => (
                <div key={idx} className="mb-2">
                  <p><strong>{msg.sender}:</strong> {msg.text}</p>
                  {msg.image && <img src={msg.image} alt="User Upload" className="mt-1 max-h-40" />}
                  {msg.file && <a href="#" className="text-blue-600 underline">{msg.file}</a>}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <input value={userInput} onChange={e => setUserInput(e.target.value)} placeholder="Type your message..." className="w-full p-2 border rounded" />
            <div className="flex space-x-2">
              <button onClick={sendMessage} className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700">Send</button>
              <button onClick={startVoice} className="flex-1 bg-purple-600 text-white py-2 rounded hover:bg-purple-700">🎤 Speak</button>
            </div>
            <div className="space-y-2">
              <label className="block">Attach Image:</label>
              <input type="file" accept="image/*" onChange={e => setSelectedImage(e.target.files[0])} />
              <label className="block">Attach File:</label>
              <input type="file" onChange={e => setSelectedFile(e.target.files[0])} />
            </div>
            <button onClick={logout} className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700">Logout</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
