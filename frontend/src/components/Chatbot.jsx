import { useEffect, useRef, useState } from "react";
import chatbotLogo from "../assets/chatbot-logo.png";
import {
  FaTimes,
  FaPaperPlane,
  FaTrash,
  FaShoppingBag,
  FaMagic,
} from "react-icons/fa";

const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

const quickSuggestions = [
  "Áo nam dưới 300k",
  "Áo nữ",
  "Trời nóng mặc gì?",
  "Trời mưa mặc gì?",
  "Sản phẩm bán chạy",
];

const formatCurrency = (value) => {
  return Number(value || 0).toLocaleString("vi-VN") + "đ";
};

const getFirstImage = (images) => {
  if (!Array.isArray(images)) return "";
  return images.find((img) => img) || "";
};

const createSessionId = () => {
  const currentSession = localStorage.getItem("centralfashion_chat_session");

  if (currentSession) {
    return currentSession;
  }

  const newSession = `guest-${Date.now()}`;
  localStorage.setItem("centralfashion_chat_session", newSession);
  return newSession;
};

const ChatbotLogo = ({ size = "md" }) => {
  const wrapperSize = size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const imageSize = size === "lg" ? "h-11 w-11" : "h-9 w-9";

  return (
    <div
      className={`${wrapperSize} flex flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-white/30`}
    >
      <img
        src={chatbotLogo}
        alt="CentralFashion AI Stylist"
        className={`${imageSize} object-contain`}
      />
    </div>
  );
};

const FloatingChatbotLogo = () => {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="flex h-[58px] w-[58px] items-center justify-center overflow-hidden rounded-full bg-white shadow-md">
        <img
          src={chatbotLogo}
          alt="CentralFashion AI Stylist"
          className="h-[56px] w-[56px] object-contain"
        />
      </div>

      <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full bg-green-400 ring-2 ring-white"></span>

      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black text-white shadow-md">
        <FaMagic size={11} />
      </span>
    </div>
  );
};

const ProductCard = ({ product }) => {
  const image = getFirstImage(product.image);
  const availableSizes = product.availableSizes || [];
  const reasons = product.matchReasons || [];

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex gap-3 p-3">
        <div className="h-[72px] w-[72px] flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
          {image ? (
            <img
              src={image}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] text-gray-400">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900">
            {product.name}
          </p>

          <p className="mt-1 text-sm font-bold text-red-600">
            {formatCurrency(product.price)}
          </p>

          <div className="mt-2 flex flex-wrap gap-1">
            {availableSizes.length > 0 ? (
              availableSizes.map((size) => (
                <span
                  key={size}
                  className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700"
                >
                  Size {size}
                </span>
              ))
            ) : (
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] text-red-600">
                Tạm hết hàng
              </span>
            )}
          </div>

          {reasons.length > 0 && (
            <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-gray-500">
              Vì: {reasons.slice(0, 3).join(", ")}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-gray-100 px-3 py-2">
        <a
          href={`/product/${product._id}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-black px-3 py-2 text-xs font-medium text-white transition hover:bg-gray-800"
        >
          <FaShoppingBag size={12} />
          Xem chi tiết sản phẩm
        </a>
      </div>
    </div>
  );
};

const TypingIndicator = () => {
  return (
    <div className="flex max-w-[88%] items-center gap-2 rounded-2xl rounded-bl-md bg-white px-3 py-2 text-sm text-gray-600 shadow-sm ring-1 ring-gray-100">
      <FaMagic className="text-gray-500" />
      <span>AI Stylist đang tìm sản phẩm</span>
      <span className="flex gap-1">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500"></span>
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500 [animation-delay:120ms]"></span>
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-500 [animation-delay:240ms]"></span>
      </span>
    </div>
  );
};

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Xin chào, mình là CentralFashion AI Stylist. Mình có thể tư vấn sản phẩm, gợi ý outfit, tìm sản phẩm theo ngân sách và hỗ trợ chọn size cho bạn.",
      products: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    setSessionId(createSessionId());
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (customMessage) => {
    const messageText = customMessage || input;

    if (!messageText.trim() || loading) return;

    const activeSessionId = sessionId || createSessionId();

    const userMessage = {
      sender: "user",
      text: messageText,
      products: [],
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${backendUrl}/api/chatbot/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: messageText,
          sessionId: activeSessionId,
        }),
      });

      const data = await response.json();

      const botMessage = {
        sender: "bot",
        text:
          data.reply ||
          "Mình đã nhận được yêu cầu của bạn nhưng chưa có phản hồi phù hợp.",
        products: data.products || [],
        intent: data.intent,
      };

      setMessages((prev) => [...prev, botMessage]);

      if (data.sessionId) {
        localStorage.setItem("centralfashion_chat_session", data.sessionId);
        setSessionId(data.sessionId);
      }
    } catch (error) {
      console.log("Chatbot frontend error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Xin lỗi, hiện tại mình chưa thể kết nối đến trợ lý mua sắm. Bạn kiểm tra backend đã chạy chưa nhé.",
          products: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    const currentSession = sessionId;

    setMessages([
      {
        sender: "bot",
        text: "Mình đã làm mới cuộc trò chuyện. Bạn muốn tìm sản phẩm nào hôm nay?",
        products: [],
      },
    ]);

    const newSession = `guest-${Date.now()}`;
    localStorage.setItem("centralfashion_chat_session", newSession);
    setSessionId(newSession);

    try {
      if (currentSession) {
        await fetch(`${backendUrl}/api/chatbot/history/${currentSession}`, {
          method: "DELETE",
        });
      }
    } catch (error) {
      console.log("Clear chat error:", error);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-50 flex h-[68px] w-[68px] items-center justify-center rounded-full bg-white text-black shadow-2xl ring-1 ring-black/10 transition-all hover:scale-110 hover:shadow-black/20"
          aria-label="Open chatbot"
        >
          <FloatingChatbotLogo />
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[540px] w-[360px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/10">
          {/* Header */}
          <div className="bg-gradient-to-r from-black via-gray-900 to-black p-3.5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <ChatbotLogo size="lg" />

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight">
                    CentralFashion AI Stylist
                  </p>
                  <p className="mt-0.5 truncate text-xs text-gray-300">
                    AI Shopping Assistant
                  </p>
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center gap-1">
                <button
                  onClick={clearChat}
                  className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
                  title="Xóa hội thoại"
                >
                  <FaTrash size={13} />
                </button>

                <button
                  onClick={() => setOpen(false)}
                  className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
                  title="Đóng"
                >
                  <FaTimes size={17} />
                </button>
              </div>
            </div>

            <div className="mt-3 rounded-2xl bg-white/10 p-2.5 text-[11px] leading-relaxed text-gray-200">
              Mẹo: Thử hỏi “áo nam dưới 300k”, “trời nóng mặc gì?” hoặc “gợi ý outfit đi chơi”.
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 p-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`flex max-w-[90%] flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                      msg.sender === "user"
                        ? "rounded-br-md bg-black text-white"
                        : "rounded-bl-md bg-white text-gray-800 ring-1 ring-gray-100"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.products?.length > 0 && (
                    <div className="w-full">
                      {msg.products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && <TypingIndicator />}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions + Input */}
          <div className="border-t border-gray-100 bg-white px-3 py-3">
            <div className="mb-2.5 flex gap-2 overflow-x-auto pb-1">
              {quickSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                  className="whitespace-nowrap rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 transition hover:border-black hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                className="min-w-0 flex-1 rounded-2xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-black focus:bg-white"
                placeholder="Nhập nhu cầu mua sắm..."
                value={input}
                disabled={loading}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessage();
                  }
                }}
              />

              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-black text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <FaPaperPlane size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;