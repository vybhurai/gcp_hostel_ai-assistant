import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Send, Globe, Loader2 } from 'lucide-react';
import { MockBackend } from '../services/mockBackend';
import { GeminiService } from '../services/geminiService';

export const AdminBroadcast: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [targetLang, setTargetLang] = useState('en'); // en, kn, ml
  const [recognition, setRecognition] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const speechConfig = new (window as any).webkitSpeechRecognition();
      speechConfig.continuous = true;
      speechConfig.interimResults = true;
      
      // Attempt to auto-detect source language or default to target
      speechConfig.lang = targetLang === 'kn' ? 'kn-IN' : targetLang === 'ml' ? 'ml-IN' : 'en-US';

      speechConfig.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
             setTranscript(prev => prev + ' ' + finalTranscript);
        }
      };
      
      setRecognition(speechConfig);
    }
  }, [targetLang]);

  const toggleRecording = () => {
    if (isRecording) {
      recognition?.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      recognition?.start();
      setIsRecording(true);
    }
  };

  const handleSend = async () => {
    if (!transcript) return;
    setIsProcessing(true);
    
    let finalMessage = transcript;

    // If target is local language but text is English (or mixed), use Gemini to ensure high quality
    // OR if user typed in English but wants to send in Kannada
    if (targetLang !== 'en') {
        finalMessage = await GeminiService.translateText(transcript, targetLang === 'kn' ? 'Kannada' : 'Malayalam');
    }

    await MockBackend.sendBroadcast(finalMessage, targetLang, 'Admin');
    setTranscript('');
    setIsProcessing(false);
    alert(`Broadcast sent in ${targetLang === 'kn' ? 'Kannada' : targetLang === 'ml' ? 'Malayalam' : 'English'}!`);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Globe className="w-5 h-5 text-gcp-blue" />
        Voice Broadcast System
      </h3>

      <div className="flex gap-2 mb-4">
        <button 
            onClick={() => setTargetLang('en')}
            className={`px-3 py-1 text-sm rounded-full border ${targetLang === 'en' ? 'bg-gcp-blue text-white border-transparent' : 'text-gray-600 border-gray-300'}`}
        >
            English
        </button>
        <button 
            onClick={() => setTargetLang('kn')}
            className={`px-3 py-1 text-sm rounded-full border ${targetLang === 'kn' ? 'bg-gcp-blue text-white border-transparent' : 'text-gray-600 border-gray-300'}`}
        >
            Kannada
        </button>
        <button 
            onClick={() => setTargetLang('ml')}
            className={`px-3 py-1 text-sm rounded-full border ${targetLang === 'ml' ? 'bg-gcp-blue text-white border-transparent' : 'text-gray-600 border-gray-300'}`}
        >
            Malayalam
        </button>
      </div>

      <div className="relative mb-4">
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="w-full p-4 border border-gray-300 rounded-lg h-32 resize-none focus:ring-2 focus:ring-gcp-blue focus:border-transparent"
          placeholder={isRecording ? "Listening..." : "Type message or use microphone..."}
        />
        <button
          onClick={toggleRecording}
          className={`absolute bottom-3 right-3 p-2 rounded-full shadow-md transition-colors ${isRecording ? 'bg-gcp-red text-white animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
      </div>

      <button
        onClick={handleSend}
        disabled={!transcript || isProcessing}
        className="w-full bg-gcp-blue text-white py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        Broadcast to All Students
      </button>
      <p className="text-xs text-gray-400 mt-2 text-center">
        Using Cloud Speech-to-Text & Translation (Simulated via WebAPI + Gemini)
      </p>
    </div>
  );
};
