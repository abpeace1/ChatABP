import { useEffect, useRef, useState } from 'react';
import PuterChat from './PuterChat';
import './App.css';

const starters = [
  { icon: '✦', title: 'Find a little clarity', prompt: 'Help me sort through what is on my mind and find some clarity.' },
  { icon: '☼', title: 'Reset my day', prompt: 'Guide me through a simple reset so I can approach the rest of my day with intention.' },
  { icon: '◌', title: 'Explore an idea', prompt: 'I have an idea I would like to explore. Help me think it through.' },
  { icon: '⌁', title: 'Just talk', prompt: 'I would like someone to talk to. Can we have a thoughtful conversation?' },
];

function App() {
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');
  const activeChat = chats.find(c => c.id === activeId);

  function newChat() { setActiveId(null); setPendingPrompt(''); setSidebarOpen(false); }
  function selectChat(id) { setActiveId(id); setSidebarOpen(false); }
  function updateMessages(id, messages) {
    setChats(old => old.map(c => c.id === id ? { ...c, messages, title: c.title === 'New conversation' && messages[0] ? messages[0].content.slice(0, 34) : c.title, updated: Date.now() } : c));
  }
  function startConversation(prompt) {
    const id = crypto.randomUUID();
    setChats(old => [{ id, title: prompt.slice(0, 34), messages: [], updated: Date.now() }, ...old]);
    setActiveId(id);
    setPendingPrompt(prompt);
    setSidebarOpen(false);
    return id;
  }

  return (
    <div className={`app-shell ${dark ? 'dark' : ''}`}>
      {sidebarOpen && <button className="scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">p<span>·</span></div><span>peace<span className="brand-light">gpt</span></span></div>
        <button className="new-chat" onClick={newChat}><span>＋</span> New conversation</button>
        <div className="side-label">YOUR SPACE</div>
        <div className="history-list">
          {chats.length === 0 ? <div className="empty-history">Your conversations<br />will appear here.</div> : chats.map(chat => (
            <button key={chat.id} className={`history-item ${activeId === chat.id ? 'selected' : ''}`} onClick={() => selectChat(chat.id)}><span className="history-dot">◦</span><span>{chat.title || 'New conversation'}</span></button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="privacy-note"><span>✧</span><div><b>A quieter space to think.</b><small>Take a breath. Start where you are.</small></div></div>
          <button className="side-action" onClick={() => setDark(v => !v)}><span>{dark ? '☼' : '◐'}</span>{dark ? 'Light appearance' : 'Dark appearance'}</button>
          <div className="sidebar-foot">PEACEGPT <span>·</span> A SPACE FOR YOU</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu">☰</button>
          <div className="top-context"><span className="status-dot" /> A moment for yourself</div>
          <button className="top-new" onClick={newChat}>＋ <span>New chat</span></button>
        </header>
        <section className="conversation-area">
          {activeChat ? (
            <PuterChat key={activeChat.id} initialMessages={activeChat.messages} initialPrompt={pendingPrompt} onMessagesChange={msgs => updateMessages(activeChat.id, msgs)} />
          ) : (
            <div className="welcome">
              <div className="welcome-orbit"><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="orbit-core">✧</div></div>
              <div className="eyebrow">A SPACE TO PAUSE · A SPACE TO GROW</div>
              <h1>Come as you are.<br /><em>Find your clarity.</em></h1>
              <p className="welcome-copy">A thoughtful space to untangle your thoughts, explore ideas,<br className="desktop-break" /> and find a little more peace in the everyday.</p>
              <div className="starter-heading">A PLACE TO BEGIN <span>— choose a prompt or write your own</span></div>
              <div className="starter-grid">{starters.map(item => <button className="starter-card" key={item.title} onClick={() => startConversation(item.prompt)}><span className="starter-icon">{item.icon}</span><span className="starter-title">{item.title}</span><span className="starter-arrow">↗</span></button>)}</div>
              <div className="welcome-bottom"><span>✧</span> There is no rush. Take this one moment at a time.</div>
              <PuterChat key="welcome" compact onStart={startConversation} />
            </div>
          )}
        </section>
        <footer className="main-footer">PeaceGPT can make mistakes. Take what helps, and leave what doesn't.</footer>
      </main>
    </div>
  );
}

export default App;
