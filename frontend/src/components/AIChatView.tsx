import React, { useState } from 'react';
import { AIChatMessage, LectureData } from '../types';
import { sendAIChatMessage } from '../services/api';
import { Bot, User, Send, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';

interface AIChatViewProps {
  lecture: LectureData;
}

export const AIChatView: React.FC<AIChatViewProps> = ({ lecture }) => {
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: 'Hello! I am your ClassEcho AI Doubts Assistant. Ask me any doubt about this lecture, transcript, or generated notes.',
      timestamp: 'Just now',
      suggestedFollowups: [
        'Summarize this lecture in 2 sentences',
        'Generate 3 practice questions',
        'Explain the core concept simply'
      ]
    }
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: AIChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!textToSend) setInput('');
    setIsTyping(true);

    const transcriptText = lecture.transcript || '';
    const historyPayload = messages.map((m) => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text }));

    try {
      const backendAnswer = await sendAIChatMessage(transcriptText, query, historyPayload);
      const aiMsg: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: backendAnswer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowups: ['Elaborate further', 'Give a real-world example']
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error: any) {
      const errorMsgText = error?.message || 'Failed to receive AI response from server.';
      const aiErrorMsg: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `⚠️ Chat Error: ${errorMsgText}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiErrorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="bg-[#EBECE0] border-4 border-[#131313] p-4 space-y-4 flex flex-col h-[500px] font-sans shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-[#131313] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 border-2 border-[#131313] bg-[#131313] text-[#F8A114] flex items-center justify-center font-bold rounded-lg">
            <Bot className="w-4 h-4 text-[#F8A114]" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#131313] uppercase tracking-wider">
              AI Doubts Assistant
            </h3>
          </div>
        </div>

        <button
          onClick={() => {
            setMessages([
              {
                id: 'm1',
                sender: 'ai',
                text: 'Chat session reset. Ask any doubt about this lecture.',
                timestamp: 'Just now',
                suggestedFollowups: [
                  'Summarize this lecture in 2 sentences',
                  'Generate 3 practice questions',
                  'Explain the core concept simply'
                ]
              }
            ]);
          }}
          className="text-xs text-[#5C5A50] hover:text-[#131313] p-1.5 border border-[#131313] bg-[#EBECE0] hover:bg-[#131313] hover:text-[#EBECE0] cursor-pointer transition-colors rounded-lg"
          title="Reset Chat"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div
              className={`w-7 h-7 border-2 border-[#131313] flex items-center justify-center text-xs flex-shrink-0 font-bold rounded-lg ${
                msg.sender === 'user'
                  ? 'bg-[#131313] text-[#EBECE0]'
                  : 'bg-[#131313] text-[#F8A114]'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-[#F8A114]" />}
            </div>

            {/* Chat Bubble */}
            <div
              className={`max-w-[85%] p-3.5 text-xs leading-relaxed font-sans rounded-2xl ${
                msg.sender === 'user'
                  ? 'bg-[#131313] text-[#EBECE0] border-2 border-[#131313] font-medium shadow-[2px_2px_0px_0px_#131313]'
                  : msg.text.startsWith('⚠️')
                  ? 'bg-[#F5350A]/10 text-[#F5350A] border-2 border-[#F5350A] font-bold shadow-[2px_2px_0px_0px_#131313]'
                  : 'bg-[#EBECE0] text-[#131313] border-2 border-[#131313] border-l-4 border-l-[#F5350A] font-medium shadow-[2px_2px_0px_0px_#131313]'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>

              {msg.suggestedFollowups && (
                <div className="mt-3 pt-2.5 border-t border-[#131313] space-y-2">
                  <span className="text-[10px] font-bold text-[#5C5A50] uppercase tracking-wider flex items-center gap-1">
                    <Lightbulb className="w-3 h-3 text-[#F5350A]" /> Suggested Doubts:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestedFollowups.map((prompt, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => handleSend(prompt)}
                        className="px-2.5 py-1 bg-[#131313] text-[#EBECE0] hover:bg-[#F5350A] text-[10px] border border-[#131313] text-left transition-colors cursor-pointer font-sans font-bold rounded-lg"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-[#5C5A50] text-xs py-1 font-sans font-bold">
            <Bot className="w-3.5 h-3.5 text-[#F5350A] animate-spin" />
            <span>AI is analyzing lecture notes...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 border-t-2 border-[#131313] pt-3"
      >
        <input
          type="text"
          placeholder="Ask AI a doubt about this lecture..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-[#EBECE0] border-2 border-[#131313] px-3.5 py-2.5 text-xs text-[#131313] placeholder-[#5C5A50]/60 focus:outline-none font-sans font-medium rounded-xl"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="p-2.5 bg-[#131313] text-[#EBECE0] hover:bg-[#F5350A] disabled:opacity-50 transition-colors cursor-pointer border-2 border-[#131313] shadow-[2px_2px_0px_0px_#131313] rounded-xl"
        >
          <Send className="w-3.5 h-3.5 text-[#F8A114]" />
        </button>
      </form>

    </div>
  );
};
