import React from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { RiRobot2Line } from "react-icons/ri";
import { FiSearch } from "react-icons/fi";
import { MessageDisplayProps, Message, StructuredContent } from "./types";
export const MessageDisplay: React.FC<MessageDisplayProps> = ({
  messages,
  isSearching,
  error,
  renderStructuredContent,
}) => {
  return (
    <div className="px-4 sm:px-5 pt-4 pb-28 sm:pb-32 space-y-4">
      {messages.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center text-center pt-16 pb-8 px-6">
          <div className="grid place-items-center w-12 h-12 rounded-2xl bg-ocean-aqua/10 border border-ocean-aqua/25 mb-4">
            <RiRobot2Line className="w-6 h-6 text-ocean-aqua" />
          </div>
          <p className="font-display text-lg text-ocean-ice">Ask anything</p>
          <p className="text-sm text-ocean-mist mt-1 max-w-sm">
            Skills, projects, experience — or how to get in touch.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="bg-red-950/50 text-red-200 border border-red-500/30 rounded-2xl px-4 py-3 text-sm leading-snug break-words"
        >
          {error.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()}
        </div>
      )}

      {messages.map((message, index) => (
          <div
            key={`${message.type}-${index}-${message.timestamp.getTime()}`}
            className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.type === "assistant" && (
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-ocean-surface border border-ocean-aqua/25 flex items-center justify-center mr-2.5 flex-shrink-0 mt-0.5">
                <RiRobot2Line className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-ocean-aqua" />
              </div>
            )}
            <div
              className={`max-w-[85%] sm:max-w-[78%] px-3.5 py-2.5 text-[13px] sm:text-sm leading-relaxed ${
                message.type === "user"
                  ? "bg-ocean-aqua text-ocean-midnight rounded-2xl rounded-br-md"
                  : "bg-ocean-surface text-ocean-ice border border-white/8 rounded-2xl rounded-bl-md"
              }`}
            >
              {message.type === "assistant" &&
              index === messages.length - 1 &&
              message.content === "..." ? (
                isSearching ? (
                  <SearchingIndicator />
                ) : (
                  <ThinkingIndicator />
                )
              ) : (
                <MessageContent
                  message={message}
                  renderStructuredContent={renderStructuredContent}
                />
              )}
              <div
                className={`mt-1.5 text-[10px] ${
                  message.type === "user"
                    ? "text-ocean-midnight text-right"
                    : "text-ocean-mist/60"
                }`}
              >
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>
      ))}
    </div>
  );
};

/**
 * Message content component
 */
const MessageContent: React.FC<{
  message: Message;
  renderStructuredContent: (content: StructuredContent) => React.ReactNode;
}> = ({ message, renderStructuredContent }) => {
  return (
    <>
      {message.content && message.content.trim() && (
        <div
          className="prose prose-invert prose-sm max-w-none text-ocean-ice/90 leading-relaxed [&_p]:text-[13px] sm:[&_p]:text-sm [&_a]:text-ocean-aqua [&_code]:text-ocean-cyan [&_code]:bg-black/30 [&_code]:px-1 [&_code]:rounded"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(
              marked.parse(message.content).toString()
            ),
          }}
        />
      )}

      {message.content &&
        message.content.trim() &&
        message.structuredContent && (
          <div className="my-3 border-t border-white/10"></div>
        )}

      {message.structuredContent &&
        renderStructuredContent(message.structuredContent)}
    </>
  );
};

/**
 * Animated searching indicator - compact pill style
 */
const SearchingIndicator: React.FC = () => {
  return (
    <div className="inline-flex items-center gap-2 py-0.5">
      <FiSearch className="w-3.5 h-3.5 text-ocean-teal animate-pulse" />
      <span className="text-xs font-mono text-ocean-teal tracking-wide">
        Searching…
      </span>
    </div>
  );
};

const ThinkingIndicator: React.FC = () => {
  return (
    <div className="inline-flex items-center gap-2 py-0.5">
      <span className="text-xs font-mono text-ocean-mist tracking-wide">
        Thinking
      </span>
      <div className="flex gap-1 items-center">
        <span
          className="w-1.5 h-1.5 rounded-full bg-ocean-aqua animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-ocean-aqua animate-bounce"
          style={{ animationDelay: "150ms" }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-ocean-aqua animate-bounce"
          style={{ animationDelay: "300ms" }}
        />
      </div>
    </div>
  );
};
