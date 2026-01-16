"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  isError?: boolean;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "52px";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageToSend = input.trim();
    setInput("");
    setIsLoading(true);
    
    // 重置 textarea 高度
    if (textareaRef.current) {
      textareaRef.current.style.height = "52px";
    }

    try {
      let apiUrl = process.env.NEXT_PUBLIC_API_URL;
      
      if (!apiUrl) {
        throw new Error("API_URL 未設置，請在 .env.local 中設置 NEXT_PUBLIC_API_URL");
      }

      // 清理 API URL：移除尾部斜線和空格
      apiUrl = apiUrl.trim().replace(/\/+$/, "");
      
      if (!apiUrl.startsWith("http://") && !apiUrl.startsWith("https://")) {
        throw new Error("API_URL 格式錯誤：必須以 http:// 或 https:// 開頭");
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 秒超時

      const chatUrl = `${apiUrl}/chat`;
      
      const response = await fetch(chatUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: messageToSend }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = `API 請求失敗 (${response.status} ${response.statusText})`;
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorData.detail || errorMessage;
          } else {
            const errorText = await response.text();
            if (errorText) {
              errorMessage = errorText.length > 200 ? `${errorText.substring(0, 200)}...` : errorText;
            }
          }
        } catch (parseError) {
          // 如果解析錯誤失敗，使用預設訊息
          console.error("解析錯誤響應失敗:", parseError);
        }
        throw new Error(errorMessage);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("API 回傳格式錯誤：預期 JSON 格式");
      }

      const data = await response.json();
      
      if (!data || typeof data !== "object") {
        throw new Error("API 回傳格式錯誤：資料格式不正確");
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: data.answer || data.response || "抱歉，無法取得回應。",
        sources: data.sources || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("錯誤:", error);
      let errorMessage = "發生錯誤，請稍後再試。";
      
      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage = "⚠️ 請求超時：伺服器回應時間過長，請稍後再試";
        } else if (error.message.includes("API_URL 未設置")) {
          errorMessage = "⚠️ API 設定錯誤：請在專案根目錄建立 .env.local 檔案，並設置 NEXT_PUBLIC_API_URL=您的API網址";
        } else if (error.message.includes("API_URL 格式錯誤")) {
          errorMessage = `⚠️ ${error.message}`;
        } else if (
          error.message.includes("Failed to fetch") || 
          error.message.includes("NetworkError") ||
          error.message.includes("Network request failed") ||
          error.message.includes("fetch failed") ||
          error.message.includes("ERR_") ||
          error.message.includes("ECONNREFUSED") ||
          error.message.includes("ENOTFOUND")
        ) {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "未設置";
          errorMessage = `⚠️ 網路連線錯誤：無法連接到伺服器

可能的原因：
1. API 伺服器未啟動
2. API 網址設定錯誤（當前：${apiUrl}）
3. CORS 設定問題
4. 網路連線問題

請檢查：
• .env.local 中的 NEXT_PUBLIC_API_URL 是否正確
• API 伺服器是否正在運行
• 瀏覽器控制台是否有更多錯誤訊息`;
        } else if (error.message.includes("API 請求失敗") || error.message.includes("API 回傳格式錯誤")) {
          errorMessage = `⚠️ ${error.message}`;
        } else {
          errorMessage = `⚠️ ${error.message}`;
        }
      } else if (typeof error === "string") {
        errorMessage = `⚠️ ${error}`;
      }
      
      const errorMsg: Message = {
        role: "assistant",
        content: errorMessage,
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const hasApiUrl = !!apiUrl;

  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-gray-900">
      {/* 標題列 */}
      <div className="border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            RAG 智能助手
          </h1>
          {process.env.NODE_ENV === "development" && (
            <div className="flex items-center gap-2 text-sm">
              <div
                className={`h-2 w-2 rounded-full ${
                  hasApiUrl ? "bg-green-500" : "bg-red-500"
                }`}
                title={hasApiUrl ? `API: ${apiUrl}` : "API URL 未設置"}
              />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {hasApiUrl ? (
                  <span className="max-w-[200px] truncate" title={apiUrl}>
                    {apiUrl}
                  </span>
                ) : (
                  "未設置 API"
                )}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 對話區域 */}
      <div className="relative flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <h2 className="mb-2 text-2xl font-semibold text-gray-700 dark:text-gray-300">
                  歡迎使用 RAG 智能助手
                </h2>
                <p className="text-gray-500 dark:text-gray-400">
                  請輸入您的問題，我會為您提供詳細的回答
                </p>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === "user"
                    ? "bg-blue-500 text-white"
                    : message.isError
                    ? "bg-red-50 text-red-800 border-2 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700"
                    : "bg-white text-gray-900 shadow-sm dark:bg-gray-800 dark:text-gray-100"
                }`}
              >
                <div className={`whitespace-pre-wrap break-words ${message.isError ? "leading-relaxed" : ""}`}>
                  {message.content}
                </div>
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 border-t border-gray-200 pt-2 dark:border-gray-700">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      <span className="font-medium">參考來源：</span>
                      <ul className="mt-1 list-inside list-disc space-y-1">
                        {message.sources.map((source, idx) => (
                          <li key={idx}>{source}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-gray-800">
                <div className="flex space-x-2">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]"></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]"></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 輸入區域 */}
      <div className="border-t border-gray-200 bg-white px-4 py-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="輸入您的問題..."
              rows={1}
              className="flex-1 resize-none rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              style={{
                minHeight: "52px",
                maxHeight: "200px",
                overflowY: "auto",
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="flex h-[52px] w-[52px] items-center justify-center rounded-lg bg-blue-500 text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
