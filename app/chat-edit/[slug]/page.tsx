"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Send, Loader2, ExternalLink, RefreshCw, Zap } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatEditPage() {
  const params = useParams();
  const slug = (params.slug as string) || "";
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [html, setHtml] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "สวัสดีครับ บอกผมได้เลยว่าอยากให้แก้ไขอะไรในเว็บของคุณ" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokensRemaining, setTokensRemaining] = useState<number | null>(null);
  const [tokensQuota, setTokensQuota] = useState<number | null>(null);

  const used =
    tokensQuota != null && tokensRemaining != null ? tokensQuota - tokensRemaining : null;
  const percent =
    tokensQuota && tokensQuota > 0
      ? Math.min(100, Math.max(0, ((used ?? 0) / tokensQuota) * 100))
      : 0;

  useEffect(() => {
    if (!slug) return;
    fetch(`/site/${slug}?preview=1`)
      .then(async (res) => {
        if (!res.ok) throw new Error("ไม่สามารถโหลดเว็บไซต์ได้");
        const text = await res.text();
        setHtml(text);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "โหลดไม่สำเร็จ"));
  }, [slug]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading || !slug) return;

    const userText = input.trim();
    const updatedMessages: Message[] = [...messages, { role: "user", content: userText }];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat-edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          message: userText,
          history: messages,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 402) {
          setTokensRemaining(0);
          if (data.tokensRemaining != null) setTokensRemaining(data.tokensRemaining);
        }
        throw new Error(data.error || "เกิดข้อผิดพลาด");
      }

      setHtml(data.html);
      setTokensRemaining(data.tokensRemaining ?? null);
      setTokensQuota(data.tokensQuota ?? null);
      setMessages([
        ...updatedMessages,
        { role: "assistant", content: `แก้ไขเว็บเรียบร้อยแล้ว (${data.model || "AI"})` },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      setError(message);
      setMessages([
        ...updatedMessages,
        { role: "assistant", content: `ขออภัย มีข้อผิดพลาด: ${message}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReload = () => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = html;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900">
      {/* Chat sidebar */}
      <aside className="flex w-full max-w-md flex-col border-r border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 p-4">
          <h1 className="text-lg font-bold text-slate-800">AI Web Builder</h1>
          <p className="text-sm text-slate-500">แชทเพื่อแก้ไขเว็บ {slug}</p>

          {tokensQuota != null && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-blue-600" />
                  Token ทีใช้
                </span>
                <span>{(used ?? 0).toLocaleString()} / {tokensQuota.toLocaleString()}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all ${
                    percent >= 90 ? "bg-red-500" : percent >= 70 ? "bg-amber-500" : "bg-blue-600"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              {tokensRemaining === 0 && (
                <p className="mt-1 text-xs font-medium text-red-600">Token หมดแล้ว</p>
              )}
            </div>
          )}
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                m.role === "user"
                  ? "ml-auto bg-blue-600 text-white"
                  : "mr-auto bg-slate-100 text-slate-800"
              }`}
            >
              {m.content}
            </div>
          ))}
          {isLoading && (
            <div className="mr-auto flex max-w-[85%] items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              AI กำลังปรับแต่งเว็บ...
            </div>
          )}
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="เช่น เปลี่ยนสีปุ่มเป็นสีฟ้า..."
              className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </aside>

      {/* Live preview */}
      <main className="relative flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2">
          <span className="text-sm font-medium text-slate-600">Live Preview</span>
          <div className="flex gap-2">
            <button
              onClick={handleReload}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
              รีเฟรช
            </button>
            <a
              href={`/site/${slug}?preview=1`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
            >
              <ExternalLink className="h-4 w-4" />
              เปิดหน้าเว็บ
            </a>
          </div>
        </div>
        <div className="flex-1 overflow-hidden bg-white">
          <iframe
            ref={iframeRef}
            title="Live Preview"
            srcDoc={html}
            sandbox="allow-scripts allow-same-origin"
            className="h-full w-full"
          />
        </div>
      </main>

      {/* Token exhausted modal */}
      {tokensRemaining === 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <h2 className="mb-2 text-xl font-bold text-slate-900">Token หมดแล้ว</h2>
            <p className="mb-6 text-sm text-slate-600">
              โควต้าของคุณหมดแล้ว อัปเกรดแพ็กเกจเพื่อสร้าง/แก้ไขเว็บต่อได้
            </p>
            <a
              href="/plans"
              className="inline-block w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
            >
              อัปเกรดแพ็กเกจ
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
