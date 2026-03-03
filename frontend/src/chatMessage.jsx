import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ChatMessage({ role, content }) {
  return (
    <div className={`my-2 ${role === "user" ? "text-right" : "text-left"}`}>
      <div
        className={`inline-block p-3 rounded-2xl shadow-md ${
          role === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-black"
        }`}
        style={{ maxWidth: "75%", whiteSpace: "pre-wrap" }}
      >
        {/* Render bot text with Markdown */}
        {role === "assistant" ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        ) : (
          content
        )}
      </div>
    </div>
  );
}
