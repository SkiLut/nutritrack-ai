import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useT } from "../lib/i18n.js";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export function ChatScreen(): JSX.Element {
  const t = useT();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Привіт! Я ваш AI асистент з харчування. Можете запитати про калорії, БЖУ або поради.",
    },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const send = useMutation({
    mutationFn: (history: ChatMessage[]) => api.chat(history),
    onSuccess: (res) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply },
      ]);
      setTimeout(
        () => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight),
        50,
      );
    },
  });

  const submit = () => {
    if (!input.trim()) return;
    const next = [...messages, { role: "user" as const, content: input }];
    setMessages(next);
    setInput("");
    send.mutate(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="card">
        <div className="font-semibold">{t("chat.title")}</div>
      </div>
      <div
        ref={scrollRef}
        className="card flex flex-col gap-2 max-h-[60vh] overflow-y-auto"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
              m.role === "user"
                ? "self-end bg-brand-500 text-white"
                : "self-start bg-slate-100 dark:bg-slate-800"
            }`}
          >
            {m.content}
          </div>
        ))}
        {send.isPending && (
          <div className="self-start text-xs text-slate-400">…</div>
        )}
      </div>
      <form
        className="card flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          className="input flex-1"
          placeholder={t("chat.placeholder")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn-primary" type="submit" disabled={send.isPending}>
          ↑
        </button>
      </form>
    </div>
  );
}
