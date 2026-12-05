'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

function ChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const agentId = searchParams.get('id'); 

  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !agentId) return;

    const userMessage = { role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt('');
    setLoading(true);

    try {
      const res = await api.post('/executions/chat', { agentId, prompt });
      const aiMessage = { role: 'ai', content: res.data.aiResponse.content };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Error: Failed to reach AI Gateway.';
      setMessages((prev) => [...prev, { role: 'ai', content: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  if (!agentId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-xl font-bold">
        Error: No Agent selected. Please go back to Dashboard and click Chat.
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="bg-white p-4 shadow-sm flex items-center gap-4">
        <button onClick={() => router.push('/dashboard')} className="text-blue-600 font-medium">
          &larr; Back to Dashboard
        </button>
        <h1 className="text-xl font-bold text-gray-900">Chat with Agent</h1>
      </div>

      <div className="flex-1 p-6 max-w-4xl w-full mx-auto flex flex-col gap-4 overflow-y-auto">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-10">
            Start a conversation with your AI Agent.
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[70%] p-4 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-gray-900 shadow-sm border'}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-lg shadow-sm border text-gray-500">
              AI is thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-xl">Loading Chat...</div>}>
      <ChatContent />
    </Suspense>
  );
}