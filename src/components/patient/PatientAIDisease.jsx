import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { onAuthStateChanged } from 'firebase/auth';
import { useMediLink } from '../../context/MediLinkContext';
import { auth } from '../../firebase';
import {
  extractMedicalDocument,
  fetchAIHealthStatus,
  generateAIResponse,
  stripMarkdownForSpeech,
} from '../../services/aiService';
import {
  deleteConversation,
  fetchAuthorizedReportAttachment,
  fileToReportAttachment,
  loadAIConsent,
  loadConversations,
  retrieveAuthorizedPatientContext,
  saveAIConsent,
  saveConversation,
} from '../../services/patientDataService';
import { isPersonalHealthQuery, validateReportFile } from '../../services/patientDataCore';
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  FileText,
  FileUp,
  Globe,
  HeartPulse,
  History,
  Lock,
  MessageSquare,
  Mic,
  Paperclip,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Stethoscope,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import './PatientAIDisease.css';

const LANGUAGES = [
  { code: 'en', name: 'English (US)', speechCode: 'en-US' },
  { code: 'hi', name: 'Hindi (हिन्दी)', speechCode: 'hi-IN' },
  { code: 'te', name: 'Telugu (తెలుగు)', speechCode: 'te-IN' },
  { code: 'ta', name: 'Tamil (தமிழ்)', speechCode: 'ta-IN' },
  { code: 'es', name: 'Spanish (Español)', speechCode: 'es-ES' },
  { code: 'fr', name: 'French (Français)', speechCode: 'fr-FR' },
];

const GENERAL_PROMPTS = [
  'What is diabetes?',
  'What causes high blood pressure?',
  'What foods are good for heart health?',
  'What are common first aid steps for a burn?',
  'How can I improve my sleep and stress levels?',
];

const PERSONAL_PROMPTS = [
  'What is my blood group?',
  'What medications am I currently taking?',
  'What allergies are recorded in my profile?',
  'Explain my latest blood report',
  'Compare my previous and latest blood reports',
  'Summarize my health records',
  'What health parameters should I discuss with my doctor?',
];

function createConversationId() {
  return `conv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function buildConversationTitle(text, fallback = 'New Consultation') {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return fallback;
  return clean.length > 42 ? `${clean.slice(0, 42)}...` : clean;
}

const PatientAIDisease = () => {
  const {
    showToast,
    patientProfile,
    records,
    medicines,
    vaccines,
    recommendedVaccines,
    appointments,
    familyMembers,
  } = useMediLink();

  const [activeTab, setActiveTab] = useState('chat');
  const [selectedLang, setSelectedLang] = useState('en');
  const [chatMode, setChatMode] = useState('general'); // 'general' | 'personal'
  const [authUser, setAuthUser] = useState(() => auth?.currentUser || null);

  // Consent State
  const [consentGranted, setConsentGranted] = useState(false);
  const [consentPromptVisible, setConsentPromptVisible] = useState(false);
  const [consentLoaded, setConsentLoaded] = useState(false);

  // Conversation History & Active Thread State
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(createConversationId);
  const [conversationTitle, setConversationTitle] = useState('New Consultation');
  const [showHistory, setShowHistory] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 1180
  );
  const [messages, setMessages] = useState([]);

  // Input / Loading / Voice / Attachment State
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [sessionDocuments, setSessionDocuments] = useState([]);
  const [expandedDocId, setExpandedDocId] = useState(null);
  const [isExtractingDoc, setIsExtractingDoc] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ checked: false, reachable: true, aiConfigured: true });
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  // Prediction Tab State (preserved)
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  const requestIdRef = useRef(0);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const attachMenuRef = useRef(null);
  const lastFailedRef = useRef(new Map()); // errorMsgId -> { query, attachments, mode, historySnapshot }

  const activeLanguage = LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];
  const isFirebaseAuthenticated = Boolean(authUser);

  // Track Firebase Auth user transitions cleanly to isolate patient sessions
  useEffect(() => {
    if (!auth) return undefined;
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user || null);
    });
    return () => unsub();
  }, []);

  // Check secure AI backend health on mount
  useEffect(() => {
    let active = true;
    fetchAIHealthStatus().then((status) => {
      if (!active) return;
      setBackendStatus({ checked: true, ...status });
    });
    return () => {
      active = false;
    };
  }, []);

  // Load consent and conversations scoped to the current authenticated user (or demo session)
  useEffect(() => {
    let active = true;
    (async () => {
      const [consentRes, convRes] = await Promise.all([
        loadAIConsent(),
        loadConversations(),
      ]);
      if (!active) return;
      setConsentGranted(Boolean(consentRes?.granted));
      setConsentLoaded(true);
      setConversations(convRes?.conversations || []);
      // Reset active chat when user identity changes so records never bleed across patients
      setMessages([]);
      setActiveConversationId(createConversationId());
      setConversationTitle('New Consultation');
      setAttachments([]);
      setSessionDocuments([]);
      setExpandedDocId(null);
      lastFailedRef.current.clear();
    })();
    return () => {
      active = false;
    };
  }, [authUser?.uid]);

  // Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Close attach menu when clicking outside
  useEffect(() => {
    if (!showAttachMenu) return undefined;
    const onDocClick = (e) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        setShowAttachMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [showAttachMenu]);

  // Stop speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const persistCurrentConversation = async (
    nextMessages,
    modeOverride,
    titleOverride,
    convIdOverride,
    docsOverride = null
  ) => {
    const convId = convIdOverride || activeConversationId;
    const title = titleOverride || conversationTitle;
    const mode = modeOverride || chatMode;
    const docsToSave = docsOverride !== null ? docsOverride : sessionDocuments;

    if (!nextMessages || nextMessages.length === 0) return;

    const saved = await saveConversation({
      id: convId,
      title,
      mode,
      language: selectedLang,
      messages: nextMessages,
      documentContexts: docsToSave,
    });

    if (saved) {
      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== saved.id);
        return [saved, ...filtered].slice(0, 25);
      });
    }
  };

  // Mode Switching with explicit consent check
  const handleModeSwitch = (targetMode) => {
    if (targetMode === chatMode) {
      if (targetMode === 'personal' && !consentGranted) {
        setConsentPromptVisible(true);
      }
      return;
    }

    setChatMode(targetMode);
    if (targetMode === 'personal') {
      if (!consentGranted) {
        setConsentPromptVisible(true);
        showToast('Please review and allow access to use your personal health records.', 'info');
      } else {
        showToast('Switched to My Personal Health mode.', 'success');
      }
    } else {
      setConsentPromptVisible(false);
      showToast('Switched to General Health Questions mode.', 'info');
    }
  };

  const handleGrantConsent = async () => {
    await saveAIConsent(true);
    setConsentGranted(true);
    setConsentPromptVisible(false);
    setChatMode('personal');
    showToast('Consent saved. MediCare AI can now use your authorized health records.', 'success');
  };

  const handleDeclineConsent = async () => {
    setConsentPromptVisible(false);
    setChatMode('general');
    showToast('Personal health access declined. Continuing in General Health mode.', 'info');
  };

  const handleRevokeConsent = async () => {
    await saveAIConsent(false);
    setConsentGranted(false);
    setConsentPromptVisible(true);
    showToast('Consent revoked. Personal records will not be accessed.', 'warning');
  };

  // New / Load / Delete / Clear conversations
  const handleNewConversation = () => {
    requestIdRef.current += 1;
    setIsTyping(false);
    setLoadingStatus('');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setActiveConversationId(createConversationId());
    setConversationTitle('New Consultation');
    setMessages([]);
    setAttachments([]);
    setSessionDocuments([]);
    setExpandedDocId(null);
    setInputText('');
    lastFailedRef.current.clear();
    showToast('Started a new conversation.', 'info');
  };

  const handleSelectConversation = (conv) => {
    if (!conv) return;
    requestIdRef.current += 1;
    setIsTyping(false);
    setLoadingStatus('');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setActiveConversationId(conv.id);
    setConversationTitle(conv.title || 'Consultation');
    setMessages(Array.isArray(conv.messages) ? conv.messages : []);
    setSessionDocuments(Array.isArray(conv.documentContexts) ? conv.documentContexts : []);
    setExpandedDocId(null);
    if (conv.mode === 'personal' || conv.mode === 'general') {
      setChatMode(conv.mode);
      if (conv.mode === 'personal' && !consentGranted) {
        setConsentPromptVisible(true);
      }
    }
    setAttachments([]);
    lastFailedRef.current.clear();
  };

  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation();
    await deleteConversation(convId);
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    if (convId === activeConversationId) {
      setActiveConversationId(createConversationId());
      setConversationTitle('New Consultation');
      setMessages([]);
      setSessionDocuments([]);
      setExpandedDocId(null);
    }
    showToast('Conversation deleted.', 'info');
  };

  const handleClearChat = async () => {
    if (messages.length === 0 && sessionDocuments.length === 0) return;
    requestIdRef.current += 1;
    setIsTyping(false);
    setLoadingStatus('');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setMessages([]);
    setAttachments([]);
    setSessionDocuments([]);
    setExpandedDocId(null);
    lastFailedRef.current.clear();
    await deleteConversation(activeConversationId);
    setConversations((prev) => prev.filter((c) => c.id !== activeConversationId));
    setConversationTitle('New Consultation');
    showToast('Chat cleared.', 'info');
  };

  // Text-to-Speech Voiceover (strips Markdown for natural playback)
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

    const cleanSpeech = stripMarkdownForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.lang = activeLanguage.speechCode;
    utterance.rate = 0.94;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    window.speechSynthesis.speak(utterance);
  };

  // Speech Recognition Mic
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
      recognition.lang = activeLanguage.speechCode;
      recognition.interimResults = false;
      recognition.onstart = () => {
        setIsListening(true);
        showToast(`Listening in ${activeLanguage.name}... Speak now!`, 'info');
      };
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognition.onerror = () => {
        setIsListening(false);
        showToast('Voice input error. Please try again or type.', 'warning');
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
      showToast('Could not start microphone.', 'warning');
    }
  };

  // Attachments: upload local report (PDF, JPG, JPEG, PNG, WebP, TXT, CSV, JSON)
  const handleLocalFileSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    setShowAttachMenu(false);
    if (files.length === 0) return;

    for (const file of files) {
      const validation = validateReportFile(file);
      if (!validation.valid) {
        showToast(validation.reason, 'warning');
        continue;
      }
      try {
        const att = await fileToReportAttachment(file);
        setAttachments((prev) => [...prev.slice(0, 2), att]);
        showToast(`Attached "${att.name}". Extracting medical details...`, 'info');

        // Extract structured info via secure backend so follow-up questions remain grounded in the document
        setIsExtractingDoc(true);
        const extracted = await extractMedicalDocument(att, activeLanguage.name);
        setIsExtractingDoc(false);

        if (extracted.ok) {
          const docEntry = {
            id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: extracted.name,
            mimeType: extracted.mimeType,
            summary: extracted.extraction?.summary || '',
            extractedContent: extracted.extractedContent,
            extraction: extracted.extraction,
          };
          setSessionDocuments((prev) => [...prev.filter((d) => d.name !== docEntry.name).slice(-3), docEntry]);
          setExpandedDocId(docEntry.id);
          showToast(`"${att.name}" analyzed! You can ask questions about this document.`, 'success');
        } else {
          showToast(
            extracted.error || `Attached "${att.name}". You can still send it directly to Medicare AI.`,
            'warning'
          );
        }
      } catch (err) {
        setIsExtractingDoc(false);
        showToast(err?.message || 'Unable to read attached file.', 'danger');
      }
    }
  };

  // Attach an existing uploaded record from the patient's vault
  const handleAttachExistingRecord = async (record) => {
    setShowAttachMenu(false);
    if (!consentGranted) {
      setChatMode('personal');
      setConsentPromptVisible(true);
      showToast('Please grant consent first to attach personal medical records.', 'info');
      return;
    }

    try {
      const fileAtt = await fetchAuthorizedReportAttachment(record);
      if (fileAtt) {
        setAttachments((prev) => [...prev.slice(0, 2), fileAtt]);
        showToast(`Attached "${record.title}" file for AI reading.`, 'success');
      } else {
        // Record metadata only (no binary uploaded yet)
        const summaryAtt = {
          name: `${record.title} (${record.date || 'Record'})`,
          mimeType: 'text/plain',
          kind: 'text',
          textContent: [
            `Report Title: ${record.title}`,
            `Type: ${record.type || 'Medical Report'}`,
            `Date: ${record.date || 'Not recorded'}`,
            `Status: ${record.status || 'Unknown'}`,
            `Summary: ${record.aiSummary || 'No extracted summary available.'}`,
            record.extractedText ? `Extracted Text: ${record.extractedText}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        };
        setAttachments((prev) => [...prev.slice(0, 2), summaryAtt]);
        showToast(`Attached "${record.title}" summary to chat context.`, 'success');
      }
      if (chatMode !== 'personal') {
        setChatMode('personal');
      }
    } catch (err) {
      showToast(err?.message || 'Could not attach report securely.', 'danger');
    }
  };

  const handleRemoveAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Core send + retry execution
  const executeSend = async ({
    queryText,
    attachedList,
    modeToUse,
    historySnapshot,
    displayMessagesSnapshot = null,
    appendUserMessage = true,
  }) => {
    const trimmed = String(queryText || '').trim();
    if (!trimmed && (!attachedList || attachedList.length === 0)) return;
    if (isTyping) return;

    if (modeToUse === 'personal' && !consentGranted) {
      setConsentPromptVisible(true);
      showToast('Please grant permission before using My Personal Health mode.', 'warning');
      return;
    }

    const currentRequestId = ++requestIdRef.current;
    const convId = activeConversationId;
    const nextTitle =
      messages.length === 0
        ? buildConversationTitle(trimmed || attachedList?.[0]?.name || 'Report Analysis')
        : conversationTitle;

    if (messages.length === 0) {
      setConversationTitle(nextTitle);
    }

    const attachmentsMeta = (attachedList || []).map((a) => ({ name: a.name, mimeType: a.mimeType }));

    let workingMessages = displayMessagesSnapshot || historySnapshot;
    if (appendUserMessage) {
      const userMsg = {
        id: `u_${Date.now()}`,
        sender: 'user',
        text: trimmed || `Please analyze the attached report(s): ${attachmentsMeta.map((a) => a.name).join(', ')}`,
        timestamp: new Date().toISOString(),
        mode: modeToUse,
        ...(attachmentsMeta.length > 0 ? { attachmentsMeta } : {}),
      };
      workingMessages = [...historySnapshot, userMsg];
      setMessages(workingMessages);
      setInputText('');
      setAttachments([]);
    }

    setIsTyping(true);

    try {
      let personalContextText = '';
      let usedCategories = [];
      let dataSource = null;
      let combinedAttachments = [...(attachedList || [])];

      if (modeToUse === 'personal') {
        setLoadingStatus('Retrieving authorized health records...');
        const localSessionData = isFirebaseAuthenticated
          ? null
          : {
              patientProfile,
              records,
              medicines,
              vaccines,
              recommendedVaccines,
              appointments,
              familyMembers,
            };

        const contextRes = await retrieveAuthorizedPatientContext({
          query: trimmed,
          history: historySnapshot,
          consentGranted,
          localSessionData,
          attachedFiles: attachedList || [],
        });

        if (currentRequestId !== requestIdRef.current) return;

        if (contextRes.consentRequired) {
          setConsentPromptVisible(true);
          setIsTyping(false);
          setLoadingStatus('');
          return;
        }

        personalContextText = contextRes.contextText || '';
        usedCategories = contextRes.categories || [];
        dataSource = contextRes.source || null;
        combinedAttachments = contextRes.attachments || combinedAttachments;
      } else if (combinedAttachments.length > 0) {
        setLoadingStatus('Reading attached medical document...');
      }

      setLoadingStatus(
        combinedAttachments.length > 0
          ? `Analyzing report and generating reply in ${activeLanguage.name}...`
          : `Generating response in ${activeLanguage.name}...`
      );

      const response = await generateAIResponse(trimmed, {
        mode: modeToUse,
        consentGranted,
        personalContextText,
        attachments: combinedAttachments,
        documentContexts: sessionDocuments,
        history: historySnapshot,
        languageName: activeLanguage.name,
      });

      if (currentRequestId !== requestIdRef.current) return;

      if (response.type === 'consent_required') {
        setConsentPromptVisible(true);
        return;
      }

      const aiMsgId = `a_${Date.now() + 1}`;
      const suggestPersonalSwitch =
        modeToUse === 'general' && response.type === 'standard' && isPersonalHealthQuery(trimmed);

      const aiReply = {
        id: aiMsgId,
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toISOString(),
        mode: modeToUse,
        ...(response.type === 'error' ? { isError: true } : {}),
        ...(response.type === 'emergency' ? { isEmergency: true } : {}),
        ...(usedCategories.length > 0 && response.type === 'standard' ? { usedCategories } : {}),
        ...(dataSource && response.type === 'standard' ? { dataSource } : {}),
        ...(suggestPersonalSwitch ? { suggestPersonalSwitch: true } : {}),
      };

      if (response.type === 'error') {
        lastFailedRef.current.set(aiMsgId, {
          query: trimmed,
          attachments: attachedList || [],
          mode: modeToUse,
          historySnapshot,
        });
        showToast(response.text, 'danger');
      } else if (response.type === 'emergency') {
        showToast('Potential medical emergency detected. Please seek immediate medical care.', 'warning');
      }

      const updatedMessages = [...workingMessages, aiReply];
      setMessages(updatedMessages);
      await persistCurrentConversation(updatedMessages, modeToUse, nextTitle, convId, sessionDocuments);
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      const errId = `e_${Date.now() + 1}`;
      const isPermDenied = err?.code === 'permission-denied' || err?.code === 'auth/unauthenticated';
      const fallbackText = isPermDenied
        ? 'Access denied: you are only authorized to access your own patient health records.'
        : 'I encountered an issue generating a response. Please try again in a moment.';

      lastFailedRef.current.set(errId, {
        query: trimmed,
        attachments: attachedList || [],
        mode: modeToUse,
        historySnapshot,
      });

      const updatedMessages = [
        ...workingMessages,
        {
          id: errId,
          sender: 'ai',
          text: fallbackText,
          timestamp: new Date().toISOString(),
          mode: modeToUse,
          isError: true,
        },
      ];
      setMessages(updatedMessages);
      showToast(fallbackText, 'danger');
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setIsTyping(false);
        setLoadingStatus('');
      }
    }
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if ((!trimmed && attachments.length === 0) || isTyping) return;
    await executeSend({
      queryText: trimmed,
      attachedList: attachments,
      modeToUse: chatMode,
      historySnapshot: messages,
      appendUserMessage: true,
    });
  };

  const handleRetryMessage = async (errorMsgId) => {
    const failed = lastFailedRef.current.get(errorMsgId);
    if (!failed || isTyping) return;
    lastFailedRef.current.delete(errorMsgId);
    const cleanedMessages = messages.filter((m) => m.id !== errorMsgId);
    setMessages(cleanedMessages);
    await executeSend({
      queryText: failed.query,
      attachedList: failed.attachments,
      modeToUse: failed.mode,
      historySnapshot: failed.historySnapshot || [],
      displayMessagesSnapshot: cleanedMessages,
      appendUserMessage: false,
    });
  };

  const handleQuickPrompt = async (promptText) => {
    if (isTyping) return;
    if (chatMode === 'personal' && !consentGranted) {
      setConsentPromptVisible(true);
      return;
    }
    await executeSend({
      queryText: promptText,
      attachedList: [],
      modeToUse: chatMode,
      historySnapshot: messages,
      appendUserMessage: true,
    });
  };

  // Preserved Disease Prediction tab handler
  const handleAnalyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setResults({
        diseases: [
          { name: 'Migraine / Vascular Headache', confidence: 92, risk: 'Low', specialist: 'Neurologist (Dr. Christian Barnard)' },
          { name: 'Tension-Type Headache', confidence: 76, risk: 'Low', specialist: 'General Physician' },
        ],
        advice: 'Maintain adequate hydration (2.5L/day) and structured sleep intervals. Limit prolonged blue-light screen exposure. MRI scan shows clean results with no mass effect.',
        tests: ['Vitamin D3 & B12 Panel', 'Comprehensive Electrolyte Panel'],
      });
      setAnalyzing(false);
    }, 1800);
  };

  const activePrompts = chatMode === 'personal' ? PERSONAL_PROMPTS : GENERAL_PROMPTS;

  return (
    <div className="ai-page animate-fade-in">
      {/* Header */}
      <div className="ai-header">
        <div>
          <h2 className="ai-header-title">
            <Sparkles className="text-primary" size={24} /> AI Clinical Health Assistant
          </h2>
          <p className="ai-header-subtitle">
            Powered by Gemini 2.5 Flash • General Medical Q&amp;A &amp; Consent-Gated Personal Health Records
          </p>
        </div>

        {/* Multilingual Language Selector */}
        <div className="ai-lang-selector">
          <Globe size={18} className="text-primary" />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Language / भाषा / భాష:</span>
          <select
            className="ai-lang-select"
            value={selectedLang}
            onChange={(e) => {
              const langCode = e.target.value;
              setSelectedLang(langCode);
              const langName = LANGUAGES.find((l) => l.code === langCode)?.name;
              showToast(`AI replies & voiceover switched to ${langName}`, 'success');
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Container */}
      <div className="ai-main-card">
        {/* Nav Tabs (preserved) */}
        <div className="ai-tabs">
          <button
            className={`ai-tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={18} /> Multilingual Interactive AI Chatbot
          </button>
          <button
            className={`ai-tab-btn ${activeTab === 'prediction' ? 'active' : ''}`}
            onClick={() => setActiveTab('prediction')}
          >
            <Brain size={18} /> Symptom &amp; Disease Prediction Engine
          </button>
        </div>

        {/* Tab 1: Dual-Mode AI Chatbot */}
        {activeTab === 'chat' && (
          <div className="ai-chat-layout">
            {/* Chat History Panel */}
            {showHistory && (
              <>
                <div
                  className="ai-history-backdrop"
                  aria-hidden="true"
                  onClick={() => setShowHistory(false)}
                />
                <aside className="ai-history-panel" aria-label="Chat history">
                  <div className="ai-history-header">
                    <h3 className="ai-history-title">
                      <History size={14} /> History
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="ai-small-btn"
                        onClick={handleNewConversation}
                        title="Start new conversation"
                      >
                        <Plus size={13} /> New
                      </button>
                      <button
                        type="button"
                        className="ai-history-close-btn"
                        onClick={() => setShowHistory(false)}
                        title="Close history"
                        aria-label="Close history"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>

                <div className="ai-history-list">
                  {conversations.length === 0 ? (
                    <div className="ai-history-empty">
                      Your saved consultations will appear here.
                    </div>
                  ) : (
                    conversations.map((conv) => (
                      <div
                        key={conv.id}
                        role="button"
                        tabIndex={0}
                        className={`ai-history-item ${conv.id === activeConversationId ? 'active' : ''}`}
                        onClick={() => handleSelectConversation(conv)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') handleSelectConversation(conv);
                        }}
                      >
                        <div className="ai-history-item-main">
                          <div className="ai-history-item-title">{conv.title || 'Consultation'}</div>
                          <div className="ai-history-item-meta">
                            <span>{conv.mode === 'personal' ? 'Personal' : 'General'}</span>
                            <span>•</span>
                            <span>{(conv.messages || []).length} msgs</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="ai-history-del-btn"
                          title="Delete conversation"
                          onClick={(e) => handleDeleteConversation(e, conv.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </aside>
              </>
            )}

            {/* Main Chat Pane */}
            <div className="ai-chat-pane">
              {/* Mode Selector & Actions Toolbar */}
              <div className="ai-toolbar">
                <div className="ai-mode-switch" role="tablist" aria-label="Chatbot Mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chatMode === 'general'}
                    className={`ai-mode-btn ${chatMode === 'general' ? 'active-general' : ''}`}
                    onClick={() => handleModeSwitch('general')}
                  >
                    <Stethoscope size={15} /> General Health Questions
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chatMode === 'personal'}
                    className={`ai-mode-btn ${chatMode === 'personal' ? 'active-personal' : ''}`}
                    onClick={() => handleModeSwitch('personal')}
                  >
                    <ShieldCheck size={15} /> My Personal Health
                  </button>
                </div>

                <div className="ai-toolbar-actions">
                  <button
                    type="button"
                    className="ai-small-btn"
                    onClick={() => setShowHistory((prev) => !prev)}
                  >
                    <History size={13} /> {showHistory ? 'Hide History' : 'History'}
                  </button>
                  <button
                    type="button"
                    className="ai-small-btn"
                    onClick={handleNewConversation}
                  >
                    <Plus size={13} /> New Chat
                  </button>
                  <button
                    type="button"
                    className="ai-small-btn danger"
                    onClick={handleClearChat}
                    disabled={messages.length === 0 && sessionDocuments.length === 0}
                  >
                    <Trash2 size={13} /> Clear Chat
                  </button>
                </div>
              </div>

              {/* Active Mode Status Indicator */}
              <div className={`ai-status-strip ${chatMode}`}>
                <div className="ai-status-strip-left">
                  {chatMode === 'general' ? (
                    <>
                      <Stethoscope size={14} />
                      <span>
                        <strong>General Health Mode Active</strong> — Answers general medical &amp; wellness questions without accessing your personal records.
                      </span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={14} />
                      <span>
                        <strong>My Personal Health Mode Active</strong>{' '}
                        {consentGranted
                          ? `— Consent granted • Source: ${isFirebaseAuthenticated ? 'Authenticated Firebase EHR' : 'Active patient session records (demo)'}`
                          : '— Permission required to read your records.'}
                      </span>
                    </>
                  )}
                </div>
                {chatMode === 'personal' && consentGranted && (
                  <button type="button" className="ai-revoke-link" onClick={handleRevokeConsent}>
                    Revoke Consent
                  </button>
                )}
              </div>

              {/* Backend Availability Warning (only when unreachable or missing GEMINI_API_KEY) */}
              {backendStatus.checked && (!backendStatus.reachable || !backendStatus.aiConfigured) && (
                <div
                  role="alert"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 12px',
                    borderRadius: 10,
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    color: '#92400e',
                    fontSize: 12.5,
                    fontWeight: 500,
                  }}
                >
                  <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                  <span>
                    {!backendStatus.reachable
                      ? 'Medicare AI backend server is not reachable. Start it with `npm run server` to enable AI responses and document extraction.'
                      : 'Medicare AI backend is running, but GEMINI_API_KEY is not configured in `.env` yet. Add `GEMINI_API_KEY=<your-key>` (server-side only, without VITE_ prefix) and restart the backend server.'}
                  </span>
                </div>
              )}

              {/* Active Uploaded Medical Documents Bar (persists for follow-up questions) */}
              {(isExtractingDoc || sessionDocuments.length > 0) && (
                <div className="ai-active-docs-bar">
                  <div className="ai-active-docs-head">
                    <span className="ai-active-docs-label">
                      <FileText size={13} />{' '}
                      {isExtractingDoc
                        ? 'Extracting medical information from uploaded document...'
                        : `Active Document Context (${sessionDocuments.length}) — used for follow-up questions`}
                    </span>
                    <div className="ai-active-docs-chips">
                      {sessionDocuments.map((docItem) => (
                        <span
                          key={docItem.id}
                          className={`ai-doc-chip ${expandedDocId === docItem.id ? 'expanded' : ''}`}
                        >
                          <button
                            type="button"
                            className="ai-doc-chip-btn"
                            onClick={() =>
                              setExpandedDocId((prev) => (prev === docItem.id ? null : docItem.id))
                            }
                            title="View extracted findings"
                          >
                            {docItem.name}
                          </button>
                          <button
                            type="button"
                            className="ai-att-remove"
                            aria-label={`Remove ${docItem.name} from context`}
                            onClick={() => {
                              setSessionDocuments((prev) => prev.filter((d) => d.id !== docItem.id));
                              if (expandedDocId === docItem.id) setExpandedDocId(null);
                            }}
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {expandedDocId && (() => {
                    const docItem = sessionDocuments.find((d) => d.id === expandedDocId);
                    if (!docItem?.extraction) return null;
                    const ext = docItem.extraction;
                    const hasAbnormal =
                      Array.isArray(ext.labResults) &&
                      ext.labResults.some((r) => ['high', 'low', 'abnormal'].includes(String(r.status || '').toLowerCase()));
                    return (
                      <div className="ai-doc-preview">
                        <div className="ai-doc-preview-meta">
                          <strong>{ext.documentType || 'Medical Document'}</strong>
                          {ext.documentDate && <span> • Date: {ext.documentDate}</span>}
                          {hasAbnormal && <span className="ai-abnormal-badge">Abnormal value(s) flagged</span>}
                        </div>
                        {ext.summary && <p className="ai-doc-preview-summary">{ext.summary}</p>}
                        {Array.isArray(ext.labResults) && ext.labResults.length > 0 && (
                          <div className="ai-doc-table-wrap">
                            <table className="ai-doc-table">
                              <thead>
                                <tr>
                                  <th>Test</th>
                                  <th>Value</th>
                                  <th>Reference Range</th>
                                  <th>Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {ext.labResults.map((row, i) => {
                                  const statusLower = String(row.status || '').toLowerCase();
                                  const isAbn = ['high', 'low', 'abnormal'].includes(statusLower);
                                  return (
                                    <tr key={i} className={isAbn ? 'abnormal-row' : ''}>
                                      <td>{row.testName}</td>
                                      <td><strong>{row.value}</strong> {row.unit || ''}</td>
                                      <td>{row.referenceRange || 'Not provided'}</td>
                                      <td>
                                        <span className={`ai-status-pill ${isAbn ? 'abnormal' : 'normal'}`}>
                                          {row.status || 'Unknown'}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                        {Array.isArray(ext.missingOrUnclear) && ext.missingOrUnclear.length > 0 && (
                          <p className="ai-doc-missing">
                            <strong>Missing / Unclear:</strong> {ext.missingOrUnclear.join('; ')}
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Consent Request Card (shown when Personal mode selected without consent) */}
              {chatMode === 'personal' && consentLoaded && (!consentGranted || consentPromptVisible) && (
                <div className="ai-consent-card">
                  <div className="ai-consent-head">
                    <div className="ai-consent-icon">
                      <Lock size={20} />
                    </div>
                    <div>
                      <h3 className="ai-consent-title">Permission Required: Access Personal Health Records</h3>
                      <p className="ai-consent-desc">
                        To give personalized answers, MediCare AI requests your permission to read only the relevant records belonging to your account:
                      </p>
                    </div>
                  </div>

                  <ul className="ai-consent-list">
                    <li>Age, gender, blood group, height &amp; weight</li>
                    <li>Existing conditions &amp; recorded allergies</li>
                    <li>Prescriptions &amp; current medications</li>
                    <li>Uploaded lab reports &amp; imaging summaries</li>
                    <li>Vaccination history &amp; appointments</li>
                    <li>Family medical history (when relevant)</li>
                  </ul>

                  <div className="ai-consent-privacy">
                    <CheckCircle2 size={15} />
                    <span>
                      Privacy protection: Your name, email, phone number, address, and Health ID are stripped before context is sent to Gemini 2.5 Flash. Only records relevant to each question are retrieved.
                    </span>
                  </div>

                  <div className="ai-consent-actions">
                    <button type="button" className="ai-consent-btn-allow" onClick={handleGrantConsent}>
                      <ShieldCheck size={15} /> Allow Personal Health Access
                    </button>
                    <button type="button" className="ai-consent-btn-stay" onClick={handleDeclineConsent}>
                      Stay in General Health Mode
                    </button>
                  </div>
                </div>
              )}

              {/* Scrollable Messages Area */}
              <div className="ai-messages-area">
                {messages.length === 0 ? (
                  <div className="ai-welcome-box">
                    <div className={`ai-welcome-icon ${chatMode}`}>
                      {chatMode === 'personal' ? <ShieldCheck size={28} /> : <Brain size={28} />}
                    </div>
                    <h3 className="ai-welcome-title">
                      {chatMode === 'personal'
                        ? 'Ask About Your Personal Health Records'
                        : 'Ask Any General Health Question'}
                    </h3>
                    <p className="ai-welcome-text">
                      {chatMode === 'personal'
                        ? 'Ask about your blood group, medications, allergies, medical timeline, or attach a PDF/image blood report for simple explanations and comparisons.'
                        : 'Explore symptoms, diabetes, blood pressure, heart health, nutrition, exercise, common medications, first aid, preventive care, and mental wellness.'}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.sender === 'user';
                    return (
                      <div key={msg.id} className={`ai-msg-row ${isUser ? 'user' : 'ai'}`}>
                        {isUser ? (
                          <img
                            src={patientProfile?.photo || '/patient-avatar.png'}
                            alt="Patient"
                            className="ai-msg-avatar-img"
                          />
                        ) : (
                          <div
                            className={`ai-msg-avatar-bot ${
                              msg.isEmergency ? 'emergency' : msg.mode === 'personal' ? 'personal' : ''
                            }`}
                          >
                            {msg.isEmergency ? <AlertTriangle size={18} /> : <Brain size={18} />}
                          </div>
                        )}

                        <div className="ai-msg-body">
                          {isUser && Array.isArray(msg.attachmentsMeta) && msg.attachmentsMeta.length > 0 && (
                            <div className="ai-user-att-chips">
                              {msg.attachmentsMeta.map((att, i) => (
                                <span key={i} className="ai-user-att-chip">
                                  <FileText size={12} /> {att.name}
                                </span>
                              ))}
                            </div>
                          )}

                          <div
                            className={`ai-msg-bubble ${
                              isUser
                                ? 'user'
                                : msg.isEmergency
                                ? 'emergency'
                                : msg.isError
                                ? 'error'
                                : 'ai'
                            }`}
                          >
                            {isUser ? (
                              msg.text
                            ) : (
                              <div className="ai-markdown">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                              </div>
                            )}
                          </div>

                          {!isUser && (
                            <div className="ai-msg-meta-row">
                              {!msg.isError && (
                                <button
                                  type="button"
                                  className={`ai-voice-btn ${speakingMsgId === msg.id ? 'speaking' : ''}`}
                                  onClick={() => handleVoiceover(msg.id, msg.text)}
                                >
                                  {speakingMsgId === msg.id ? (
                                    <>
                                      <Square size={11} /> Stop Voiceover
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 size={13} /> Listen ({activeLanguage.name.split(' ')[0]})
                                    </>
                                  )}
                                </button>
                              )}

                              {msg.isError && lastFailedRef.current.has(msg.id) && (
                                <button
                                  type="button"
                                  className="ai-retry-btn"
                                  onClick={() => handleRetryMessage(msg.id)}
                                  disabled={isTyping}
                                >
                                  <RotateCcw size={12} /> Retry
                                </button>
                              )}

                              {Array.isArray(msg.usedCategories) && msg.usedCategories.length > 0 && (
                                <span className="ai-source-pill">
                                  <ShieldCheck size={11} /> Used: {msg.usedCategories.join(', ')}
                                  {msg.dataSource === 'firebase' ? ' (Firebase)' : ' (Session)'}
                                </span>
                              )}

                              {msg.suggestPersonalSwitch && (
                                <button
                                  type="button"
                                  className="ai-small-btn"
                                  onClick={() => handleModeSwitch('personal')}
                                >
                                  <ShieldCheck size={12} /> Switch to My Personal Health
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}

                {isTyping && (
                  <div className="ai-msg-row ai">
                    <div className={`ai-msg-avatar-bot ${chatMode === 'personal' ? 'personal' : ''}`}>
                      <Brain size={18} />
                    </div>
                    <div className="ai-typing-box">
                      <div className="ai-typing-dots">
                        <span />
                        <span />
                        <span />
                      </div>
                      <span>{loadingStatus || `Generating response in ${activeLanguage.name}...`}</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompts */}
              <div className="ai-quick-prompts" aria-label="Suggested questions">
                {activePrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className={`ai-prompt-chip ${chatMode === 'personal' ? 'personal' : ''}`}
                    onClick={() => handleQuickPrompt(prompt)}
                    disabled={isTyping}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Staged Attachment Chips */}
              {attachments.length > 0 && (
                <div className="ai-attachments-bar">
                  {attachments.map((att, idx) => (
                    <span key={`${att.name}-${idx}`} className="ai-att-chip">
                      <FileText size={13} /> {att.name}
                      <button
                        type="button"
                        className="ai-att-remove"
                        onClick={() => handleRemoveAttachment(idx)}
                        aria-label={`Remove ${att.name}`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Input Bar */}
              <form onSubmit={handleSendMessage}>
                <div className="ai-input-box">
                  <div className="ai-attach-wrapper" ref={attachMenuRef}>
                    <button
                      type="button"
                      className="ai-icon-btn ghost"
                      title="Attach medical report (PDF, JPG, PNG, WebP, TXT)"
                      onClick={() => setShowAttachMenu((prev) => !prev)}
                    >
                      <Paperclip size={19} />
                    </button>

                    {showAttachMenu && (
                      <div className="ai-attach-menu">
                        <div className="ai-attach-menu-label">Upload New Report</div>
                        <button
                          type="button"
                          className="ai-attach-menu-item"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <FileUp size={15} className="text-primary" /> Choose PDF / Image / TXT file
                        </button>

                        {records.length > 0 && (
                          <>
                            <div className="ai-attach-menu-label">From Your Health Records</div>
                            {records.slice(0, 5).map((rec) => (
                              <button
                                key={rec.id}
                                type="button"
                                className="ai-attach-menu-item"
                                onClick={() => handleAttachExistingRecord(rec)}
                              >
                                <FileText size={15} style={{ color: '#0f766e' }} />
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {rec.title} ({rec.date})
                                </span>
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv,.json"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleLocalFileSelected}
                    />
                  </div>

                  <input
                    type="text"
                    className="ai-text-input"
                    placeholder={
                      chatMode === 'personal'
                        ? consentGranted
                          ? `Ask about your records or attach a report in ${activeLanguage.name}...`
                          : 'Grant consent above to ask about your personal health records...'
                        : `Ask a general health question in ${activeLanguage.name}...`
                    }
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />

                  <button
                    type="button"
                    className={`ai-icon-btn mic ${isListening ? 'listening' : ''}`}
                    title="Click to speak (Multilingual Mic)"
                    onClick={handleMicClick}
                  >
                    <Mic size={18} />
                  </button>

                  <button
                    type="submit"
                    className="ai-icon-btn send"
                    disabled={(!inputText.trim() && attachments.length === 0) || isTyping}
                    title="Send message"
                  >
                    <Send size={17} />
                  </button>
                </div>
              </form>

              <p className="ai-disclaimer-foot">
                MediCare AI is not a licensed doctor and does not diagnose conditions or prescribe treatments. For emergencies, call local emergency services immediately.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Disease Prediction (preserved) */}
        {activeTab === 'prediction' && (
          <div className="ai-prediction-wrap">
            {!results ? (
              <div className="ai-prediction-hero">
                <div className="ai-prediction-icon">
                  <Brain size={52} />
                </div>
                <h2 style={{ margin: '0 0 8px 0', fontSize: 24, fontWeight: 700 }}>
                  AI Clinical Symptom &amp; Report Analyzer
                </h2>
                <p style={{ margin: 0, color: '#64748b', fontSize: 15 }}>
                  Analyze your latest MRI scan, CBC lab tests, and symptoms using predictive clinical machine learning.
                </p>

                <div className="ai-prediction-disclaimer">
                  <AlertTriangle size={22} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
                  <p style={{ margin: 0, color: '#78350f', fontSize: 13.5 }}>
                    <strong>Medical Disclaimer:</strong> AI predictions are preliminary clinical indicators based on uploaded data and DO NOT replace a confirmed diagnosis by your physician Dr. Christian Barnard.
                  </p>
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', maxWidth: 360, padding: '14px 24px', fontSize: 15 }}
                  onClick={handleAnalyze}
                  disabled={analyzing}
                >
                  {analyzing ? <Activity size={18} /> : <FileUp size={18} />}
                  {analyzing ? 'Processing Brain MRI Diagnostics...' : 'Analyze Brain MRI Report Data'}
                </button>
              </div>
            ) : (
              <div className="grid-2 gap-24">
                <div className="premium-card">
                  <h3 className="flex-row gap-8 text-primary mb-16">
                    <Activity /> Diagnostic Match Probability
                  </h3>
                  {results.diseases.map((d, i) => (
                    <div
                      key={i}
                      style={{
                        marginBottom: 14,
                        padding: 16,
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
                      }}
                    >
                      <div className="flex-between mb-8">
                        <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{d.name}</h4>
                        <span className="font-bold text-primary">{d.confidence}% Match</span>
                      </div>
                      <div className="flex-row gap-8">
                        <span className="badge badge-neutral">Risk: {d.risk}</span>
                        <span className="badge badge-primary">{d.specialist}</span>
                      </div>
                    </div>
                  ))}
                  <button
                    className="btn btn-secondary mt-8"
                    onClick={() => showToast('Navigating to appointment booking with Dr. Christian Barnard...', 'info')}
                  >
                    Book Consultation with Specialist
                  </button>
                </div>

                <div className="flex-col gap-24">
                  <div className="premium-card">
                    <h3 className="flex-row gap-8 mb-12" style={{ color: '#059669' }}>
                      <HeartPulse /> AI Preventive Protocol
                    </h3>
                    <p style={{ margin: 0, color: '#334155', fontSize: 14 }}>{results.advice}</p>
                  </div>
                  <div className="premium-card">
                    <h3 className="flex-row gap-8 mb-12" style={{ color: '#4f46e5' }}>
                      <FileText /> Suggested Diagnostic Panels
                    </h3>
                    <ul style={{ margin: 0, paddingLeft: 20, color: '#334155', fontSize: 14, lineHeight: 1.7 }}>
                      {results.tests.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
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
