import React, { useState } from 'react';
import { toast } from 'sonner';
import { Send, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { ChatMessage } from '../../components/ai/ChatMessage.jsx';
import { SuggestedPrompts } from '../../components/ai/SuggestedPrompts.jsx';
import { TypingIndicator } from '../../components/ai/TypingIndicator.jsx';
import { assistantService } from '../../services/assistantService.js';
import { ROLES } from '../../constants/roles.js';

const PROMPTS = [
  'How do I report a pothole?',
  'Which category fits a broken streetlight?',
  'What does "Under Review" mean?',
];

export function CitizenAssistantPage() {
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'init',
      sender: 'ai',
      text: 'Hi! Ask me anything about reporting civic issues, choosing categories, or tracking statuses.',
      time: 'Now',
    },
  ]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: trimmed, time }]);
    setInput('');
    setTyping(true);

    try {
      const res = await assistantService.sendMessage({
        message: trimmed,
        role: ROLES.CITIZEN,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: res?.reply || 'No response available right now.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      toast.error(err.message || 'Could not reach CivicLens Assistant.');
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Citizen Help"
        title="CivicLens Assistant"
        description="Get instant guidance on reporting issues and tracking resolutions."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Trash2}
            onClick={() => setMessages((m) => m.slice(0, 1))}
          >
            Clear Chat
          </Button>
        }
      />

      <Card padding="none" className="overflow-hidden flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F4F6FB]">
          {messages.map((m) => (
            <ChatMessage key={m.id} message={m} />
          ))}
          {typing && <TypingIndicator />}
        </div>

        <div className="px-4 py-2 border-t border-[#E5E9F2] bg-white">
          <SuggestedPrompts prompts={PROMPTS} onSelect={send} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="p-3 border-t border-[#E5E9F2] bg-white flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CivicLens Assistant..."
            className="flex-1 h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/25 focus:border-[#4F46E5]"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            leftIcon={Send}
            disabled={!input.trim() || typing}
          >
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default CitizenAssistantPage;