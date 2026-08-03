import React, { useState } from 'react';
import { queryShuttleAgent } from '../services/aiAssistantService';

export default function AIAssistantModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [promptInput, setPromptInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: '👋 Hi! I am your AI Campus Shuttle Concierge Agent. Ask me about routes, schedules, or seat availability!' }
  ]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    const userText = promptInput.trim();
    setPromptInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);

    const agentRes = await queryShuttleAgent(userText);
    setMessages(prev => [...prev, { sender: 'bot', text: agentRes }]);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '30px',
          border: 'none',
          boxShadow: '0 10px 25px rgba(37, 99, 235, 0.4)',
          cursor: 'pointer',
          fontWeight: 'bold',
          fontSize: '14px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <span>🤖</span>
        <span>AI Shuttle Agent</span>
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 1001,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            maxWidth: '480px',
            width: '100%',
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '80vh'
          }}>
            <div style={{
              backgroundColor: '#2563eb',
              color: 'white',
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px' }}>🤖 AI Shuttle Concierge Agent</h3>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ padding: '16px', overflowY: 'auto', flex: 1, backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {messages.map((m, idx) => (
                <div key={idx} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                  <div style={{
                    backgroundColor: m.sender === 'user' ? '#2563eb' : 'white',
                    color: m.sender === 'user' ? 'white' : '#1e293b',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    border: m.sender === 'bot' ? '1px solid #e2e8f0' : 'none'
                  }}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} style={{ padding: '12px', display: 'flex', gap: '8px', borderTop: '1px solid #e2e8f0', backgroundColor: 'white' }}>
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask e.g. 'Next shuttle to TT tower'..."
                style={{ flex: 1, padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '13px', outline: 'none' }}
              />
              <button type="submit" style={{ backgroundColor: '#2563eb', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '10px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
