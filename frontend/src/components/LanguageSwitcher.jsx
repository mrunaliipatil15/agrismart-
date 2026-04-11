// src/components/LanguageSwitcher.jsx
// ─── Uses i18next — works on every page automatically ────────────────────────
import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  return (
    <select
      value={i18n.language?.split('-')[0] || 'en'}
      onChange={e => i18n.changeLanguage(e.target.value)}
      style={{
        backgroundColor: "rgba(255,255,255,0.1)",
        color: "#fff",
        border: "1px solid rgba(255,255,255,0.3)",
        borderRadius: "8px",
        padding: "6px 10px",
        fontSize: "14px",
        cursor: "pointer",
        outline: "none",
        fontFamily: "inherit",
      }}
    >
      <option value="en"  style={{ background: "#1a4d2e", color: "#fff" }}>🇬🇧 English</option>
      <option value="hi"  style={{ background: "#1a4d2e", color: "#fff" }}>🇮🇳 हिन्दी</option>
      <option value="mr"  style={{ background: "#1a4d2e", color: "#fff" }}>🇮🇳 मराठी</option>
    </select>
  );
};

export default LanguageSwitcher;