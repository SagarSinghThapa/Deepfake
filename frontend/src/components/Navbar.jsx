import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ShieldCheck, Cpu, Menu, X, Sparkles } from 'lucide-react';
import { checkHealth } from '../services/api';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ online: false, device: 'loading...' });

  useEffect(() => {
    let isMounted = true;
    let timerId = null;

    const pollHealth = async () => {
      try {
        const data = await checkHealth();
        if (!isMounted) return;
        const isReady = data?.status === 'ok' && data?.model_loaded !== false;
        setBackendStatus({
          online: isReady,
          device: isReady ? (data.device || 'cpu') : 'offline',
        });
        timerId = setTimeout(pollHealth, isReady ? 15000 : 3000);
      } catch {
        if (!isMounted) return;
        setBackendStatus({ online: false, device: 'offline' });
        timerId = setTimeout(pollHealth, 3000);
      }
    };

    pollHealth();

    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Detector', path: '/detector' },
    { name: 'Models', path: '/models' },
    { name: 'Evaluation', path: '/evaluation' },
    { name: 'How It Works', path: '/how-it-works' },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0B0F19]/80 border-b border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                DeepVision
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  UnivFD
                </span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-white bg-slate-800/80 shadow-sm border border-slate-700/50'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Backend Status indicator */}
          <div className="hidden sm:flex items-center space-x-3">
            <div
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                backendStatus.online
                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/50'
                  : 'bg-rose-950/40 text-rose-400 border-rose-800/50'
              }`}
              title={
                backendStatus.online
                  ? `Detector loaded (${backendStatus.device.toUpperCase()})`
                  : 'Backend service offline'
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  backendStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              <span className="uppercase tracking-wider">
                {backendStatus.online
                  ? backendStatus.device?.toLowerCase().includes('cuda')
                    ? 'CUDA READY'
                    : 'CPU MODE'
                  : 'BACKEND OFFLINE'}
              </span>
            </div>
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-b border-slate-800 bg-[#0E1526] px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-base font-medium ${
                  isActive
                    ? 'text-white bg-slate-800'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between px-3 text-xs text-slate-400">
            <span>Detector status:</span>
            <span
              className={`font-semibold ${
                backendStatus.online ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {backendStatus.online
                ? backendStatus.device?.toLowerCase().includes('cuda')
                  ? 'CUDA READY'
                  : 'CPU MODE'
                : 'BACKEND OFFLINE'}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
