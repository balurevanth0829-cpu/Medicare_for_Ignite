import React, { useState, useEffect } from 'react';
import { useMediLink } from '../../context/MediLinkContext';
import { Brain, FileText, Activity, HeartPulse, FileUp, MessageSquare, Send, Mic, Paperclip, AlertTriangle, Volume2, VolumeX, Globe, Play, Square, Sparkles } from 'lucide-react';

const PatientAIDisease = () => {
  const { showToast } = useMediLink();
  const [activeTab, setActiveTab] = useState('chat');

  // Multilingual State
  const [selectedLang, setSelectedLang] = useState('en');

  const languages = [
    { code: 'en', name: 'English (US)', speechCode: 'en-US' },
    { code: 'hi', name: 'Hindi (हिन्दी)', speechCode: 'hi-IN' },
    { code: 'te', name: 'Telugu (తెలుగు)', speechCode: 'te-IN' },
    { code: 'ta', name: 'Tamil (தமிழ்)', speechCode: 'ta-IN' },
    { code: 'es', name: 'Spanish (Español)', speechCode: 'es-ES' },
    { code: 'fr', name: 'French (Français)', speechCode: 'fr-FR' }
  ];

  const languageReplies = {
    en: {
      userMri: "Explain my recent MRI report in simple terms.",
      mriReply: "Your Brain MRI scan shows normal brain architecture with mild, benign vascular changes that are typical of tension headaches or migraines. There are no indications of tumors, mass effect, or strokes. The results are reassuring, though you should review migraine management options with Dr. Christian Barnard.",
      generalReply: "Based on your Universal EHR records: All recent vitals (BP 120/80, HR 72bpm) and MRI diagnostics remain stable. Regular hydration and limiting screen exposure is advised. Feel free to ask more or consult Dr. Christian Barnard."
    },
    hi: {
      userMri: "मेरी हालिया एमआरआई रिपोर्ट को आसान शब्दों में समझाएं।",
      mriReply: "आपकी मस्तिष्क एमआरआई स्कैन सामान्य मस्तिष्क संरचना दर्शाती है। तनाव या माइग्रेन के हल्के परिवर्तन दिखाई दे रहे हैं। किसी ट्यूमर या स्ट्रोक का कोई संकेत नहीं है। परिणाम आश्वस्त करने वाले हैं, कृपया डॉ. क्रिश्चियन बर्नार्ड से परामर्श लें।",
      generalReply: "आपके स्वास्थ्य रिकॉर्ड के अनुसार: सभी वीटल पैरामीटर (रक्तचाप 120/80, हृदय गति 72bpm) सामान्य हैं। नियमित रूप से पानी पीएं और स्क्रीन का समय सीमित रखें। आप और प्रश्न पूछ सकते हैं या डॉ. क्रिश्चियन बर्नार्ड से परामर्श कर सकते हैं।"
    },
    te: {
      userMri: "నా ఇటీవలి MRI నివేదికను సరళమైన పదాలలో వివరించండి.",
      mriReply: "మీ మెదడు MRI స్కాన్ సాధారణ నిర్మాణాన్నే చూపుతోంది. మైగ్రేన్ సంబంధిత స్వల్ప మార్పులు మాత్రమే కనిపిస్తున్నాయి. ఎటువంటి ట్యూమర్లు లేదా స్ట్రోక్ సంకేతాలు లేవు. ఆరోగ్య ఫలితాలు సురక్షితంగా ఉన్నాయి, మరిన్ని వివరాలకు డాక్టర్ క్రిస్టియన్ బర్నార్డ్‌ను సంప్రదించండి.",
      generalReply: "మీ Universal EHR రికార్డుల ప్రకారం: మీ రక్తపోటు (120/80), గుండె వేగం (72bpm) మరియు MRI నివేదికలు స్థిరంగా ఉన్నాయి. తగినంత నీరు త్రాగండి మరియు స్క్రీన్ సమయాన్ని పరిమితం చేయండి. ఏవైనా ప్రశ్నలు ఉంటే డాక్టర్ క్రిస్టియన్ బర్నార్డ్‌ను సంప్రదించండి."
    },
    ta: {
      userMri: "எனது சமீபத்திய எம்.ஆர்.ஐ அறிக்கையை எளிய சொற்களில் விளக்கவும்.",
      mriReply: "உங்கள் மூளை எம்.ஆர்.ஐ ஸ்கேன் சாதாரண மூளை அமைப்பைக் காட்டுகிறது. ஒற்றைத்தலைவலி தொடர்பான சிறிய இரத்தக் குழாய் மாற்றங்கள் மட்டுமே உள்ளன. கட்டி அல்லது பக்கவாதத்திற்கான அறிகுறிகள் இல்லை. டாக்டர் கிறிஸ்டியன் பார்னார்டை கலந்தாலோசிக்கவும்.",
      generalReply: "உங்கள் மருத்துவப் பதிவுகளின்படி: உங்கள் இரத்த அழுத்தம் (120/80), இதயத் துடிப்பு (72bpm) மற்றும் எம்ஆர்ஐ அறிக்கைகள் சீராக உள்ளன. தொடர்ந்து நீர்ச்சத்து அருந்தவும் மற்றும் திரைப் பயன்பாட்டைக் குறைக்கவும். டாக்டர் கிறிஸ்டியன் பார்னார்டை அணுகலாம்."
    },
    es: {
      userMri: "Explique mi informe reciente de resonancia magnética en términos sencillos.",
      mriReply: "Su resonancia magnética cerebral muestra una estructura cerebral normal con leves cambios vasculares benignos típicos de migrañas. No hay signos de tumores o accidentes cerebrovasculares. Los resultados son tranquilizadores, consulte al Dr. Christian Barnard.",
      generalReply: "Según sus registros de EHR: Todos sus signos vitales (PA 120/80, FC 72bpm) y diagnósticos de resonancia se mantienen estables. Se recomienda hidratación regular y limitar el tiempo de pantalla. Consulte al Dr. Christian Barnard."
    },
    fr: {
      userMri: "Expliquez mon récent rapport d'IRM en termes simples.",
      mriReply: "Votre IRM cérébrale montre une architecture cérébrale normale avec de légères modifications vasculaires bénignes typiques des migraines. Il n'y a aucun signe de tumeur ou d'AVC. Les résultats sont rassurants, veuillez consulter le Dr Christian Barnard.",
      generalReply: "Selon vos dossiers EHR: Tous vos signes vitaux (TA 120/80, FC 72bpm) et diagnostics IRM restent stables. Une hydratation régulière et une limitation du temps d'écran sont recommandées. Consultez le Dr Christian Barnard."
    }
  };

  // Chat State
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'user',
      text: languageReplies.en.userMri
    },
    {
      id: 2,
      sender: 'ai',
      text: languageReplies.en.mriReply
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [isListening, setIsListening] = useState(false);

  // Prediction State
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  // Update initial message text when language changes
  useEffect(() => {
    const texts = languageReplies[selectedLang] || languageReplies.en;
    setMessages([
      { id: 1, sender: 'user', text: texts.userMri },
      { id: 2, sender: 'ai', text: texts.mriReply }
    ]);
  }, [selectedLang]);

  // Text-to-Speech Multilingual Voiceover Handler
  const handleVoiceover = (msgId, text) => {
    if (!('speechSynthesis' in window)) {
      showToast('Text-to-speech voiceover is not supported in this browser.', 'warning');
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    setSpeakingMsgId(msgId);

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = languages.find(l => l.code === selectedLang);
    utterance.lang = targetLang ? targetLang.speechCode : 'en-US';
    utterance.rate = 0.92;

    utterance.onend = () => {
      setSpeakingMsgId(null);
    };

    utterance.onerror = () => {
      setSpeakingMsgId(null);
    };

    window.speechSynthesis.speak(utterance);
    showToast(`Voiceover playing in ${targetLang?.name || 'English'}...`, 'info');
  };

  // Multilingual Speech Recognition Mic Handler
  const handleMicClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showToast('Speech recognition mic input is not supported by your browser. Please type your message.', 'warning');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      const targetLang = languages.find(l => l.code === selectedLang);
      recognition.lang = targetLang ? targetLang.speechCode : 'en-US';
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        showToast(`Listening in ${targetLang?.name || 'English'}... Speak now!`, 'info');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
        showToast('Voice message captured!', 'success');
      };

      recognition.onerror = () => {
        setIsListening(false);
        showToast('Voice input error. Please try again or type.', 'warning');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      setIsListening(false);
      showToast('Could not start microphone.', 'warning');
    }
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = { id: Date.now(), sender: 'user', text: inputText };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const replies = languageReplies[selectedLang] || languageReplies.en;
      const aiReply = {
        id: Date.now() + 1,
        sender: 'ai',
        text: replies.generalReply
      };
      setMessages(prev => [...prev, aiReply]);
      setIsTyping(false);

      // Auto-play voiceover in selected language
      if ('speechSynthesis' in window) {
        handleVoiceover(aiReply.id, aiReply.text);
      }
    }, 1200);
  };

  const handleAnalyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setResults({
        diseases: [
          { name: 'Migraine / Vascular Headache', confidence: 92, risk: 'Low', specialist: 'Neurologist (Dr. Christian Barnard)' },
          { name: 'Tension-Type Headache', confidence: 76, risk: 'Low', specialist: 'General Physician' }
        ],
        advice: 'Maintain adequate hydration (2.5L/day) and structured sleep intervals. Limit prolonged blue-light screen exposure. MRI scan shows clean results with no mass effect.',
        tests: ['Vitamin D3 & B12 Panel', 'Comprehensive Electrolyte Panel']
      });
      setAnalyzing(false);
    }, 1800);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px', minHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div className="flex-between mb-20 flex-wrap gap-16">
        <div>
          <h2 className="section-title m-0 flex align-center gap-8 text-2xl font-bold">
            <Sparkles className="text-primary"/> AI Clinical Health Assistant
          </h2>
          <p className="text-sm text-secondary m-0">Multilingual Diagnostic Insights & Real-Time EHR Consultation</p>
        </div>

        {/* Multilingual Speech Voiceover Selector */}
        <div className="flex align-center gap-12 bg-white p-8 px-16 border rounded-xl shadow-sm" style={{ background: '#ffffff', padding: '8px 16px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
          <Globe size={18} className="text-primary" />
          <span className="text-xs font-bold text-slate-700">Language / भाषा / భాష:</span>
          <select 
            className="p-4 bg-slate-50 border rounded text-xs font-bold outline-none cursor-pointer text-blue-900"
            value={selectedLang}
            onChange={(e) => {
              const langCode = e.target.value;
              setSelectedLang(langCode);
              const langName = languages.find(l => l.code === langCode)?.name;
              showToast(`Language & Voiceover switched to ${langName}`, 'success');
            }}
            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}
          >
            {languages.map(l => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Spacious Container */}
      <div className="glass-card" style={{ flex: 1, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: '620px', borderRadius: '16px' }}>
        
        {/* Nav Tabs */}
        <div className="flex border-b bg-slate-50 p-8 gap-8" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '8px 16px' }}>
          <button 
            className={`btn flex-1 py-14 font-bold text-base border-none cursor-pointer transition-all flex align-center justify-center gap-8 ${activeTab === 'chat' ? 'btn-primary shadow-sm' : 'btn-outline bg-white text-slate-700'}`}
            onClick={() => setActiveTab('chat')}
            style={{ borderRadius: '8px', padding: '12px' }}
          >
            <MessageSquare size={18} /> Multilingual Interactive AI Chatbot
          </button>
          <button 
            className={`btn flex-1 py-14 font-bold text-base border-none cursor-pointer transition-all flex align-center justify-center gap-8 ${activeTab === 'prediction' ? 'btn-primary shadow-sm' : 'btn-outline bg-white text-slate-700'}`}
            onClick={() => setActiveTab('prediction')}
            style={{ borderRadius: '8px', padding: '12px' }}
          >
            <Brain size={18} /> Symptom & Disease Prediction Engine
          </button>
        </div>

        {/* Tab 1: Large Interactive AI Chatbot */}
        {activeTab === 'chat' && (
          <div className="flex-col h-full bg-white p-24" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px', background: '#ffffff' }}>
            
            {/* Messages Scroll Area */}
            <div className="chat-messages bg-slate-50/80 rounded-2xl p-24 mb-20 border overflow-y-auto flex-1" style={{ flex: 1, minHeight: '380px', display: 'flex', flexDirection: 'column', gap: '20px', padding: '24px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              {messages.map(msg => (
                <div 
                  key={msg.id} 
                  className={`chat-row flex gap-12 max-w-[85%] ${msg.sender === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}
                  style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', display: 'flex', gap: '12px' }}
                >
                  {msg.sender === 'user' ? (
                    <img src="/patient-avatar.png" alt="User" className="w-[40px] h-[40px] rounded-full object-cover border-2 border-primary flex-shrink-0" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div className="w-[40px] h-[40px] rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-md" style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Brain size={22} />
                    </div>
                  )}

                  <div className="flex-col gap-6" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div 
                      className={`p-16 rounded-2xl text-base line-height-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-tr-none font-medium' : 'bg-white border text-slate-800 rounded-tl-none border-slate-200'}`}
                      style={{
                        padding: '16px 20px',
                        fontSize: '15px',
                        lineHeight: '1.6',
                        borderRadius: '16px',
                        background: msg.sender === 'user' ? '#2563eb' : '#ffffff',
                        color: msg.sender === 'user' ? '#ffffff' : '#1e293b',
                        border: msg.sender === 'ai' ? '1px solid #cbd5e1' : 'none'
                      }}
                    >
                      {msg.text}
                    </div>

                    {/* AI Multilingual Voiceover Bar */}
                    {msg.sender === 'ai' && (
                      <div className="flex align-center gap-8 text-xs text-secondary mt-2">
                        <button 
                          className={`btn-icon-small flex align-center gap-4 px-10 py-4 rounded-full border text-xs font-bold transition-all ${speakingMsgId === msg.id ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                          onClick={() => handleVoiceover(msg.id, msg.text)}
                          style={{ padding: '4px 10px', borderRadius: '12px', cursor: 'pointer' }}
                        >
                          {speakingMsgId === msg.id ? (
                            <>
                              <Square size={12} className="text-amber-600 fill-current" /> Stop Voiceover
                            </>
                          ) : (
                            <>
                              <Volume2 size={14} className="text-primary" /> Listen Voiceover ({languages.find(l => l.code === selectedLang)?.name.split(' ')[0]})
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-12 align-center self-start">
                  <div className="w-[36px] h-[36px] rounded-full bg-blue-600 text-white flex items-center justify-center" style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={18} />
                  </div>
                  <div className="p-12 bg-white border rounded-2xl text-xs text-slate-500 font-bold flex items-center gap-6">
                    <Activity size={14} className="animate-spin text-primary" /> AI is generating response in {languages.find(l => l.code === selectedLang)?.name}...
                  </div>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="chat-input-wrapper">
              <div className="chat-input-box border-2 border-slate-300 focus-within:border-primary shadow-md flex items-center p-8 px-16 rounded-full bg-white transition-all" style={{ border: '2px solid #cbd5e1', borderRadius: '30px', padding: '8px 16px', background: '#ffffff' }}>
                <button type="button" className="btn-icon-rounded text-secondary bg-transparent hover:text-primary" title="Attach Medical Document" onClick={() => showToast('Attaching recent MRI document to chat context...', 'info')}>
                  <Paperclip size={20} />
                </button>

                <input 
                  type="text" 
                  placeholder={`Ask AI Clinical Assistant in ${languages.find(l => l.code === selectedLang)?.name}...`}
                  className="flex-1 border-none outline-none px-12 text-base font-medium"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: '15px' }}
                />

                {/* Multilingual Voice Dictation Mic */}
                <button 
                  type="button" 
                  className={`btn-icon-rounded transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'text-slate-600 hover:text-primary bg-slate-100'}`}
                  title="Click to speak (Multilingual Mic)"
                  onClick={handleMicClick}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', margin: '0 8px' }}
                >
                  <Mic size={20} />
                </button>

                <button 
                  type="submit" 
                  className="btn-icon-rounded bg-blue-600 hover:bg-blue-700 text-white shadow-md flex items-center justify-center"
                  disabled={!inputText.trim()}
                  style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Disease Prediction */}
        {activeTab === 'prediction' && (
          <div className="p-32 bg-white flex-1 overflow-y-auto">
            {!results ? (
              <div className="text-center py-32 flex-1 flex flex-col items-center justify-center" style={{ maxWidth: '650px', margin: '0 auto' }}>
                <div className="bg-blue-50 p-24 rounded-full text-primary mb-24 flex align-center justify-center" style={{ width: '96px', height: '96px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', margin: '0 auto 24px auto' }}>
                  <Brain size={56} />
                </div>
                <h2 className="m-0 mb-8 text-2xl font-bold">AI Clinical Symptom & Report Analyzer</h2>
                <p className="text-secondary mb-24 text-base">Analyze your latest MRI scan, CBC lab tests, and symptoms using predictive clinical machine learning.</p>
                
                <div className="bg-amber-50 border border-amber-200 text-amber-900 p-16 rounded-xl text-sm text-left mb-32 w-full flex items-start gap-12">
                  <AlertTriangle size={24} className="text-amber-600 flex-shrink-0 mt-2" />
                  <p className="m-0 font-medium">
                    <strong>Medical Disclaimer:</strong> AI predictions are preliminary clinical indicators based on uploaded data and DO NOT replace a confirmed diagnosis by your physician Dr. Christian Barnard.
                  </p>
                </div>

                <button 
                  className="btn btn-primary w-full max-w-[360px] flex align-center justify-center gap-8 py-16 text-base font-bold rounded-xl shadow-lg" 
                  onClick={handleAnalyze} 
                  disabled={analyzing}
                  style={{ padding: '16px 24px', borderRadius: '12px', fontSize: '16px' }}
                >
                  {analyzing ? <Activity className="animate-spin" size={20}/> : <FileUp size={20}/>}
                  {analyzing ? 'Processing Brain MRI Diagnostics...' : 'Analyze Brain MRI Report Data'}
                </button>
              </div>
            ) : (
              <div className="grid-2 gap-24" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div className="border rounded-xl p-24 bg-white shadow-sm">
                  <h3 className="flex align-center gap-8 m-0 mb-16 text-primary font-bold text-lg"><Activity/> Diagnostic Match Probability</h3>
                  {results.diseases.map((d, i) => (
                    <div key={i} className="mb-16 p-16 border rounded-lg bg-slate-50 relative overflow-hidden">
                      <div className="absolute top-0 left-0 bottom-0 bg-blue-500 opacity-10" style={{ width: `${d.confidence}%` }}></div>
                      <div className="relative z-10 flex-between mb-8">
                        <h4 className="m-0 text-base font-bold">{d.name}</h4>
                        <span className="font-bold text-primary text-base">{d.confidence}% Match</span>
                      </div>
                      <div className="relative z-10 flex gap-8">
                        <span className="badge border">Risk: {d.risk}</span>
                        <span className="badge border bg-white font-bold">{d.specialist}</span>
                      </div>
                    </div>
                  ))}
                  <button className="btn btn-outline w-full mt-12" onClick={() => showToast('Navigating to appointment booking with Dr. Christian Barnard...', 'info')}>
                    Book Consultation with Specialist
                  </button>
                </div>

                <div className="flex-col gap-24" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="border rounded-xl p-24 bg-white shadow-sm">
                    <h3 className="flex align-center gap-8 m-0 mb-16 text-emerald-600 font-bold text-lg"><HeartPulse/> AI Preventive Protocol</h3>
                    <p className="line-height-lg m-0 text-slate-700 text-sm">{results.advice}</p>
                  </div>
                  <div className="border rounded-xl p-24 bg-white shadow-sm">
                    <h3 className="flex align-center gap-8 m-0 mb-16 text-indigo-600 font-bold text-lg"><FileText/> Suggested Diagnostic Panels</h3>
                    <ul className="m-0 pl-20 text-slate-700 text-sm space-y-4" style={{ paddingLeft: '20px', lineHeight: '1.6' }}>
                      {results.tests.map((t, i) => <li key={i} className="font-medium">{t}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientAIDisease;
