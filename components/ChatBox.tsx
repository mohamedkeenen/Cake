"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
    role: "user" | "assistant";
    content: string;
    image?: string;
    isImageGeneration?: boolean;
}

function CakeImage({ src, noMargin, onClick }: { src: string; noMargin?: boolean; onClick?: () => void }) {
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState(false);

    return (
        <div
            className={`relative w-full rounded-2xl md:rounded-3xl overflow-hidden border border-white/10 shadow-2xl ${noMargin ? "" : "mb-3 md:mb-6"} ${onClick ? "cursor-pointer" : ""}`}
            onClick={onClick}
        >
            {/* Shimmer skeleton while loading */}
            {!loaded && !error && (
                <div className="w-full aspect-square bg-zinc-800 flex flex-col items-center justify-center gap-4">
                    <div className="relative w-16 h-16">
                        <div className="absolute inset-0 rounded-full border-4 border-white/10"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-t-rose-500 animate-spin"></div>
                    </div>
                    <p className="text-xs text-white/40 font-medium uppercase tracking-[0.2em] animate-pulse">Crafting your masterpiece...</p>
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                </div>
            )}
            {error && (
                <div className="w-full aspect-square bg-zinc-900 flex flex-col items-center justify-center gap-3">
                    <span className="text-4xl">🎂</span>
                    <p className="text-xs text-white/30 uppercase tracking-widest">Image unavailable</p>
                </div>
            )}
            <img
                src={src}
                alt="Generated Cake Design"
                onLoad={() => setLoaded(true)}
                onError={() => setError(true)}
                className={`w-full h-auto object-cover grayscale-[0.15] hover:grayscale-0 transition-all duration-700 group-hover:scale-[1.01] ${loaded ? "opacity-100" : "opacity-0 absolute inset-0"}`}
            />
        </div>
    );
}

export default function ChatBox() {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content: "Welcome to the Obsidian Cake Studio. 🖤 Describe your vision, and I will manifest it into a masterpiece.",
        },
    ]);
    const [input, setInput] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [isCollectionOpen, setIsCollectionOpen] = useState(false);
    const [viewedImage, setViewedImage] = useState<string | null>(null);

    const collectionImages = Array.from({ length: 10 }, (_, i) => `/${i + 1}.jpg`);

    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages, isGenerating]);

    const handleSend = async (text?: string) => {
        if (!text) return;

        const userMessage: Message = {
            role: "user",
            content: text || "",
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsGenerating(true);

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: text }),
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            const assistantMessage: Message = {
                role: "assistant",
                content: data.text || `I have conceptualized this design for you. It embodies the essence of your request.`,
                image: data.image,
                isImageGeneration: true
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error: unknown) {
            console.error("Error:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
            setMessages((prev) => [...prev, {
                role: "assistant",
                content: `I apologize, but I encountered an error: ${errorMessage}. Please try again.`
            }]);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col h-screen max-w-5xl mx-auto bg-black border-x border-white/5">
            {/* Glassmorphism Header */}
            <header className="sticky top-0 z-30 px-6 py-5 md:px-10 flex items-center justify-center border-b border-white/5 bg-black/40 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
                <div className="flex flex-col items-center">
                    <div className="relative group mb-1">
                        <div className="w-10 h-10 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-xl shadow-[0_0_15px_rgba(255,255,255,0.05)] transition-transform duration-500 group-hover:scale-105 group-hover:bg-zinc-800">
                            🍰
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-black rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                    </div>
                    <div className="text-center">
                        <h1 className="font-bold text-white text-lg tracking-wide">Artisan Studio</h1>
                        <div className="flex items-center justify-center gap-2 mt-0.5">
                            <span className="text-[9px] uppercase tracking-[0.2em] text-rose-500 font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full">AI Powered</span>
                            <span className="text-[10px] text-white/40 font-medium italic">Online</span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => setIsCollectionOpen(true)}
                    className="absolute right-6 md:right-10 px-4 py-2 border border-rose-500/30 rounded-full text-white/90 text-[10px] md:text-xs font-semibold uppercase tracking-widest hover:bg-rose-500/10 hover:border-rose-500/50 transition-all shadow-lg hidden sm:block"
                >
                    Collection
                </button>
                <button
                    onClick={() => setIsCollectionOpen(true)}
                    className="absolute right-6 md:right-10 p-2 border border-rose-500/30 rounded-full text-white/90 hover:bg-rose-500/10 hover:border-rose-500/50 transition-all shadow-lg block sm:hidden"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
                </button>
            </header>

            <main
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 md:p-12 space-y-10 no-scrollbar"
            >
                {messages.map((msg, i) => (
                    <div
                        key={i}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out`}
                    >
                        <div className={`group relative max-w-[90%] md:max-w-[70%] space-y-3`}>
                            <div className={`
                                ${msg.image ? "p-2 md:p-2.5" : "p-3 md:p-4"} rounded-2xl transition-all duration-500
                                ${msg.role === "user"
                                    ? "bg-white text-black rounded-tr-sm shadow-md"
                                    : "bg-pink-50 text-black border border-pink-200/50 rounded-tl-sm shadow-md"}
                            `}>
                                {msg.image && (
                                    <div className="max-w-[180px] md:max-w-[220px]">
                                        <CakeImage
                                            src={msg.image}
                                            noMargin={msg.role === 'assistant' || msg.isImageGeneration}
                                            onClick={() => setViewedImage(msg.image as string)}
                                        />
                                    </div>
                                )}
                                {!msg.image && msg.content && (
                                    <p className={`text-sm md:text-[15px] leading-relaxed font-medium tracking-normal whitespace-pre-wrap`}>
                                        {msg.content}
                                    </p>
                                )}
                            </div>
                            <div className={`flex items-center gap-3 text-[10px] text-zinc-500 px-4 mt-2 font-bold uppercase tracking-widest ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <span>{msg.role === "assistant" ? "Master Artisan" : "Client"}</span>
                                <span className="w-1 h-1 bg-zinc-800 rounded-full"></span>
                                <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        </div>
                    </div>
                ))
                }

                {
                    isGenerating && (
                        <div className="flex justify-start animate-in fade-in duration-500">
                            <div className="bg-pink-50 text-black rounded-full py-4 px-8 border border-pink-200/50 flex items-center gap-4 shadow-2xl">
                                <div className="flex gap-1.5">
                                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-bounce"></div>
                                </div>
                                <span className="text-xs text-black/60 font-semibold uppercase tracking-[0.2em] italic">Designing Excellence...</span>
                            </div>
                        </div>
                    )
                }
            </main >

            {/* High-Contrast Input Footer */}
            < footer className="p-6 md:p-8 bg-gradient-to-t from-black via-black to-transparent" >
                <div className="max-w-3xl mx-auto relative group">
                    <div className="relative flex items-end gap-3 p-3 bg-white rounded-3xl shadow-[0_30px_60px_-15px_rgba(255,255,255,0.1)] transition-transform duration-500 group-focus-within:-translate-y-1">

                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    if (!isGenerating && input.trim()) {
                                        handleSend(input);
                                    }
                                }
                            }}
                            placeholder="Envision your next masterpiece..."
                            className="flex-1 min-h-[44px] py-3 px-3 bg-transparent border-none focus:outline-none text-black text-[15px] placeholder-black/40 font-medium resize-none overflow-y-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                            rows={Math.max(1, input.split('\n').length)}
                            disabled={isGenerating}
                        />

                        <button
                            onClick={() => handleSend(input)}
                            disabled={!input.trim() || isGenerating}
                            className="flex items-center justify-center w-12 h-12 bg-black text-white rounded-full shadow-2xl hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-20 shrink-0 mb-0.5"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                        </button>
                    </div>
                </div>
            </footer>

            {/* Right side Collection slide-over panel */}
            <div className={`fixed inset-y-0 right-0 z-50 w-[450px] max-w-full bg-zinc-950/95 backdrop-blur-3xl border-l border-white/10 transform transition-transform duration-500 ease-in-out shadow-[0_0_50px_rgba(0,0,0,0.8)] ${isCollectionOpen ? "translate-x-0" : "translate-x-full"}`}>
                <div className="p-6 h-full flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-white text-sm uppercase tracking-widest font-bold relative inline-block">
                            Studio Collection
                            <span className="block absolute -bottom-1 left-0 w-1/2 h-0.5 bg-rose-500"></span>
                        </h2>
                        <button onClick={() => setIsCollectionOpen(false)} className="text-white/50 hover:text-white transition p-2 rounded-full hover:bg-white/5">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-4 no-scrollbar pb-10">
                        {collectionImages.map((src, idx) => (
                            <div key={idx} className="relative group rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-rose-500/40 transition-colors" onClick={() => {
                                setViewedImage(src);
                            }}>
                                <img src={src} key={src} alt={`Studio Collection ${idx + 1}`} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Viewed Image Modal */}
            {viewedImage && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm transition-opacity" onClick={() => setViewedImage(null)}>
                    <div className="relative max-w-4xl max-h-[90vh] w-full flex items-center justify-center animate-in fade-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
                        <img src={viewedImage} alt="Viewed Design" className="max-w-full max-h-[90vh] rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] object-contain" />
                        <button onClick={() => setViewedImage(null)} className="absolute -top-4 -right-4 md:-top-6 md:-right-6 bg-rose-500 hover:bg-rose-400 text-white p-2 rounded-full shadow-xl transition-all hover:scale-110">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>
                </div>
            )}

            <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
        </div >
    );
}
