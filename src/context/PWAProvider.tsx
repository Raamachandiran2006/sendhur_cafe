'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface PWAContextType {
  installPrompt: any;
  setInstallPrompt: (prompt: any) => void;
  handleInstallClick: () => void;
}

const PWAContext = createContext<PWAContextType | undefined>(undefined);

export const PWAProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  const handleInstallClick = async () => {
    if (!installPrompt) return;

    installPrompt.prompt();

    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    // We don't want to bother the user again, so we can clear the prompt
    setInstallPrompt(null);
  };

  return (
    <PWAContext.Provider value={{ installPrompt, setInstallPrompt, handleInstallClick }}>
      {children}
    </PWAContext.Provider>
  );
};

export const usePWA = () => {
  const context = useContext(PWAContext);
  if (context === undefined) {
    throw new Error('usePWA must be used within a PWAProvider');
  }
  return context;
};
