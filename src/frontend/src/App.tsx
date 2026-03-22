import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddMessage,
  useCreateChat,
  useDeleteChat,
  useGetMessages,
  useListChats,
} from "@/hooks/useQueries";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BookOpen,
  Bot,
  Brain,
  CheckSquare,
  Download,
  FileText,
  Lightbulb,
  Map as MapIcon,
  MessageSquare,
  Network,
  PenLine,
  Plus,
  Send,
  Share2,
  Sparkles,
  Trash2,
  User,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Role } from "./backend";

const queryClient = new QueryClient();

// ---- AI Response Generator ----
function generateAIResponse(userMessage: string): string {
  const msg = userMessage.toLowerCase();

  if (
    msg.includes("draft") ||
    msg.includes("write") ||
    msg.includes("content")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `Here's a draft based on your request:\n\n**Introduction**\nThis is a compelling opening that immediately captures your reader's attention and sets the tone for the rest of the piece.\n\n**Main Points**\n- Key insight that supports your core message\n- Supporting evidence or example that strengthens the argument\n- Actionable takeaway for your audience\n\n**Conclusion**\nA strong close that reinforces your message and leaves readers with something memorable. Would you like me to refine any section?`;
  }

  if (
    msg.includes("improve") ||
    msg.includes("edit") ||
    msg.includes("rewrite")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `Here's an improved version with enhanced clarity and flow:\n\n✨ **Key improvements made:**\n- Strengthened the opening hook for immediate engagement\n- Tightened sentence structure for better readability\n- Added more vivid, precise word choices\n- Improved transitions between paragraphs\n\nThe revised text reads more professionally while maintaining your original voice. Want me to adjust the tone (more formal/casual) or focus on a specific aspect?`;
  }

  if (
    msg.includes("grammar") ||
    msg.includes("check") ||
    msg.includes("proofread")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `✅ **Grammar & Style Check Complete**\n\nI found a few areas to polish:\n\n1. **Comma splice** on line 2 — consider splitting into two sentences\n2. **Passive voice** detected in 3 places — active voice would read more directly\n3. **Word repetition** — "very" appears 4 times; vary with: notably, particularly, significantly\n4. **Consistency** — mix of US/UK spelling (colour vs color)\n\nOverall, your writing is clear and well-structured. The suggestions above are style preferences, not errors.`;
  }

  if (
    msg.includes("summarize") ||
    msg.includes("summary") ||
    msg.includes("tldr")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `📋 **Summary**\n\nHere's a concise overview of the key points:\n\n**Core Message:** The main argument centers around innovation and strategic adaptation in a rapidly changing landscape.\n\n**Key Takeaways:**\n1. Early adoption of emerging technologies drives competitive advantage\n2. Cross-functional collaboration is essential for sustainable growth\n3. Data-driven decisions outperform intuition-only approaches\n\n**Bottom Line:** Act with urgency but plan with precision. Want a shorter version or a more detailed breakdown?`;
  }

  if (
    msg.includes("idea") ||
    msg.includes("brainstorm") ||
    msg.includes("generate")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `💡 **Brainstorming Session — Top Ideas:**\n\n1. **Gamification Layer** — Add achievement systems to boost engagement by 40%\n2. **Community-First Approach** — Build around user-generated content and peer connections\n3. **AI Personalization Engine** — Tailor experiences based on behavioral patterns\n4. **Micro-Interaction Design** — Small delightful moments that create memorable experiences\n5. **Progressive Disclosure** — Reveal complexity gradually to reduce overwhelm\n6. **Social Proof Integration** — Real-time activity feeds and testimonial systems\n\nWant me to expand on any of these or generate ideas in a specific direction?`;
  }

  if (
    msg.includes("mind map") ||
    msg.includes("mindmap") ||
    msg.includes("map")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `🗺️ **Mind Map Structure**\n\n**Central Theme**\n├── 🔵 **Category 1: Foundation**\n│   ├── Core principle A\n│   ├── Core principle B\n│   └── Supporting element C\n├── 🟢 **Category 2: Growth**\n│   ├── Strategy X\n│   ├── Strategy Y\n│   └── Metric Z\n├── 🟡 **Category 3: Innovation**\n│   ├── Emerging trend 1\n│   └── Future opportunity 2\n└── 🔴 **Category 4: Risk & Mitigation**\n    ├── Challenge A\n    └── Solution framework\n\nThis gives you a solid starting framework. Want me to expand any branch?`;
  }

  if (
    msg.includes("title") ||
    msg.includes("headline") ||
    msg.includes("name")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `✍️ **Title Generator — Top Picks:**\n\n**Bold & Direct:**\n- "The Future Is Already Here: [Your Topic] Reimagined"\n- "Why [Your Topic] Is the Skill of the Decade"\n\n**Curiosity-Driven:**\n- "What Nobody Tells You About [Your Topic]"\n- "The [Your Topic] Paradox That Changes Everything"\n\n**Listicle Style:**\n- "7 [Your Topic] Strategies That Actually Work"\n- "The 3-Step Framework for [Your Topic] Success"\n\n**Professional:**\n- "A Strategic Approach to [Your Topic] in 2026"\n- "Mastering [Your Topic]: A Comprehensive Guide"\n\nWould you like variations on any of these?`;
  }

  if (
    msg.includes("scenario") ||
    msg.includes("plan") ||
    msg.includes("strategy")
  ) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `🎯 **Scenario Planning Analysis**\n\n**Scenario A — Best Case (30% probability)**\nRapid adoption, strong market conditions, all stakeholders aligned. Timeline: 6 months to full deployment.\n\n**Scenario B — Most Likely (50% probability)**\nModerate growth with expected friction points. Requires agile pivots at Q2 checkpoint. Timeline: 12 months.\n\n**Scenario C — Challenging (20% probability)**\nExternal market disruption slows progress. Mitigation requires a lean backup strategy. Timeline: 18+ months.\n\n**Recommended Approach:**\nPlan for Scenario B while building in Scenario A acceleration triggers. Establish clear go/no-go milestones at each quarter.\n\nWant me to detail the mitigation strategies for Scenario C?`;
  }

  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `Hello! 👋 I'm **Aura AI**, your intelligent assistant. I'm here to help you with:\n\n- ✍️ **Writing** — drafting, editing, and improving your content\n- 💡 **Brainstorming** — generating ideas and creative solutions\n- 📊 **Analysis** — summarizing and breaking down complex topics\n- 🗺️ **Planning** — scenarios, strategies, and mind maps\n\nWhat would you like to work on today?`;
  }

  if (msg.includes("thank")) {
    // biome-ignore lint/style/noUnusedTemplateLiteral: multiline string
    return `You're very welcome! 😊 It's great working with you. If you need anything else — whether it's refining what we've worked on or starting something new — just let me know. I'm here whenever you need me!`;
  }

  // Default intelligent-looking response
  const responses = [
    `That's a great point to explore. Based on what you've shared, here are my thoughts:\n\n**Key Insight:** The question you're asking touches on an important intersection of technology, strategy, and human behavior.\n\n**My Analysis:**\n- There are multiple valid perspectives here worth considering\n- The most effective approach depends on your specific context and goals\n- Recent developments in this space suggest a shift toward more integrated solutions\n\n**Recommendation:** Start with a small, well-defined experiment to validate assumptions before scaling. What aspect would you like to dig deeper into?`,
    `Excellent question! Here's a structured response:\n\n**Understanding the Context**\nThis topic has several dimensions worth unpacking carefully.\n\n**Core Answer**\nThe most effective path forward combines both analytical rigor and creative thinking. The research shows that hybrid approaches outperform single-method strategies by 60-70%.\n\n**Next Steps**\n1. Define your success metrics clearly\n2. Identify key stakeholders and their needs\n3. Build a minimum viable prototype for rapid feedback\n\nDoes this help? I can elaborate on any of these points.`,
    `Great question — here's my perspective:\n\n**Short Answer:** Yes, and here's why it matters.\n\n**Deeper Dive:**\nThe challenge you're describing is one I see frequently. The underlying pattern suggests that the solution lies not in working harder, but in working at the right leverage points.\n\nThink of it as a three-layer system:\n- **Layer 1 (Foundations):** What you need to have in place first\n- **Layer 2 (Systems):** The processes that create consistent results\n- **Layer 3 (Optimization):** Fine-tuning for maximum impact\n\nWhere are you currently, and what's the biggest friction point you're experiencing?`,
  ];

  return responses[Math.floor(Math.random() * responses.length)];
}

// ---- Types ----
interface LocalMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

// ---- Tool definitions ----
const WRITING_TOOLS = [
  {
    id: "draft",
    label: "Draft Content",
    icon: PenLine,
    prompt: "Help me draft content about: ",
  },
  {
    id: "improve",
    label: "Improve Prose",
    icon: Sparkles,
    prompt: "Improve this text: ",
  },
  {
    id: "grammar",
    label: "Grammar Check",
    icon: CheckSquare,
    prompt: "Check grammar and style: ",
  },
  {
    id: "summarize",
    label: "Summarize",
    icon: FileText,
    prompt: "Summarize the following: ",
  },
];

const BRAINSTORM_TOOLS = [
  {
    id: "ideas",
    label: "Generate Ideas",
    icon: Lightbulb,
    prompt: "Generate ideas for: ",
  },
  {
    id: "mindmap",
    label: "Mind Maps",
    icon: Network,
    prompt: "Create a mind map for: ",
  },
  {
    id: "titles",
    label: "Title Generator",
    icon: BookOpen,
    prompt: "Generate titles for: ",
  },
  {
    id: "scenario",
    label: "Scenario Planning",
    icon: MapIcon,
    prompt: "Create scenario plans for: ",
  },
];

// ---- Components ----

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4 animate-fade-in">
      <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
        <Bot className="w-3.5 h-3.5 text-primary" />
      </div>
      <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex gap-1.5 items-center h-4">
          <div
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing"
            style={{ animationDelay: "0ms" }}
          />
          <div
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing"
            style={{ animationDelay: "200ms" }}
          />
          <div
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing"
            style={{ animationDelay: "400ms" }}
          />
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: LocalMessage }) {
  const isUser = message.role === "user";
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const renderContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      // Bold text
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      const rendered = parts.map((part, j) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          // biome-ignore lint/suspicious/noArrayIndexKey: index is stable in this context
          return <strong key={`${i}-s-${j}`}>{part.slice(2, -2)}</strong>;
        }
        // biome-ignore lint/suspicious/noArrayIndexKey: index is stable in this context
        return <span key={`${i}-p-${j}`}>{part}</span>;
      });
      return (
        // biome-ignore lint/suspicious/noArrayIndexKey: index is stable in this context
        <span key={`ln-${i}`}>
          {rendered}
          {i < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex items-end gap-2 mb-4 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
          <Bot className="w-3.5 h-3.5 text-primary" />
        </div>
      )}
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center flex-shrink-0">
          <User className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      )}
      <div
        className={`max-w-[72%] flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-card border border-border text-foreground rounded-bl-sm"
          }`}
        >
          {renderContent(message.content)}
        </div>
        <span className="text-xs text-muted-foreground px-1">{time}</span>
      </div>
    </motion.div>
  );
}

function ChatApp() {
  const [activeChatId, setActiveChatId] = useState<bigint | null>(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: chats = [], isLoading: chatsLoading } = useListChats();
  const { data: backendMessages = [] } = useGetMessages(activeChatId);
  const createChat = useCreateChat();
  const addMessage = useAddMessage();
  const deleteChat = useDeleteChat();

  // Sync backend messages to local when chat changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: setLocalMessages is stable
  useEffect(() => {
    if (backendMessages.length > 0) {
      const mapped: LocalMessage[] = backendMessages.map((m) => ({
        id: m.id.toString(),
        role: m.role === Role.user ? "user" : "assistant",
        content: m.content,
        timestamp: Number(m.timestamp) / 1_000_000,
      }));
      setLocalMessages(mapped);
    } else if (activeChatId !== null) {
      setLocalMessages([]);
    }
  }, [backendMessages, activeChatId]);

  // Scroll to bottom
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, isTyping]);

  const handleSelectChat = useCallback((id: bigint) => {
    setActiveChatId(id);
    setLocalMessages([]);
  }, []);

  const handleNewChat = useCallback(() => {
    setActiveChatId(null);
    setLocalMessages([]);
    setInput("");
  }, []);

  const handleDeleteChat = useCallback(
    async (e: React.MouseEvent, chatId: bigint) => {
      e.stopPropagation();
      await deleteChat.mutateAsync(chatId);
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setLocalMessages([]);
      }
      toast.success("Chat deleted");
    },
    [activeChatId, deleteChat],
  );

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    setInput("");

    let chatId = activeChatId;

    // Create chat if needed
    if (chatId === null) {
      const title = trimmed.slice(0, 30);
      chatId = await createChat.mutateAsync(title);
      setActiveChatId(chatId);
    }

    // Optimistic user message
    const userMsg: LocalMessage = {
      id: `local-user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };
    setLocalMessages((prev) => [...prev, userMsg]);

    // Persist user message
    await addMessage.mutateAsync({ chatId, role: Role.user, content: trimmed });

    // Show typing
    setIsTyping(true);
    const delay = 800 + Math.random() * 400;
    await new Promise((r) => setTimeout(r, delay));
    setIsTyping(false);

    // Generate and persist assistant response
    const aiContent = generateAIResponse(trimmed);
    const aiMsg: LocalMessage = {
      id: `local-ai-${Date.now()}`,
      role: "assistant",
      content: aiContent,
      timestamp: Date.now(),
    };
    setLocalMessages((prev) => [...prev, aiMsg]);
    await addMessage.mutateAsync({
      chatId,
      role: Role.assistant,
      content: aiContent,
    });
  }, [input, isTyping, activeChatId, createChat, addMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleToolClick = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  const handleClearChat = () => {
    setLocalMessages([]);
    setActiveChatId(null);
    toast.success("Chat cleared");
  };

  const handleExport = () => {
    if (localMessages.length === 0) return;
    const text = localMessages
      .map((m) => `[${m.role.toUpperCase()}]\n${m.content}`)
      .join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aura-chat-export.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Chat exported");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard");
  };

  const currentYear = new Date().getFullYear();
  const caffineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Left Sidebar */}
      <aside className="w-[260px] flex-shrink-0 flex flex-col bg-sidebar border-r border-sidebar-border">
        {/* Brand */}
        <div className="p-4 flex items-center gap-2.5 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-panel">
            <span className="text-primary-foreground font-bold text-sm">A</span>
          </div>
          <div>
            <h1 className="text-foreground font-semibold text-sm leading-tight">
              Aura AI
            </h1>
            <p className="text-muted-foreground text-[11px]">
              Intelligent Assistant
            </p>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <Button
            onClick={handleNewChat}
            className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            size="sm"
            data-ocid="chat.new_chat.button"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Recent Chats */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Recent Chats
          </p>
          <ScrollArea className="flex-1">
            <div className="px-2 pb-2 space-y-0.5">
              {chatsLoading && (
                <div
                  data-ocid="chat.list.loading_state"
                  className="px-3 py-6 text-center"
                >
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              )}
              {!chatsLoading && chats.length === 0 && (
                <div
                  data-ocid="chat.list.empty_state"
                  className="px-3 py-8 text-center"
                >
                  <MessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No chats yet</p>
                  <p className="text-[11px] text-muted-foreground/60 mt-0.5">
                    Start a new conversation
                  </p>
                </div>
              )}
              <AnimatePresence>
                {chats.map((chat, idx) => (
                  <motion.button
                    key={chat.id.toString()}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ delay: idx * 0.04 }}
                    onClick={() => handleSelectChat(chat.id)}
                    data-ocid={`chat.item.${idx + 1}`}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left group transition-colors ${
                      activeChatId === chat.id
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="flex-1 text-xs truncate">
                      {chat.title}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteChat(e, chat.id)}
                      data-ocid={`chat.delete_button.${idx + 1}`}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:text-destructive"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          </ScrollArea>
        </div>

        {/* User Area */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-accent/50 cursor-pointer transition-colors">
            <Avatar className="w-7 h-7">
              <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                U
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                User
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                Free Plan
              </p>
            </div>
          </div>

          {/* Footer strip */}
          <div className="mt-2 pt-2 border-t border-sidebar-border flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground/50">
              © {currentYear}{" "}
              <a
                href={caffineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-muted-foreground transition-colors"
              >
                caffeine.ai
              </a>
            </p>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-online animate-pulse" />
              <span className="text-[10px] text-online font-medium">
                Online
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-background/80 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {activeChatId && chats.find((c) => c.id === activeChatId)
                ? chats.find((c) => c.id === activeChatId)?.title
                : "New Conversation"}
            </span>
            {localMessages.length > 0 && (
              <span className="text-xs text-muted-foreground">
                · {localMessages.length} messages
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearChat}
              data-ocid="chat.clear.button"
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              data-ocid="chat.share.button"
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExport}
              data-ocid="chat.export.button"
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
              disabled={localMessages.length === 0}
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </Button>
          </div>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1 px-6 py-5">
          {localMessages.length === 0 && !isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full min-h-[400px] text-center"
              data-ocid="chat.messages.empty_state"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                How can I help you today?
              </h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                Ask me anything — from writing and editing to brainstorming and
                planning. Use the tools on the right to get started quickly.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 max-w-sm">
                {[
                  "Help me write an email",
                  "Generate 5 creative ideas",
                  "Summarize a concept",
                  "Create a mind map",
                ].map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="px-3 py-2 text-xs text-muted-foreground border border-border rounded-lg hover:border-primary/50 hover:text-foreground hover:bg-accent/30 transition-all text-left"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <div className="max-w-3xl mx-auto">
            {localMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Composer */}
        <div className="px-6 py-4 border-t border-border bg-background/80 backdrop-blur-sm flex-shrink-0">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-2 bg-card border border-border rounded-xl p-2 focus-within:border-primary/50 transition-colors shadow-panel">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message Aura AI… (Enter to send, Shift+Enter for new line)"
                data-ocid="chat.message.input"
                rows={1}
                className="flex-1 resize-none border-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 min-h-[40px] max-h-[160px] py-2 px-2"
                style={{ scrollbarWidth: "none" }}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                size="sm"
                data-ocid="chat.message.submit_button"
                className="flex-shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground w-9 h-9 p-0 rounded-lg"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-center text-[11px] text-muted-foreground/50 mt-2">
              Aura AI may produce inaccurate information. Use judgment before
              relying on responses.
            </p>
          </div>
        </div>
      </main>

      {/* Right Sidebar */}
      <aside className="w-[280px] flex-shrink-0 flex flex-col bg-sidebar border-l border-sidebar-border">
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              AI Tools & Resources
            </h2>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Click a tool to pre-fill the composer
          </p>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-3 space-y-4">
            {/* Writing Assistant */}
            <div>
              <div className="flex items-center gap-2 px-1 mb-2">
                <PenLine className="w-3.5 h-3.5 text-primary" />
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Writing Assistant
                </h3>
              </div>
              <div className="space-y-1">
                {WRITING_TOOLS.map((tool) => (
                  <button
                    type="button"
                    key={tool.id}
                    onClick={() => handleToolClick(tool.prompt)}
                    data-ocid={`tools.${tool.id}.button`}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors group"
                  >
                    <tool.icon className="w-3.5 h-3.5 text-primary/60 group-hover:text-primary transition-colors flex-shrink-0" />
                    <span>{tool.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <Separator className="bg-border/50" />

            {/* Brainstorming */}
            <div>
              <div className="flex items-center gap-2 px-1 mb-2">
                <Brain className="w-3.5 h-3.5 text-primary" />
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Brainstorming
                </h3>
              </div>
              <div className="space-y-1">
                {BRAINSTORM_TOOLS.map((tool) => (
                  <button
                    type="button"
                    key={tool.id}
                    onClick={() => handleToolClick(tool.prompt)}
                    data-ocid={`tools.${tool.id}.button`}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors group"
                  >
                    <tool.icon className="w-3.5 h-3.5 text-primary/60 group-hover:text-primary transition-colors flex-shrink-0" />
                    <span>{tool.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <Separator className="bg-border/50" />

            {/* Quick Tips */}
            <div>
              <div className="flex items-center gap-2 px-1 mb-2">
                <Lightbulb className="w-3.5 h-3.5 text-primary" />
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Quick Tips
                </h3>
              </div>
              <div className="space-y-2 px-1">
                <div className="bg-accent/30 border border-border rounded-lg p-2.5">
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    💡 <strong className="text-foreground">Pro tip:</strong> Be
                    specific in your prompts for better results.
                  </p>
                </div>
                <div className="bg-accent/30 border border-border rounded-lg p-2.5">
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    ⌨️ Press{" "}
                    <kbd className="bg-secondary text-foreground px-1 py-0.5 rounded text-[10px]">
                      Enter
                    </kbd>{" "}
                    to send,{" "}
                    <kbd className="bg-secondary text-foreground px-1 py-0.5 rounded text-[10px]">
                      Shift+Enter
                    </kbd>{" "}
                    for a new line.
                  </p>
                </div>
                <div className="bg-accent/30 border border-border rounded-lg p-2.5">
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    🗂️ Your conversations are saved automatically and accessible
                    from the sidebar.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* System Status */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] text-muted-foreground/60">
              System Status
            </span>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-online" />
              <span className="text-[11px] text-online font-medium">
                System Online
              </span>
            </div>
          </div>
        </div>
      </aside>

      <Toaster theme="dark" position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ChatApp />
    </QueryClientProvider>
  );
}
