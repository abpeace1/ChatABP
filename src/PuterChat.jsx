import { useEffect, useRef, useState } from 'react';
import puter from '@heyputer/puter.js';

export default function PuterChat({ initialMessages = [], initialPrompt = '', onMessagesChange, onStart, compact = false }) {
  const [messages, setMessages] = useState(initialMessages);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => { onMessagesChange?.(messages); }, [messages]);
  useEffect(() => { if (initialPrompt) handleAsk(initialPrompt); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  async function handleAsk(value = prompt) {
    const question = value.trim();
    if (!question || loading) return;
    if (compact && onStart) onStart(question);
    const next = [...messages, { role: 'user', content: question }];
    setMessages(next); setPrompt(''); setLoading(true);
    try {
      const reply = await puter.ai.chat(question);
      const content = typeof reply === 'string' ? reply : reply?.message?.content;
      const answer = Array.isArray(content) ? content.map(part => part.text || '').join('\n') : String(content ?? 'I could not generate a response. Please try again.');
      setMessages(current => [...current, { role: 'assistant', content: answer }]);
    } catch (err) {
      console.error(err);
      setMessages(current => [...current, { role: 'assistant', content: 'I’m sorry, something interrupted that response. Please try again in a moment.' }]);
    } finally { setLoading(false); }
  }
  function submit(e) { e?.preventDefault(); handleAsk(); }
  function onKeyDown(e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }

  return <div className={`chat-wrap ${compact ? 'compact-chat' : ''}`}>
    {!compact && <div className="message-list">{messages.map((message, i) => <div className={`message-row ${message.role}`} key={i}><div className={`message-avatar ${message.role}`}>{message.role === 'assistant' ? '✧' : 'Y'}</div><div className="message-body"><div className="message-name">{message.role === 'assistant' ? 'PeaceGPT' : 'You'}</div><div className="message-content">{message.content}</div></div></div>)}{loading && <div className="message-row assistant"><div className="message-avatar assistant">✧</div><div className="message-body"><div className="message-name">PeaceGPT</div><div className="typing"><i/><i/><i/><span>Gathering a thoughtful response…</span></div></div></div>}<div ref={endRef}/></div>}
    <form className="composer" onSubmit={submit}><textarea ref={inputRef} value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={onKeyDown} placeholder="What's on your mind?" rows={2} aria-label="Your message" disabled={loading}/><div className="composer-bottom"><span className="composer-hint">Your thoughts are welcome here <span>·</span> Enter to send</span><button className="send-button" type="submit" disabled={!prompt.trim() || loading} aria-label="Send message">{loading ? <span className="spinner"/> : '↑'}</button></div></form>
  </div>;
}
