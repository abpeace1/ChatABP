import { useEffect, useRef, useState } from 'react';
import puter from '@heyputer/puter.js';
import Icon from './components/Icon';

function InlineText({ text }) {
  const pieces = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return pieces.map((piece, index) => {
    if (piece.startsWith('`') && piece.endsWith('`')) return <code key={index}>{piece.slice(1, -1)}</code>;
    if (piece.startsWith('**') && piece.endsWith('**')) return <strong key={index}>{piece.slice(2, -2)}</strong>;
    if (piece.startsWith('*') && piece.endsWith('*')) return <em key={index}>{piece.slice(1, -1)}</em>;
    return <span key={index}>{piece}</span>;
  });
}

function MessageContent({ content }) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];
  let code = [];
  let inCode = false;
  let codeLanguage = '';
  const flushParagraph = () => {
    if (paragraph.length) { blocks.push({ type: 'paragraph', lines: paragraph }); paragraph = []; }
  };
  lines.forEach(line => {
    if (line.trim().startsWith('```')) {
      if (inCode) { blocks.push({ type: 'code', lines: code, language: codeLanguage }); code = []; inCode = false; codeLanguage = ''; }
      else { flushParagraph(); inCode = true; codeLanguage = line.trim().slice(3); }
    } else if (inCode) code.push(line);
    else if (!line.trim()) flushParagraph();
    else if (/^#{1,3}\s/.test(line) || /^[-*]\s/.test(line) || /^\d+[.)]\s/.test(line)) { flushParagraph(); blocks.push({ type: 'line', line }); }
    else paragraph.push(line);
  });
  if (inCode) blocks.push({ type: 'code', lines: code, language: codeLanguage });
  flushParagraph();

  return <div className="rich-content">{blocks.map((block, index) => {
    if (block.type === 'code') return <pre className="code-block" key={index}><div className="code-header"><span>{block.language || 'CODE'}</span><button onClick={() => navigator.clipboard?.writeText(block.lines.join('\n'))}><Icon name="copy" size={12} className="icon-invert" /> Copy code</button></div><code>{block.lines.join('\n')}</code></pre>;
    if (block.type === 'line') {
      if (/^#{1,3}\s/.test(block.line)) { const level = block.line.match(/^#+/)[0].length; const Heading = `h${level + 2}`; return <Heading key={index}><InlineText text={block.line.replace(/^#{1,3}\s/, '')} /></Heading>; }
      if (/^[-*]\s/.test(block.line)) return <div className="rich-list-item" key={index}><span>•</span><InlineText text={block.line.replace(/^[-*]\s/, '')} /></div>;
      return <div className="rich-list-item numbered" key={index}><InlineText text={block.line} /></div>;
    }
    return <p key={index}>{block.lines.map((line, lineIndex) => <span key={lineIndex}>{lineIndex > 0 && <br />}<InlineText text={line} /></span>)}</p>;
  })}</div>;
}

export default function PuterChat({ initialMessages = [], initialPrompt = '', onMessagesChange, onStart, compact = false }) {
  const [messages, setMessages] = useState(initialMessages);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const startedPrompt = useRef(false);
  const onMessagesChangeRef = useRef(onMessagesChange);

  useEffect(() => { onMessagesChangeRef.current = onMessagesChange; }, [onMessagesChange]);
  useEffect(() => { onMessagesChangeRef.current?.(messages); }, [messages]);
  useEffect(() => {
    if (initialPrompt && !startedPrompt.current) {
      startedPrompt.current = true;
      void handleAsk(initialPrompt);
    }
  // initialPrompt is an instruction for this mounted conversation only.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, loading]);

  async function handleAsk(value = prompt) {
    const question = value.trim();
    if (!question || loading) return;
    if (compact && onStart) { onStart(question); return; }

    const next = [...messages, { role: 'user', content: question }];
    setMessages(next);
    setPrompt('');
    setLoading(true);
    try {
      const reply = await puter.ai.chat(next.map(({ role, content }) => ({ role, content })));
      const content = typeof reply === 'string' ? reply : reply?.message?.content ?? reply?.text;
      const answer = Array.isArray(content) ? content.map(part => part.text || '').join('\n') : String(content ?? 'I could not generate a response. Please try again.');
      setMessages(current => [...current, { role: 'assistant', content: answer }]);
    } catch (error) {
      console.error('ChatABP request failed:', error);
      setMessages(current => [...current, { role: 'assistant', content: 'I hit a connection issue while preparing that response. Please try again.' }]);
    } finally { setLoading(false); }
  }

  function submit(event) { event?.preventDefault(); void handleAsk(); }
  function onKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); submit(); }
  }

  return <div className={`chat-wrap ${compact ? 'compact-chat' : ''}`}>
    {!compact && <div className="message-list">
      {messages.map((message, index) => <div className={`message-row ${message.role}`} key={`${message.role}-${index}`}>
        <div className={`message-avatar ${message.role}`}><Icon name={message.role === 'assistant' ? 'bot' : 'user'} size={17} className={message.role === 'assistant' ? 'icon-accent' : 'icon-muted'} /></div>
        <div className="message-body"><div className="message-name">{message.role === 'assistant' ? 'ChatABP' : 'You'}</div><div className="message-content"><MessageContent content={message.content} /></div></div>
      </div>)}
      {loading && <div className="message-row assistant"><div className="message-avatar assistant"><Icon name="bot" size={17} className="icon-accent" /></div><div className="message-body"><div className="message-name">ChatABP</div><div className="typing"><i /><i /><i /><span>Thinking it through…</span></div></div></div>}
      <div ref={endRef} />
    </div>}
    <form className="composer" onSubmit={submit}>
      <textarea ref={inputRef} value={prompt} onChange={event => setPrompt(event.target.value)} onKeyDown={onKeyDown} placeholder="Ask anything, paste notes, or think out loud..." rows={2} aria-label="Your message" disabled={loading} />
      <div className="composer-bottom"><span className="composer-hint">Shift + Enter for new line <span>·</span> Enter to send</span><button className="send-button" type="submit" disabled={!prompt.trim() || loading} aria-label="Send message">{loading ? <Icon name="loader" size={15} className="icon-spin icon-invert" /> : <Icon name="send" size={15} className="icon-send" />}</button></div>
    </form>
  </div>;
}
