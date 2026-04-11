import React, { createContext, useState, useContext } from "react";

// Create the Context
const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  // We initialize with 'en' (English) as default
  const [language, setLanguage] = useState("en");

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Custom hook for easy access
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};