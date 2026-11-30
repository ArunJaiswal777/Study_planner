import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { formatMinutes } from '../utils/studyAlgorithms';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';

const QUICK_PROMPTS = [
  'How should I prioritize my Hard subjects?',
  'Give me a 2-hour evening study routine.',
  'How can I stay consistent with my 30m daily streak?',
];

export default function Assistant() {
  const { subjects, sessions, goal } = useStudy();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! I am your AI Study Coach powered by Groq. Ask me anything about your subjects, study plans, exam prep, or general concepts!',
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const buildSystemPrompt = () => {
    const totalMins = sessions.reduce((a, s) => a + Number(s.duration || 0), 0);
    const subjectList = subjects.length
      ? subjects.map((s) => `${s.name} (${s.difficulty})`).join(', ')
      : 'None added yet';
    const goalInfo = goal?.examDate
      ? `Exam date: ${goal.examDate}, recommended daily study: ${goal.recommendedDailyMinutes} mins/day.`
      : 'No exam goal set yet.';

    return `You are a helpful, motivating AI study assistant inside StudyFlow AI.
User's current study context:
- Subjects: ${subjectList}
- Total logged study time: ${formatMinutes(totalMins)} across ${sessions.length} sessions
- ${goalInfo}
Answer the user's questions clearly, concisely, and helpfully.`;
  };

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      if (GROQ_API_KEY) {
        const conversationHistory = nextMessages.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages: [
              { role: 'system', content: buildSystemPrompt() },
              ...conversationHistory,
            ],
            temperature: 0.7,
          }),
        });

        const data = await res.json();

        if (res.ok && data.choices?.[0]?.message?.content) {
          setMessages([
            ...nextMessages,
            { role: 'assistant', content: data.choices[0].message.content },
          ]);
        } else {
          const errMsg = data?.error?.message || `HTTP ${res.status}`;
          setMessages([
            ...nextMessages,
            {
              role: 'assistant',
              content: `Unable to reach Groq AI (${errMsg}). Please check your API key or quota.`,
            },
          ]);
        }
      } else {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text }),
        });

        if (res.ok) {
          const data = await res.json();
          setMessages([
            ...nextMessages,
            { role: 'assistant', content: data.reply || 'No response received.' },
          ]);
        } else {
          setMessages([
            ...nextMessages,
            {
              role: 'assistant',
              content:
                'AI Assistant is not configured. Add VITE_GROQ_API_KEY to frontend/.env or run the Flask backend with GROQ_API_KEY.',
            },
          ]);
        }
      }
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          content: `Network error while contacting AI Assistant: ${err.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[820px] space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
            AI Assistant
          </h1>
          <p className="mt-1 text-sm text-accent-muted">
            Powered by Groq AI with your live study context.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          {GROQ_API_KEY ? 'Groq AI Connected' : 'Backend AI Mode'}
        </span>
      </div>

      {/* Chat Container */}
      <div className="card flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-secondary/40">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-primary text-secondary rounded-br-sm'
                    : 'bg-white border border-[#E5EAE6] text-accent rounded-bl-sm shadow-sm'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 text-xs font-bold text-primary mb-1">
                    <Bot className="h-3.5 w-3.5" /> Study Coach
                  </div>
                )}
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white border border-[#E5EAE6] px-4 py-3 text-xs font-medium text-accent-muted animate-pulse shadow-sm">
                Study Coach is thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2 border-t border-[#E5EAE6] bg-white px-4 py-2.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="inline-flex items-center gap-1 rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary hover:bg-primary hover:text-secondary transition"
            >
              <Sparkles className="h-3 w-3" />
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-3 border-t border-[#E5EAE6] bg-white p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your study plan..."
            className="input-field flex-1"
          />
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
