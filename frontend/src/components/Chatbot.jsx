import { useState } from "react";
import { FaRobot, FaTimes } from "react-icons/fa";

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Xin chào! Tôi có thể giúp gì cho bạn?" },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { sender: "user", text: input }];
    setMessages(newMessages);

    // 🚀 API AI sau này sẽ xử lý ở đây
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Tính năng AI đang được phát triển 😎" },
      ]);
    }, 600);

    setInput("");
  };

  return (
    <>
      {/* Nút Chatbot nổi */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 bg-black text-white p-4 rounded-full shadow-xl hover:scale-110 transition-all z-50"
      >
        <FaRobot size={26} />
      </button>

      {/* Hộp chat */}
      {open && (
        <div className="fixed bottom-20 right-6 bg-white shadow-xl w-80 h-96 rounded-xl flex flex-col z-50">
          {/* Header */}
          <div className="flex justify-between items-center p-3 bg-black text-white rounded-t-xl">
            <p className="font-semibold">Chatbot AI</p>
            <button onClick={() => setOpen(false)}>
              <FaTimes size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`p-2 rounded-lg max-w-[75%] ${
                  msg.sender === "bot"
                    ? "bg-gray-200 text-gray-800"
                    : "bg-black text-white ml-auto"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t flex gap-2">
            <input
              className="flex-1 border px-3 py-2 rounded-lg"
              placeholder="Nhập tin nhắn..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={sendMessage}
              className="bg-black text-white px-4 rounded-lg"
            >
              Gửi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
