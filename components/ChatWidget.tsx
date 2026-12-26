"use client";
import { useEffect, useState } from "react";
import { MessageCircle, X, Send, Sparkles, LoaderCircle } from "lucide-react";
import { api } from "@/lib/api";

type Message = { role: "user" | "assistant"; text: string };
type PublicBotConfig = { welcomeMessage?: string; quickPrompts?: string[] };
const defaultWelcome = "Hi! I’m your GreenBasket shopping assistant. Ask me about grocery products, meals, substitutions or weekly shopping lists.";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [quickPrompts, setQuickPrompts] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: defaultWelcome }]);

  useEffect(() => {
    let alive = true;
    api<{ config: PublicBotConfig }>("/ai/config").then(result => {
      if (!alive) return;
      if (result.config?.welcomeMessage) setMessages(current => current.length === 1 && current[0].role === "assistant" ? [{ role: "assistant", text: result.config.welcomeMessage! }] : current);
      setQuickPrompts(result.config?.quickPrompts || []);
    }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const send = async (text = input) => {
    const question = text.trim();
    if (!question || busy) return;
    const history = messages.slice(-10);
    setInput("");
    setMessages(current => [...current, { role: "user", text: question }]);
    setBusy(true);
    try {
      const result = await api<{ answer: string }>("/ai/chat", { method: "POST", body: JSON.stringify({ message: question, history }) });
      setMessages(current => [...current, { role: "assistant", text: result.answer }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "The assistant is unavailable right now.";
      setMessages(current => [...current, { role: "assistant", text: `${message} You can still browse the Shop while we reconnect.` }]);
    } finally { setBusy(false); }
  };

  return <><button className="chat-fab" onClick={() => setOpen(value => !value)} aria-label="Open grocery assistant">{open ? <X/> : <MessageCircle/>}<span className="chat-fab-dot"/></button>{open && <section className="chat-panel"><div className="chat-header"><span className="chat-avatar"><Sparkles size={17}/></span><div><b>GreenBasket assistant</b><small>Powered by Google Gemini</small></div><button onClick={() => setOpen(false)} aria-label="Close chat"><X size={18}/></button></div><div className="chat-messages">{messages.map((message, index) => <div key={index} className={`chat-bubble ${message.role}`}>{message.text}</div>)}{busy && <div className="chat-bubble assistant typing"><LoaderCircle size={15} className="spin"/> Thinking of something fresh…</div>}</div>{messages.length === 1 && quickPrompts.length > 0 && <div className="chat-quick-prompts">{quickPrompts.slice(0,4).map(prompt => <button key={prompt} type="button" onClick={() => void send(prompt)}>{prompt}</button>)}</div>}<form className="chat-compose" onSubmit={event => { event.preventDefault(); void send(); }}><input value={input} onChange={event => setInput(event.target.value)} placeholder="Ask about ingredients…"/><button disabled={busy || !input.trim()} aria-label="Send"><Send size={17}/></button></form></section>}</>;
}
