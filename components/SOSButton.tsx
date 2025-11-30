import React, { useState } from 'react';
import { AlertTriangle, Loader2, HeartPulse, Flame } from 'lucide-react';
import { MockBackend } from '../services/mockBackend';
import { User } from '../types';

interface SOSButtonProps {
  user: User;
  onAlertSent: () => void;
}

export const SOSButton: React.FC<SOSButtonProps> = ({ user, onAlertSent }) => {
  const [activeAlert, setActiveAlert] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [alertType, setAlertType] = useState<'Health' | 'Fire' | null>(null);

  const startAlert = (type: 'Health' | 'Fire') => {
    if (activeAlert) return;
    setAlertType(type);
    let count = 3;
    setCountdown(count);

    const interval = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (count === 0) {
        clearInterval(interval);
        triggerSOS(type);
      }
    }, 1000);
  };

  const triggerSOS = async (type: 'Health' | 'Fire') => {
    try {
      await MockBackend.triggerSOS(user, type === 'Health' ? "Medical Emergency" : "Fire/Hazard Emergency");
      setActiveAlert(type);
      setCountdown(null);
      onAlertSent();
    } catch (e) {
      setCountdown(null);
      setAlertType(null);
      alert("Failed to send SOS. Please call emergency services directly.");
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {activeAlert ? (
        <div className="w-full bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-red-700 font-bold animate-pulse text-lg mb-1">
                {activeAlert === 'Health' ? 'MEDICAL' : 'FIRE'} ALERT SENT!
            </p>
            <p className="text-sm text-red-600">Admin and Wardens have been notified.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 w-full">
            {/* Health Button */}
            <button
                onClick={() => startAlert('Health')}
                disabled={countdown !== null}
                className={`
                    relative h-24 rounded-xl flex flex-col items-center justify-center shadow-lg transition-all
                    ${alertType === 'Health' && countdown !== null ? 'bg-red-600 scale-95' : 'bg-white border-2 border-red-100 hover:border-red-300 hover:bg-red-50'}
                `}
            >
                {alertType === 'Health' && countdown !== null ? (
                    <span className="text-3xl font-bold text-white">{countdown}</span>
                ) : (
                    <>
                        <HeartPulse className="w-8 h-8 text-red-500 mb-2" />
                        <span className="text-red-600 font-bold text-sm">Medical SOS</span>
                    </>
                )}
            </button>

            {/* Fire Button */}
            <button
                onClick={() => startAlert('Fire')}
                disabled={countdown !== null}
                className={`
                    relative h-24 rounded-xl flex flex-col items-center justify-center shadow-lg transition-all
                    ${alertType === 'Fire' && countdown !== null ? 'bg-orange-600 scale-95' : 'bg-white border-2 border-orange-100 hover:border-orange-300 hover:bg-orange-50'}
                `}
            >
                {alertType === 'Fire' && countdown !== null ? (
                    <span className="text-3xl font-bold text-white">{countdown}</span>
                ) : (
                    <>
                        <Flame className="w-8 h-8 text-orange-500 mb-2" />
                        <span className="text-orange-600 font-bold text-sm">Fire / Hazard</span>
                    </>
                )}
            </button>
        </div>
      )}
      
      {!activeAlert && (
          <p className="text-xs text-gray-400">Tap and hold not required (3s delay)</p>
      )}
    </div>
  );
};