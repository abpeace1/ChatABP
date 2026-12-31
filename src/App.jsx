import { useEffect, useMemo, useState } from 'react';
import PuterChat from './PuterChat';
import Icon from './components/Icon';
import './App.css';

const STORAGE_KEY = 'chatabp.conversations.v2';
const starters = [
  { icon: 'zap', title: 'Turn notes into a plan', prompt: 'Here are my rough notes and tasks. Help me organize them into a clear, actionable plan.' },
  { icon: 'book-open', title: 'Break down a complex topic', prompt: 'Explain a complex topic to me in plain English, then quiz me to make sure I get it.' },
  { icon: 'sparkles', title: 'Brainstorm & pressure-test', prompt: 'I have a rough idea I want to build or explore. Help me brainstorm angles and spot blind spots.' },
  { icon: 'messages', title: 'Think out loud', prompt: 'Let’s bounce some ideas around—ready for a quick, sharp conversation?' },
];

function readSavedChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(chat => chat && chat.id && Array.isArray(chat.messages)) : [];
  } catch {
    return [];
  }
}

function App() {
  const [chats, setChats] = useState(readSavedChats);
  const [activeId, setActiveId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('chatabp.theme') === 'dark');
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [search, setSearch] = useState('');
  const activeChat = chats.find(chat => chat.id === activeId);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('chatabp.theme', dark ? 'dark' : 'light');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }, [dark]);

  const filteredChats = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? chats.filter(chat => chat.title.toLowerCase().includes(term) || chat.messages.some(message => message.content.toLowerCase().includes(term))) : chats;
  }, [chats, search]);

  function newChat() {
    setActiveId(null);
    setPendingPrompt('');
    setSidebarOpen(false);
  }

  function selectChat(id) {
    setPendingPrompt('');
    setActiveId(id);
    setSidebarOpen(false);
  }

  function updateMessages(id, messages) {
    setChats(old => old.map(chat => chat.id === id ? {
      ...chat,
      messages,
      title: chat.title === 'New conversation' && messages[0] ? messages[0].content.slice(0, 42) : chat.title,
      updated: Date.now(),
    } : chat));
  }

  function startConversation(prompt) {
    const id = crypto.randomUUID();
    setChats(old => [{ id, title: prompt.slice(0, 42), messages: [], updated: Date.now() }, ...old]);
    setActiveId(id);
    setPendingPrompt(prompt);
    setSidebarOpen(false);
  }

  function deleteChat(id) {
    setChats(old => old.filter(chat => chat.id !== id));
    if (activeId === id) newChat();
  }

  function exportChat() {
    if (!activeChat) return;
    const body = activeChat.messages.map(message => `## ${message.role === 'assistant' ? 'ChatABP' : 'You'}\n\n${message.content}`).join('\n\n---\n\n');
    const blob = new Blob([`# ${activeChat.title}\n\n${body}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeChat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'chatabp-conversation'}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={`app-shell ${dark ? 'dark' : ''}`}>
      {sidebarOpen && <button className="scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <img src="/icons/chatabp-mark.svg" alt="" className="brand-mark-img" width={31} height={31} draggable="false" />
          <span>Chat<span className="brand-light">ABP</span></span>
        </div>
        <button className="new-chat" onClick={newChat}><Icon name="plus" size={16} className="icon-accent" /> New chat <kbd>⌘ K</kbd></button>
        <div className="side-label">YOUR WORKSPACE</div>
        <label className="history-search"><Icon name="search" size={15} className="icon-muted" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search conversations" aria-label="Search conversations" /></label>
        <div className="side-label recent-label">RECENT THREADS <span>{filteredChats.length}</span></div>
        <div className="history-list">
          {filteredChats.length === 0 ? <div className="empty-history">{search ? 'No matching conversations.' : <>Your conversations<br />will appear here.</>}</div> : filteredChats.map(chat => (
            <div className={`history-entry ${activeId === chat.id ? 'selected' : ''}`} key={chat.id}>
              <button className="history-item" onClick={() => selectChat(chat.id)} title={chat.title}>
                <Icon name="message-square" size={14} className="history-dot icon-accent" /><span>{chat.title || 'New conversation'}</span>
              </button>
              <button className="delete-chat" onClick={() => deleteChat(chat.id)} aria-label={`Delete ${chat.title}`} title="Delete conversation"><Icon name="trash" size={14} className="icon-muted" /></button>
            </div>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="privacy-note"><Icon name="sparkles" size={16} className="icon-accent" /><div><b>Not a search bar—a sidekick.</b><small>Productivity, learning, and casual chat.</small></div></div>
          <button className="side-action" onClick={() => setDark(value => !value)}><Icon name={dark ? 'sun' : 'moon'} size={15} className="icon-muted" />{dark ? 'Light appearance' : 'Dark appearance'}</button>
          <div className="sidebar-foot">ChatABP <span>·</span> YOUR PERSONAL AI WORKSPACE</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-leading">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Icon name="menu" size={20} /></button>
            <div className="top-context"><span className="status-dot" /> Sidekick ready</div>
          </div>
          <div className="topbar-actions">
            {activeChat && <button className="top-new export-button" onClick={exportChat} title="Export conversation"><Icon name="download" size={14} /> <span>Export</span></button>}
            <button className="top-new" onClick={newChat}><Icon name="plus" size={14} /> <span>New chat</span></button>
          </div>
        </header>
        <section className="conversation-area">
          {activeChat ? <PuterChat key={activeChat.id} initialMessages={activeChat.messages} initialPrompt={pendingPrompt} onMessagesChange={messages => updateMessages(activeChat.id, messages)} /> : (
            <div className="welcome">
              <div className="welcome-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-core"><Icon name="zap" size={19} className="icon-accent" /></div></div>
              <div className="eyebrow">PRODUCTIVITY · LEARNING · CASUAL CHAT</div>
              <h1>Not a search bar—<br /><em>a sidekick.</em></h1>
              <p className="welcome-copy">A personal AI workspace built around the way you think, work, and learn.<br className="desktop-break" /> No endless blue links—just straight answers and momentum.</p>
              <div className="starter-heading">JUMP RIGHT IN <span>— pick a starter or type anything below</span></div>
              <div className="starter-grid">{starters.map(item => <button className="starter-card" key={item.title} onClick={() => startConversation(item.prompt)}><span className="starter-icon"><Icon name={item.icon} size={16} className="icon-accent" /></span><span className="starter-title">{item.title}</span><span className="starter-arrow"><Icon name="arrow-up-right" size={14} className="icon-muted" /></span></button>)}</div>
              <div className="welcome-bottom"><Icon name="sparkles" size={12} className="icon-accent" /> Built to clear your plate, sharpen ideas, and keep things moving.</div>
              <PuterChat key="welcome" compact onStart={startConversation} />
            </div>
          )}
        </section>
        <footer className="main-footer">ChatABP can make mistakes. Double-check important details.</footer>
      </main>
    </div>
  );
}

export default App;
