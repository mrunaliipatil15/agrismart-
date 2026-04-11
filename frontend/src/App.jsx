import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Climate from "./pages/Climate";
import CropSelection from "./pages/CropSelection";
import ResourceManagement from "./pages/ResourceManagement";
import GovSchemes from "./pages/GovSchemes";
import PricePrediction from "./pages/PricePrediction";
import Transport from "./pages/Transport";
import RegisterTransporter from "./pages/RegisterTransporter";
import FarmLedger from "./pages/FarmLedger";
import { LanguageProvider } from "./context/LanguageContext";

function App() {
  return (
    <LanguageProvider>
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/climate" element={<Climate />} />
        <Route path="/crop" element={<CropSelection />} />
        <Route path="/resource" element={<ResourceManagement />} />
        <Route path="/schemes" element={<GovSchemes />} />
        <Route path="/price" element={<PricePrediction />} />
        <Route path="/transport" element={<Transport />} />
        <Route path="/register-transport" element={<RegisterTransporter />} />
        <Route path="/ledger" element={<FarmLedger />} />
      </Routes>
    </Router>
    </LanguageProvider>
  );
}

export default App;