import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Detector from './pages/Detector';
import Evaluation from './pages/Evaluation';
import HowItWorks from './pages/HowItWorks';
import Models from './pages/Models';

export default function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-[#0B0F19] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/detector" element={<Detector />} />
            <Route path="/models" element={<Models />} />
            <Route path="/evaluation" element={<Evaluation />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
