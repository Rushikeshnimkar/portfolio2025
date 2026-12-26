"use client";

import ExperiencePage from "@/components/sections/ExperienceSection";
import HeroPage from "@/components/sections/HomeSection";
import About from "@/components/sections/AboutSection";
import Skills from "@/components/sections/SkillsSection";
import Contact from "@/components/sections/ContactSection";
import Projects from "@/components/sections/ProjectsSection";
import { AIChatModal } from "../components/tools/ai-chat-modal";
import { UnifiedAIInput } from "../components/tools/UnifiedAIInput";
import { useState, useEffect, useCallback } from "react";
import GitHub from "@/components/sections/GithubSection";
import dynamic from "next/dynamic";
import SmoothScroll from "../components/providers/SmoothScroll";
import { useThemeHandler, useMessageHandler, initializeChat } from "../components/tools/ai-chat/chat-utils";
import { ClippyAssistant } from "../components/ui/ClippyAssistant";
import { ThemeScope } from "@/features/theme/ThemeProvider";

const sections = {about: About, experience: ExperiencePage, skills: Skills, projects: Projects, github: GitHub};

const SceneBackground = dynamic(
  () => import("../components/atmosphere/SceneBackground"),
  { ssr: false }
);

export default function Home() {
  // Theme and Message Handlers
  const themeHandlers = useThemeHandler();
  // Lifted Chat State
  const messageHandlers = useMessageHandler(themeHandlers);
  const {
    messages,
    setMessages,
    isLoading,
    isSearching,
    error,
    setError,
    processThemeRequest,
    processMessage,
    isThemeRequest,
  } = messageHandlers;

  // UI State
  const [isInputVisible, setIsInputVisible] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [input, setInput] = useState("");

  // Initialize chat when opened
  useEffect(() => {
    if (isChatOpen) {
      if (messages.length === 0) {
        initializeChat(setMessages);
      }
      localStorage.setItem("hasInteractedWithAI", "true");
    }
  }, [isChatOpen, messages.length, setMessages, setError]);

  // Button position for sliding input
  const buttonPosition = { right: 24, bottom: 24 };

  // Handle Form Submission
  const handlePromptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Check if this is the first interaction (Chat not open yet)
    if (!isChatOpen) {
      setIsChatOpen(true);
      // We don't close input, it just expands via UnifiedAIInput state
    }

    const userMessage = {
      type: "user" as const,
      content: input.trim(),
      timestamp: new Date(),
    };

    const assistantMessage = {
      type: "assistant" as const,
      content: "...",
      timestamp: new Date(),
    };

    // Add messages locally immediately
    setMessages((prev) => [...prev, userMessage, assistantMessage]);

    // Clear input

    setInput("");

    // Process Request
    try {
      const isTheme = isThemeRequest(userMessage.content);
      const response = isTheme
        ? await processThemeRequest(userMessage.content)
        : await processMessage(userMessage.content);

      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === prev.length - 1
            ? {
              ...msg,
              content: response.content,
              structuredContent: response.structuredContent,
            }
            : msg
        )
      );
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An error occurred";
      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === prev.length - 1
            ? { ...msg, content: `Error: ${errorMessage}` }
            : msg
        )
      );
    }
  };

  // Handle AI button click - toggle input visibility
  const handleAIButtonClick = useCallback(() => {
    if (isChatOpen) {
      // If chat is open, close it
      setIsChatOpen(false);
      setIsInputVisible(false); // Also hide input
    } else if (isInputVisible) {
      // If input is visible, hide it
      setIsInputVisible(false);
    } else {
      // Show the sliding input
      setIsInputVisible(true);
    }
  }, [isChatOpen, isInputVisible]);

  // Handle close
  const handleClose = () => {
    if (isChatOpen) {
      setIsChatOpen(false);
      setIsInputVisible(false); // Fully close? Or return to input only? Usually full close.
    } else {
      setIsInputVisible(false);
    }
  };

  return (
    <SmoothScroll>
    <main
      className="main-content relative"
      id="main-content"
      data-theme-target="main-content"
    >
      <div id="page-background-base" data-theme-target="page-background-base">
        <SceneBackground />
      </div>

      <div className="min-h-screen w-full text-white overflow-x-hidden relative z-10">
        <section
          id="home"
          className="relative z-10"
          data-theme-target="home-section"
        >
          <ThemeScope id="hero"><HeroPage /></ThemeScope>
        </section>
      </div>

      {/* Main Sections with clear data attributes */}
      {themeHandlers.theme.order.map(id => {
        const Section = sections[id];
        return <section key={id} id={id} className="scroll-mt-20 relative z-10" data-theme-target={`${id}-section`}>
          <ThemeScope id={id}><Section /></ThemeScope>
        </section>;
      })}

      <section id="contact" className="scroll-mt-20 relative z-10" data-theme-target="contact-section">
        <ThemeScope id="contact"><Contact /></ThemeScope>
      </section>

      {/* Clippy AI Assistant */}
      <ClippyAssistant
        onClick={handleAIButtonClick}
        isChatOpen={isChatOpen}
        isInputVisible={isInputVisible}
        isLoading={isLoading}
        error={error}
      />

      {/* Unified Input Component - Always on top */}
      <UnifiedAIInput
        input={input}
        setInput={setInput}
        onSubmit={handlePromptSubmit}
        onClose={handleClose}
        isLoading={isLoading}
        isChatOpen={isChatOpen}
        isInputVisible={isInputVisible}
        buttonPosition={buttonPosition}
        isThemeRequest={isThemeRequest}
      />

      {/* Full Page Chat Modal - Background & Messages */}
      <AIChatModal
        isOpen={isChatOpen}
        onClose={handleClose}
        messages={messages}
        isSearching={isSearching}
        error={error}
      />

    </main>
    </SmoothScroll>
  );
}
