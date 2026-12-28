"use client";
import { useEffect, useState } from "react";
import { Bot, Send, Sparkles, LoaderCircle, ShoppingBasket, ChefHat, Salad, CalendarDays } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

type Message = { role: "user" | "assistant"; text: string };
type BotConfig = { welcomeMessage?: string; quickPrompts?: string[] };
const defaultWelcome = "Hello! I’m your GreenBasket grocery assistant. I can help you plan meals, build a shopping list, find alternatives and make sense of product quantities. What’s on your mind?";
const defaultPrompts = ["What can I cook with chicken and potatoes?", "Suggest a healthy weekly grocery list.", "Help me plan 5 easy family dinners.", "What can I use instead of spinach?"];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: defaultWelcome }]);
  const [quickPrompts, setQuickPrompts] = useState(defaultPrompts);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api<{ config: BotConfig }>("/ai/config").then(result => {
      if (!active) return;
      if (result.config?.welcomeMessage) setMessages(current => current.length === 1 ? [{ role: "assistant", text: result.config.welcomeMessage! }] : current);
      if (result.config?.quickPrompts?.length) setQuickPrompts(result.config.quickPrompts);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const send = async (text = input) => {
    const value = text.trim();
    if (!value || busy) return;
    const history = messages.slice(-10);
    setInput("");
    setMessages(current => [...current, { role: "user", text: value }]);
    setBusy(true);
    try {
      const result = await api<{ answer: string }>("/ai/chat", { method: "POST", body: JSON.stringify({ message: value, history }) });
      setMessages(current => [...current, { role: "assistant", text: result.answer }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Assistant is unavailable right now.";
      toast.error(message);
      setMessages(current => [...current, { role: "assistant", text: `${message} You can still browse the Shop while the assistant is unavailable.` }]);
    } finally { setBusy(false); }
  };

  return <div className="assistant-page"><div className="container assistant-wrap"><div className="assistant-intro"><div className="assistant-badge"><Sparkles size={17}/> YOUR AI GROCERY COMPANION</div><h1>Let’s make something <em>delicious.</em></h1><p>Meal ideas, smarter swaps and shopping lists — just ask, and we’ll figure out the fresh stuff together.</p></div><div className="assistant-layout"><aside className="assistant-aside"><div className="assistant-avatar"><Bot size={32}/><span/></div><h3>Meet your kitchen sidekick.</h3><p>Made for the everyday questions that make grocery shopping easier.</p><div className="assistant-points"><span><i/> Meal inspiration</span><span><i/> Weekly shopping lists</span><span><i/> Ingredient alternatives</span><span><i/> Units & portions</span></div><div className="assistant-aside-note"><LeafIcon/> Powered by Google AI Studio · Gemini</div></aside><section className="assistant-chat"><div className="assistant-chat-top"><div><b>GreenBasket assistant</b><small><span/> Connected through the GreenBasket API</small></div><span className="assistant-top-icon"><Sparkles size={18}/></span></div><div className="assistant-thread">{messages.map((message,index)=><div className={`assistant-message ${message.role}`} key={index}><div className="message-avatar">{message.role === "assistant" ? <Bot size={16}/> : "Y"}</div><div className="message-content"><small>{message.role === "assistant" ? "GREENBASKET" : "YOU"}</small><p>{message.text}</p></div></div>)}{busy&&<div className="assistant-message assistant"><div className="message-avatar"><Bot size={16}/></div><div className="message-content"><p><LoaderCircle className="spin" size={17}/> Thinking up something fresh…</p></div></div>}</div><div className="prompt-suggestions">{messages.length===1&&quickPrompts.map((prompt,index)=>{const Icon=[ChefHat,Salad,CalendarDays,ShoppingBasket][index%4];return <button key={prompt} onClick={()=>void send(prompt)}><Icon size={15}/>{prompt}</button>})}</div><form className="assistant-input" onSubmit={event=>{event.preventDefault();void send();}}><input value={input} onChange={event=>setInput(event.target.value)} placeholder="Ask me anything about groceries…"/><button disabled={busy||!input.trim()} aria-label="Send message"><Send size={18}/></button></form><div className="assistant-disclaimer">AI can make mistakes. Check product labels and dietary needs before purchasing.</div></section></div></div></div>;
}
function LeafIcon(){return <span className="leaf-emoji">🌱</span>;}
