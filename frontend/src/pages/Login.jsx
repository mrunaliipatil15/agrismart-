// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import farmImg from "../assets/farm.jpg";
import LanguageSwitcher from "../components/LanguageSwitcher";

function Login() {
  const [username, setUsername] = useState("");
  const [phone,    setPhone]    = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  const registerUser = () => {
    if (!username || !phone || !password) { alert(t("fillAll")); return; }
    const users    = JSON.parse(localStorage.getItem("users")) || [];
    const exists   = users.find(u => u.phone === phone);
    if (exists)    { alert(t("userExists")); return; }
    users.push({ username, phone, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert(t("registered"));
  };

  const handleLogin = () => {
    if (!username || !phone || !password) { alert(t("fillAll")); return; }
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user  = users.find(u => u.phone === phone && u.password === password && u.username === username);
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
      navigate("/dashboard");
    } else {
      alert(t("invalidCreds"));
    }
  };

  return (
    <div style={S.container}>
      {/* LEFT */}
      <div style={S.left}>
        <div style={S.overlay}>
          <div style={S.langWrap}>
            <LanguageSwitcher />
          </div>
          <div style={S.logoBox}>
            <div style={S.icon}>🌱</div>
            <h1 style={S.logoText}>AgriSmart</h1>
          </div>
          <h2 style={S.heading}>{t("heading")}</h2>
          <p  style={S.text}>{t("tagline")}</p>
        </div>
      </div>

      {/* RIGHT */}
      <div style={S.right}>
        <div style={S.formContainer}>
          <h2 style={S.welcome}>{t("welcome")}</h2>
          <p  style={S.subText}>{t("subText")}</p>

          <label style={S.label}>{t("usernameLbl")}</label>
          <input type="text"     placeholder={t("usernamePh")} style={S.input} onChange={e => setUsername(e.target.value)} />

          <label style={S.label}>{t("phoneLbl")}</label>
          <input type="text"     placeholder={t("phonePh")}    style={S.input} onChange={e => setPhone(e.target.value)} />

          <div style={S.passwordRow}>
            <label style={S.label}>{t("passwordLbl")}</label>
            <span  style={S.forgot}>{t("forgot")}</span>
          </div>
          <input type="password" placeholder={t("passwordPh")} style={S.input} onChange={e => setPassword(e.target.value)} />

          <button style={S.button} onClick={handleLogin}>{t("signIn")}</button>

          <p style={S.registerText}>
            {t("noAccount")}{" "}
            <span style={S.registerLink} onClick={registerUser}>{t("register")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

const S = {
  container:    { display: "flex", height: "100vh" },
  left:         { flex: 1, backgroundImage: `url(${farmImg})`, backgroundSize: "cover", backgroundPosition: "center", position: "relative",minHeight: "100vh" },
  overlay:      { position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", color: "#fff", padding: "60px" },
  langWrap:     { position: "absolute", top: 24, right: 24 },
  logoBox:      { display: "flex", alignItems: "center", gap: 10, marginTop: 30 },
  icon:         { background: "#203d2b", padding: 10, borderRadius: 10, fontSize: 20 },
  logoText:     { fontSize: 40, fontWeight: 600, color: "#fff" },
  heading:      { fontSize: 42, fontWeight: 800, color: "#fff", marginTop: 50, maxWidth: 400 },
  text:         { marginTop: 40, fontSize: 18, maxWidth: 500, color: "#a0f8c1", lineHeight: 1.6 },
  right:        { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", background: "#f9fafb" },
  formContainer:{ width: "100%", maxWidth: 400, padding: 40 },
  welcome:      { fontSize: 32, marginBottom: 10 },
  subText:      { color: "#666", marginBottom: 30 },
  label:        { display: "block", marginBottom: 5, fontWeight: 500 },
  input:        { width: "100%", padding: 12, marginBottom: 20, borderRadius: 8, border: "1px solid #ddd", fontSize: 14, boxSizing: "border-box" },
  passwordRow:  { display: "flex", justifyContent: "space-between", alignItems: "center" },
  forgot:       { color: "#16a34a", cursor: "pointer", fontSize: 14 },
  button:       { width: "100%", padding: 14, background: "#16a34a", color: "#fff", border: "none", borderRadius: 10, fontWeight: "bold", cursor: "pointer", marginTop: 10, fontSize: 15 },
  registerText: { marginTop: 20, textAlign: "center" },
  registerLink: { color: "#16a34a", fontWeight: "bold", cursor: "pointer" },
};

export default Login;