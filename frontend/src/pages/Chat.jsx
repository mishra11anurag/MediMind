import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { api } from '../utils/api';
import logoImg from '../assets/logo.png';
import '../css/chat.css';

/* ---------- settings you may need to change ---------- */
const REQUIRE_LOGIN = true; // set to false to preview the page without a backend

const DEPTS = [
  { id: 'gen', name: 'General medicine', c: '#b79bff', sub: 'Ask about symptoms, conditions or medicines' },
  { id: 'ortho', name: 'Orthopedics', c: '#6ec6ff', sub: 'Bones, joints, muscles and injuries' },
  { id: 'neuro', name: 'Neurology', c: '#ff9bd2', sub: 'Brain, nerves, headaches and dizziness' },
  { id: 'cardio', name: 'Cardiology', c: '#ff8a80', sub: 'Heart, blood pressure and circulation' },
  { id: 'psych', name: 'Psychiatry', c: '#7ee0b5', sub: 'Mood, stress, sleep and anxiety' },
];
const SUG = [
  ['Neurology', 'I have had a headache behind my eyes for two days'],
  ['Orthopedics', 'My knee hurts when I climb stairs. What could it be?'],
  ['Medicine library', 'What is paracetamol used for and what are its limits?'],
  ['Psychiatry', 'I feel anxious and can’t sleep before exams'],
];
const RISK = { low: ['General guidance', '--low'], mod: ['General guidance', '--mod'], high: ['Seek urgent care', '--high'] };

function readPartialJsonString(source, quoteIndex) {
  let value = '';
  const escapes = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
  for (let i = quoteIndex + 1; i < source.length; i += 1) {
    const char = source[i];
    if (char === '"') return { value, complete: true, next: i + 1 };
    if (char !== '\\') { value += char; continue; }
    i += 1;
    if (i >= source.length) break;
    const escaped = source[i];
    if (escaped === 'u') {
      const hex = source.slice(i + 1, i + 5);
      if (hex.length < 4 || !/^[0-9a-f]{4}$/i.test(hex)) break;
      value += String.fromCharCode(parseInt(hex, 16));
      i += 4;
    } else {
      value += escapes[escaped] ?? escaped;
    }
  }
  return { value, complete: false, next: source.length };
}

function partialJsonStringField(source, key) {
  const markerIndex = source.indexOf(JSON.stringify(key));
  if (markerIndex < 0) return '';
  const colon = source.indexOf(':', markerIndex + key.length + 2);
  if (colon < 0) return '';
  let i = colon + 1;
  while (/\s/.test(source[i] || '')) i += 1;
  return source[i] === '"' ? readPartialJsonString(source, i).value : '';
}

function partialJsonStringArray(source, key) {
  const markerIndex = source.indexOf(JSON.stringify(key));
  if (markerIndex < 0) return [];
  const colon = source.indexOf(':', markerIndex + key.length + 2);
  if (colon < 0) return [];
  let i = colon + 1;
  while (/\s/.test(source[i] || '')) i += 1;
  if (source[i] !== '[') return [];
  i += 1;

  const items = [];
  while (i < source.length) {
    while (/[\s,]/.test(source[i] || '')) i += 1;
    if (source[i] !== '"') break;
    const item = readPartialJsonString(source, i);
    items.push(item.value);
    if (!item.complete) break;
    i = item.next;
  }
  return items;
}

function extractPartialGuidance(jsonText, risk = 'low') {
  return {
    risk,
    intro: partialJsonStringField(jsonText, 'summary'),
    why: partialJsonStringArray(jsonText, 'possible_causes'),
    tips: partialJsonStringArray(jsonText, 'self_care_tips'),
    seek: partialJsonStringArray(jsonText, 'when_to_seek_care'),
    advice: partialJsonStringField(jsonText, 'general_advice'),
  };
}

async function askBackend(message, onProgress) {
  const res = await fetch('/analyze/stream', {
    method: 'POST',
    headers: api.getHeaders(),
    credentials: 'include',
    body: JSON.stringify({ symptoms: message }),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.error || error.detail?.error || error.detail?.message || 'Unable to get a response. Please try again.');
  }
  if (!res.body) throw new Error('Streaming is unavailable in this browser. Please try again.');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let generated = '';
  let completedResponse = null;
  let streamedRisk = 'low';

  const handleFrame = (frame) => {
    const data = frame.split(/\r?\n/).filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trimStart()).join('\n');
    if (!data) return;
    const event = JSON.parse(data);
    if (event.type === 'start') {
      streamedRisk = event.emergency_detected ? 'high' : 'low';
      onProgress(extractPartialGuidance(generated, streamedRisk));
    } else if (event.type === 'token') {
      generated += event.text || '';
      onProgress(extractPartialGuidance(generated, streamedRisk));
    } else if (event.type === 'complete') {
      completedResponse = event.response;
    } else if (event.type === 'error') {
      throw new Error(event.message || 'The AI service could not complete the response.');
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    let boundary = buffer.indexOf('\n\n');
    while (boundary >= 0) {
      handleFrame(buffer.slice(0, boundary));
      buffer = buffer.slice(boundary + 2);
      boundary = buffer.indexOf('\n\n');
    }
    if (done) break;
  }
  if (buffer.trim()) handleFrame(buffer);
  if (!completedResponse?.guidance) throw new Error('The server ended the stream before completing the response. Please try again.');

  const d = completedResponse;
  return {
    risk: d.emergency_detected ? 'high' : 'low',
    intro: d.guidance.summary || 'Here is general health information for your question.',
    why: d.guidance.possible_causes || [],
    tips: d.guidance.self_care_tips || [],
    seek: d.guidance.when_to_seek_care || [],
    advice: d.guidance.general_advice || '',
    disclaimer: d.disclaimer || '',
  };
}

/* ---------- icons ---------- */
const Ic = ({ children, size = 20, fill }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const PlusIcon = () => <Ic size={18}><path d="M12 5v14M5 12h14" /></Ic>;
const SendIcon = () => <Ic><path d="M5 12h14M13 6l6 6-6 6" /></Ic>;
const ClipIcon = () => <Ic><path d="M21 12l-8.5 8.5a5 5 0 01-7-7L14 5a3.3 3.3 0 014.7 4.7l-8.5 8.5a1.7 1.7 0 01-2.4-2.4L15 8" /></Ic>;
const MenuIcon = () => <Ic><path d="M4 7h16M4 12h16M4 17h10" /></Ic>;
const LogoutIcon = () => <Ic size={18}><path d="M10 4H6a2 2 0 00-2 2v12a2 2 0 002 2h4" /><path d="M20 12H9M16 8l4 4-4 4" /></Ic>;
const SunIcon = () => <Ic><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Ic>;
const MoonIcon = () => <Ic fill="currentColor"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" /></Ic>;

const TypewriterText = ({ text = '', animate = false }) => {
  const characters = Array.from(text);
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (!animate || visible >= characters.length) return undefined;
    const timer = setTimeout(() => setVisible((count) => Math.min(count + 1, characters.length)), 18);
    return () => clearTimeout(timer);
  }, [animate, characters.length, visible]);

  return <>{animate ? characters.slice(0, visible).join('') : text}</>;
};

const List = ({ items, animate = false }) => (
  <ul>{items.map((x, i) => <li key={i}><TypewriterText text={x} animate={animate} /></li>)}</ul>
);

const AiBubble = ({ m }) => {
  const d = m.data;
  if (d.text) return <div className={`cp-b${m.error ? ' cp-error' : ''}`} role={m.error ? 'alert' : undefined}><p>{d.text}</p></div>;
  const [label, cssVar] = RISK[d.risk] || RISK.low;
  return (
    <div className="cp-b">
      <span className="cp-risk" style={{ '--c': `var(${cssVar})` }}>{label}</span>
      {d.intro && <p><TypewriterText text={d.intro} animate={m.animate} /></p>}
      {!!d.why?.length && <><h4>Common reasons</h4><List items={d.why} animate={m.animate} /></>}
      {!!d.tips?.length && <><h4>What you can do</h4><List items={d.tips} animate={m.animate} /></>}
      {!!d.seek?.length && <><h4>See a doctor if</h4><List items={d.seek} animate={m.animate} /></>}
      {d.advice && <><h4>General advice</h4><p><TypewriterText text={d.advice} animate={m.animate} /></p></>}
      {d.disclaimer && <div className="cp-src">{d.disclaimer}</div>}
      {m.streaming && <span className="cp-stream-caret" aria-hidden="true" />}
    </div>
  );
};

const Chat = () => {
  const { user, loading, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [dept, setDept] = useState('gen');
  const [chats, setChats] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [streamingData, setStreamingData] = useState(null);
  const [open, setOpen] = useState(false);
  const endRef = useRef(null);
  const taRef = useRef(null);

  const name = (user && (user.full_name || user.name || user.email)) || 'Guest';
  const key = `mm-chats:${(user && (user.id || user.email)) || 'guest'}`;
  const active = chats.find((c) => c.id === activeId);
  const msgs = active ? active.msgs : [];
  const D = DEPTS.find((d) => d.id === dept);

  useEffect(() => {
    if (REQUIRE_LOGIN && !loading && !user) navigate('/login', { replace: true });
  }, [loading, user, navigate]);

  useEffect(() => {
    try { setChats((JSON.parse(localStorage.getItem(key)) || []).map((chat) => ({ ...chat, msgs: chat.msgs.map((message) => ({ ...message, animate: false })) }))); } catch (e) { setChats([]); }
    setActiveId(null);
  }, [key]);
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(chats)); } catch (e) { /* ignore */ } }, [chats, key]);
  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ block: 'end' }); }, [msgs.length, busy, streamingData]);
  useEffect(() => {
    const t = taRef.current;
    if (t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 140) + 'px'; }
  }, [input]);

  const send = async (raw) => {
    const text = (raw || '').trim();
    if (!text || busy) return;
    let id = activeId;
    if (!id) {
      id = String(Date.now());
      const title = text.length > 34 ? text.slice(0, 34) + '…' : text;
      setChats((c) => [{ id, title, dept, msgs: [] }, ...c]);
      setActiveId(id);
    }
    const add = (m) => setChats((c) => c.map((x) => (x.id === id ? { ...x, msgs: [...x.msgs, m] } : x)));
    add({ role: 'user', text });
    setInput('');
    setStreamingData(null);
    setBusy(true);
    try {
      const data = await askBackend(text, setStreamingData);
      add({ role: 'ai', data, animate: true });
    } catch (error) {
      add({ role: 'ai', data: { text: error.message || 'Unable to reach the health assistant. Please try again.' }, error: true });
    } finally {
      setBusy(false);
      setStreamingData(null);
    }
  };

  const newChat = () => { if (busy) return; setActiveId(null); setInput(''); setOpen(false); };
  const handleLogout = async () => {
    try { if (logout) await logout(); else api.clearTokens(); } catch (e) { /* ignore */ }
    navigate('/login', { replace: true });
  };
  const dark = theme === 'dark';

  return (
    <div className={`chat-page${dark ? ' dark' : ''}`}>
      <div className={`cp-app${open ? ' open' : ''}`}>
        <aside className="cp-side" aria-label="Sidebar">
          <div className="cp-brand">
            <img src={logoImg} alt="" />
            <div><b>Medi<i>Mind</i></b><small>Your AI Wellbeing Coach</small></div>
          </div>
          <button className="cp-new" onClick={newChat}><PlusIcon />New chat</button>
          <div>
            <h3>Department</h3>
            <div className="cp-depts">
              {DEPTS.map((d) => (
                <button key={d.id} className="cp-dept" style={{ '--c': d.c }} aria-pressed={dept === d.id} onClick={() => { setDept(d.id); setOpen(false); }}>
                  <span className="dot" />{d.name}
                </button>
              ))}
            </div>
          </div>
          <div className="cp-histbox">
            <h3>Recent conversations</h3>
            <div className="cp-hist">
              {chats.length === 0 && <div className="cp-empty-hist">No conversations yet</div>}
              {chats.map((c) => (
                <button key={c.id} aria-current={c.id === activeId} onClick={() => { if (!busy) { setActiveId(c.id); setOpen(false); } }}>{c.title}</button>
              ))}
            </div>
          </div>
          <div className="cp-me">
            <div className="cp-av">{name.charAt(0).toUpperCase()}</div>
            <div><span>{name}</span><small>Patient view</small></div>
            <button className="cp-out" onClick={handleLogout} aria-label="Log out" title="Log out"><LogoutIcon /></button>
          </div>
        </aside>
        <div className="cp-scrim" onClick={() => setOpen(false)} />

        <section className="cp-main">
          <header className="cp-top">
            <button className="cp-icon cp-menu" onClick={() => setOpen(true)} aria-label="Open menu"><MenuIcon /></button>
            <div className="cp-grow">
              <h1>{dept === 'gen' ? 'Health assistant' : `${D.name} assistant`}</h1>
              <p>{D.sub}</p>
            </div>
            <button className="cp-icon" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label="Toggle light and dark theme">{dark ? <SunIcon /> : <MoonIcon />}</button>
          </header>

          <div className="cp-msgs" aria-live="polite">
            {msgs.length === 0 && !busy ? (
              <div className="cp-hero">
                <h2>How are you feeling today?<span className="script">Talk. Reflect. Heal.</span></h2>
                <p>Describe a symptom or ask about a condition, medicine or department. I’ll explain what’s common, how urgent it may be, and when to see a doctor.</p>
                <div className="cp-sug">
                  {SUG.map(([label, q]) => (
                    <button key={q} onClick={() => send(q)}><small>{label}</small><span>{q}</span></button>
                  ))}
                </div>
              </div>
            ) : (
              msgs.map((m, i) => m.role === 'user' ? (
                <div key={i} className="cp-row u"><div className="cp-b">{m.text}</div></div>
              ) : (
                <div key={i} className="cp-row a"><div className="cp-av">M</div><AiBubble m={m} /></div>
              ))
            )}
            {busy && (
              <div className="cp-row a">
                <div className="cp-av">M</div>
                {streamingData ? (
                  <AiBubble m={{ data: streamingData, streaming: true }} />
                ) : (
                  <div className="cp-b"><div className="cp-typing"><i /><i /><i /></div></div>
                )}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="cp-comp">
            <div className="cp-box">
              <button className="cp-clip" disabled title="Report upload is coming soon" aria-label="Attach report (coming soon)"><ClipIcon /></button>
              <textarea
                ref={taRef}
                rows={1}
                maxLength={500}
                value={input}
                placeholder="Describe your symptoms or ask a question…"
                aria-label="Message"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              />
              <button className="cp-send" disabled={busy || !input.trim()} onClick={() => send(input)} aria-label="Send message"><SendIcon /></button>
            </div>
            <p className="cp-note">MediMind shares general health information and risk indications, not a diagnosis. In an emergency, call 112.</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Chat;