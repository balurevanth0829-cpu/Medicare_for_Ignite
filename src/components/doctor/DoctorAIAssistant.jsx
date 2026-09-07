import React, { useState } from 'react';
import { Bot, UserRound, FileText, Send, Copy, RefreshCcw, Stethoscope } from 'lucide-react';

const DoctorAIAssistant = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Dr. Christian Barnard, how can I assist you? I can generate SOAP notes, analyze drug interactions, summarize patient history, or pull the latest clinical guidelines.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;
    
    setMessages(prev => [...prev, { id: Date.now(), sender: 'doctor', text: input }]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        sender: 'ai', 
        text: `**SOAP Note Generated for Vinay (ML-2026-7G5K9):**\n\n**S (Subjective):** Patient complains of recurring migraines 2-3 times a week, moderate to severe.\n**O (Objective):** Vitals stable. Recent MRI Brain (12 Jun) shows no acute pathology.\n**A (Assessment):** Chronic migraine without aura.\n**P (Plan):** Prescribed Sumatriptan 50mg PRN. Advised lifestyle modifications and follow-up in 4 weeks.\n\nWould you like me to attach this to his EHR?` 
      }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="animate-fade-in flex-col h-full" style={{ padding: '24px', height: 'calc(100vh - 100px)' }}>
      <h2 className="section-title m-0 mb-24">Clinical AI Assistant</h2>

      <div className="glass-card flex-1 flex-col relative overflow-hidden p-0">
        
        {/* Chat Area */}
        <div className="chat-messages flex-1 overflow-y-auto p-24">
          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-16 mb-24 ${msg.sender === 'doctor' ? 'flex-row-reverse' : ''}`}>
              <div className={`p-12 rounded-full ${msg.sender === 'ai' ? 'bg-primary-100 text-primary' : 'bg-slate-200 text-slate-700'}`}>
                {msg.sender === 'ai' ? <Bot size={20}/> : <Stethoscope size={20}/>}
              </div>
              <div className={`p-16 rounded-xl max-w-[70%] ${msg.sender === 'doctor' ? 'bg-primary text-white' : 'bg-slate-50 border text-slate-800'}`} style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                {msg.text}
                {msg.sender === 'ai' && msg.id > 1 && (
                  <div className="flex gap-12 mt-12 pt-12 border-t border-slate-200">
                    <button className="btn btn-sm btn-primary">Attach to EHR</button>
                    <button className="btn btn-sm btn-outline"><Copy size={14} className="mr-4"/> Copy</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-16 mb-24">
              <div className="p-12 rounded-full bg-primary-100 text-primary"><Bot size={20}/></div>
              <div className="p-16 rounded-xl bg-slate-50 border text-slate-500">
                 <div className="typing-indicator flex gap-4 align-center h-full">
                    <div className="dot w-[8px] h-[8px] bg-primary rounded-full"></div>
                    <div className="dot w-[8px] h-[8px] bg-primary rounded-full" style={{animationDelay: '0.2s'}}></div>
                    <div className="dot w-[8px] h-[8px] bg-primary rounded-full" style={{animationDelay: '0.4s'}}></div>
                 </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="chat-input-area p-16 border-t bg-white">
          <div className="suggested-prompts flex gap-8 mb-16 overflow-x-auto pb-8">
            <button className="badge badge-primary cursor-pointer border border-primary text-primary bg-primary-50" onClick={() => setInput("Generate a SOAP note for my last consultation with Vinay")}>Generate SOAP for Vinay</button>
            <button className="badge badge-primary cursor-pointer border border-primary text-primary bg-primary-50" onClick={() => setInput("Are there interactions between Sumatriptan and SSRIs?")}>Drug Interactions</button>
            <button className="badge badge-primary cursor-pointer border border-primary text-primary bg-primary-50" onClick={() => setInput("Summarize patient ML-2026-7G5K9's history")}>Summarize History</button>
          </div>
          
          <div className="flex gap-12 align-center bg-slate-50 rounded-full border px-16 py-8 focus-within:border-primary transition-all">
            <input 
              type="text" 
              className="flex-1 bg-transparent border-none outline-none p-8"
              placeholder="Ask for clinical assistance..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button className="btn-icon-rounded bg-primary text-white" onClick={handleSend} disabled={!input.trim()}>
              <Send size={18} style={{ marginLeft: '2px' }}/>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DoctorAIAssistant;
