// src/pages/HomePage.js
import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { login, register } = useAuth();

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: '#0a2540', background: '#ffffff', overflowX: 'hidden' }}>

      <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        :root {
          --navy: #0a2540; --navy-mid: #0d3b6e; --blue: #1a73c8;
          --blue-light: #e8f4fd; --teal: #0f9b8e; --white: #ffffff;
          --gray-50: #f8fafc; --gray-100: #edf2f7;
          --gray-400: #94a3b8; --gray-600: #4a6080;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .hero-badge-dot { animation: pulse 2s infinite; }
        .hero-badge { animation: fadeUp 0.6s ease both; }
        .hero-title { animation: fadeUp 0.6s 0.1s ease both; }
        .hero-desc  { animation: fadeUp 0.6s 0.2s ease both; }
        .hero-actions { animation: fadeUp 0.6s 0.3s ease both; }
        .hero-stats { animation: fadeUp 0.6s 0.4s ease both; }
        .hero-visual { animation: fadeUp 0.6s 0.2s ease both; }

        .hp-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 60px; height: 70px;
          background: rgba(10,37,64,0.95); backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .hp-nav-logo {
          display: flex; align-items: center; gap: 10px; text-decoration: none;
        }
        .hp-nav-logo-icon {
          width: 36px; height: 36px; background: #1a73c8; border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
        }
        .hp-nav-logo-text {
          font-family: 'DM Serif Display', serif; font-size: 20px;
          color: white; letter-spacing: -0.3px;
        }
        .hp-nav-links { display: flex; align-items: center; gap: 36px; list-style: none; }
        .hp-nav-links a {
          font-size: 14px; color: rgba(255,255,255,0.7); text-decoration: none; transition: color 0.2s;
        }
        .hp-nav-links a:hover { color: white; }
        .hp-nav-cta {
          background: #1a73c8 !important; color: white !important; padding: 9px 22px;
          border-radius: 8px; font-weight: 500 !important;
        }
        .hp-nav-cta:hover { background: #1557a0 !important; }
        .hp-nav-register {
          background: transparent !important; color: rgba(255,255,255,0.75) !important;
          padding: 9px 18px; border-radius: 8px; font-weight: 500 !important;
          border: 1px solid rgba(255,255,255,0.25) !important;
          transition: all 0.2s !important;
        }
        .hp-nav-register:hover {
          background: rgba(255,255,255,0.1) !important;
          color: white !important;
          border-color: rgba(255,255,255,0.5) !important;
        }

        .hp-hero {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a2540 0%, #0d3b6e 55%, #0a5c8a 100%);
          position: relative; display: flex; align-items: center; overflow: hidden;
        }
        .hp-hero-grid {
          position: absolute; inset: 0;
          background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
        }
        .hp-bg-circle { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.03); }
        .hp-hero-content {
          position: relative; z-index: 2; max-width: 1200px; margin: 0 auto;
          padding: 120px 60px 80px;
          display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center;
        }
        .hp-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(26,115,200,0.2); border: 1px solid rgba(26,115,200,0.4);
          border-radius: 20px; padding: 6px 14px; font-size: 12px; font-weight: 500;
          color: #7ec8f7; margin-bottom: 24px;
        }
        .hp-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #7ec8f7; }
        .hp-hero-title {
          font-family: 'DM Serif Display', serif; font-size: 56px; line-height: 1.1;
          color: white; margin-bottom: 20px;
        }
        .hp-hero-title em { font-style: italic; color: #7ec8f7; }
        .hp-hero-desc {
          font-size: 17px; line-height: 1.7; color: rgba(255,255,255,0.65);
          margin-bottom: 40px; max-width: 460px;
        }
        .hp-hero-actions { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
        .hp-btn-primary {
          display: inline-flex; align-items: center; gap: 8px;
          background: #1a73c8; color: white; padding: 14px 28px; border-radius: 10px;
          font-size: 15px; font-weight: 600; text-decoration: none; border: none; cursor: pointer;
          transition: background 0.2s, transform 0.15s; box-shadow: 0 4px 20px rgba(26,115,200,0.4);
          font-family: 'DM Sans', sans-serif;
        }
        .hp-btn-primary:hover { background: #1557a0; transform: translateY(-2px); }
        .hp-btn-register {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.85);
          padding: 14px 28px; border-radius: 10px; font-size: 15px; font-weight: 500;
          border: 1px solid rgba(255,255,255,0.2); cursor: pointer;
          transition: all 0.2s; font-family: 'DM Sans', sans-serif;
        }
        .hp-btn-register:hover {
          background: rgba(255,255,255,0.15); color: white;
          border-color: rgba(255,255,255,0.4); transform: translateY(-2px);
        }
        .hp-btn-secondary {
          color: rgba(255,255,255,0.8); font-size: 14px; font-weight: 500;
          text-decoration: none; transition: color 0.2s; background: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-btn-secondary:hover { color: white; }
        .hp-hero-stats {
          display: flex; gap: 32px; margin-top: 52px; padding-top: 32px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }
        .hp-stat-num { font-family: 'DM Serif Display', serif; font-size: 28px; color: white; }
        .hp-stat-label { font-size: 12px; color: rgba(255,255,255,0.5); margin-top: 2px; }

        .hp-hero-card {
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
          border-radius: 20px; padding: 28px; backdrop-filter: blur(10px);
        }
        .hp-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .hp-card-title { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.8px; }
        .hp-card-badge {
          background: rgba(15,155,142,0.2); color: #5fe0d6; font-size: 11px; font-weight: 500;
          padding: 3px 10px; border-radius: 20px; border: 1px solid rgba(15,155,142,0.3);
        }
        .hp-role-list { display: flex; flex-direction: column; gap: 12px; }
        .hp-role-item {
          display: flex; align-items: center; gap: 14px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 14px 16px; cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }
        .hp-role-item:hover { background: rgba(255,255,255,0.09); border-color: rgba(255,255,255,0.15); }
        .hp-role-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .hp-role-icon.admin  { background: rgba(26,115,200,0.2); }
        .hp-role-icon.doctor { background: rgba(15,155,142,0.2); }
        .hp-role-icon.patient{ background: rgba(139,92,246,0.2); }
        .hp-role-name { font-size: 14px; font-weight: 500; color: white; }
        .hp-role-desc { font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 2px; }
        .hp-role-arrow { margin-left: auto; color: rgba(255,255,255,0.3); }
        .hp-actions-divider { width: 1px; height: 36px; background: rgba(255,255,255,0.15); }

        .hp-features { padding: 100px 60px; max-width: 1200px; margin: 0 auto; }
        .hp-section-tag { display: inline-block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: #1a73c8; margin-bottom: 14px; }
        .hp-section-title { font-family: 'DM Serif Display', serif; font-size: 40px; color: #0a2540; line-height: 1.15; margin-bottom: 16px; }
        .hp-section-desc { font-size: 16px; color: #4a6080; line-height: 1.7; max-width: 520px; }
        .hp-features-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; margin-top: 56px; }
        .hp-feature-card {
          background: #f8fafc; border: 1px solid #edf2f7; border-radius: 16px; padding: 28px;
          transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
        }
        .hp-feature-card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(10,37,64,0.08); border-color: #c8dff5; }
        .hp-feature-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 18px; }
        .hp-feature-icon.blue   { background: #e8f4fd; }
        .hp-feature-icon.teal   { background: #e0f5f3; }
        .hp-feature-icon.purple { background: #ede9fe; }
        .hp-feature-icon.amber  { background: #fef3c7; }
        .hp-feature-icon.green  { background: #d1fae5; }
        .hp-feature-icon.red    { background: #fee2e2; }
        .hp-feature-title { font-size: 16px; font-weight: 600; color: #0a2540; margin-bottom: 8px; }
        .hp-feature-desc  { font-size: 13.5px; color: #4a6080; line-height: 1.6; }

        .hp-roles-section { background: linear-gradient(135deg, #0a2540 0%, #0d3b6e 100%); padding: 100px 60px; }
        .hp-roles-inner { max-width: 1200px; margin: 0 auto; }
        .hp-roles-section .hp-section-tag { color: #7ec8f7; }
        .hp-roles-section .hp-section-title { color: white; }
        .hp-roles-section .hp-section-desc { color: rgba(255,255,255,0.6); }
        .hp-roles-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; margin-top: 56px; }
        .hp-role-card {
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px; padding: 32px; transition: background 0.2s, transform 0.2s;
        }
        .hp-role-card:hover { background: rgba(255,255,255,0.1); transform: translateY(-4px); }
        .hp-role-card-icon { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; }
        .hp-role-card-icon.blue   { background: rgba(26,115,200,0.25); }
        .hp-role-card-icon.teal   { background: rgba(15,155,142,0.25); }
        .hp-role-card-icon.purple { background: rgba(139,92,246,0.25); }
        .hp-role-card-name { font-family: 'DM Serif Display', serif; font-size: 22px; color: white; margin-bottom: 10px; }
        .hp-role-card-desc { font-size: 14px; color: rgba(255,255,255,0.55); line-height: 1.65; margin-bottom: 20px; }
        .hp-role-card-perms { display: flex; flex-direction: column; gap: 8px; }
        .hp-perm-item { display: flex; align-items: center; gap: 10px; font-size: 13px; color: rgba(255,255,255,0.7); }
        .hp-perm-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
        .hp-perm-dot.blue   { background: #7ec8f7; }
        .hp-perm-dot.teal   { background: #5fe0d6; }
        .hp-perm-dot.purple { background: #c4b5fd; }

        .hp-cta-section { padding: 100px 60px; text-align: center; max-width: 700px; margin: 0 auto; }
        .hp-cta-buttons { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
        .hp-btn-outline {
          display: inline-flex; align-items: center; gap: 8px;
          border: 1.5px solid #c8dff5; color: #1a73c8; padding: 14px 28px;
          border-radius: 10px; font-size: 15px; font-weight: 500; text-decoration: none; transition: background 0.2s;
        }
        .hp-btn-outline:hover { background: #e8f4fd; }
        .hp-btn-outline-dark {
          display: inline-flex; align-items: center; gap: 8px;
          border: 1.5px solid rgba(10,37,64,0.2); color: #0a2540; padding: 14px 28px;
          border-radius: 10px; font-size: 15px; font-weight: 500; cursor: pointer;
          background: none; font-family: 'DM Sans', sans-serif; transition: background 0.2s;
        }
        .hp-btn-outline-dark:hover { background: #f0f6ff; }

        .hp-footer {
          background: #0a2540; padding: 40px 60px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .hp-footer-logo { font-family: 'DM Serif Display', serif; font-size: 18px; color: white; }
        .hp-footer-text { font-size: 13px; color: rgba(255,255,255,0.4); }
        .hp-footer-links { display: flex; gap: 24px; }
        .hp-footer-links a { font-size: 13px; color: rgba(255,255,255,0.4); text-decoration: none; transition: color 0.2s; }
        .hp-footer-links a:hover { color: rgba(255,255,255,0.8); }

        @media (max-width: 900px) {
          .hp-hero-content { grid-template-columns: 1fr; gap: 48px; padding: 100px 24px 60px; }
          .hp-hero-title { font-size: 38px; }
          .hp-features, .hp-roles-section, .hp-cta-section { padding: 60px 24px; }
          .hp-features-grid, .hp-roles-grid { grid-template-columns: 1fr; }
          .hp-nav { padding: 0 24px; }
          .hp-nav-links { display: none; }
          .hp-footer { flex-direction: column; gap: 16px; text-align: center; }
          .hp-actions-divider { display: none; }
        }
      `}</style>

      {/* NAV */}
      <nav className="hp-nav">
        <a href="/" className="hp-nav-logo">
          <div className="hp-nav-logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z"/>
              <path d="M11 9H13V11H15V13H13V15H11V13H9V11H11V9Z" fill="white" stroke="none"/>
            </svg>
          </div>
          <span className="hp-nav-logo-text">HealthCare</span>
        </a>
        <ul className="hp-nav-links">
          <li><a href="#fonctionnalites">Fonctionnalités</a></li>
          <li><a href="#roles">Rôles</a></li>
          <li><a href="#contact">Contact</a></li>
          <li>
            <button onClick={register} className="hp-nav-register"
              style={{background:'transparent',color:'rgba(255,255,255,0.75)',padding:'9px 18px',
                borderRadius:'8px',fontWeight:500,border:'1px solid rgba(255,255,255,0.25)',
                cursor:'pointer',fontSize:14,fontFamily:"'DM Sans', sans-serif",transition:'all 0.2s'}}>
              S'inscrire
            </button>
          </li>
          <li>
            <button onClick={login} className="hp-nav-cta"
              style={{background:'#1a73c8',color:'white',padding:'9px 22px',borderRadius:'8px',
                fontWeight:500,border:'none',cursor:'pointer',fontSize:14,fontFamily:"'DM Sans', sans-serif"}}>
              Se connecter
            </button>
          </li>
        </ul>
      </nav>

      {/* HERO */}
      <section className="hp-hero">
        <div className="hp-hero-grid" />
        <div className="hp-bg-circle" style={{width:600,height:600,top:-150,right:-150}} />
        <div className="hp-bg-circle" style={{width:400,height:400,bottom:-100,left:-100}} />
        <div className="hp-bg-circle" style={{width:200,height:200,top:'40%',left:'30%',background:'rgba(26,115,200,0.06)'}} />

        <div className="hp-hero-content">
          <div>
            <div className="hp-badge hero-badge">
              <span className="hp-badge-dot hero-badge-dot" />
              Système sécurisé — Keycloak SSO
            </div>
            <h1 className="hp-hero-title hero-title">
              La santé,<br/>
              <em>gérée avec</em><br/>
              précision.
            </h1>
            <p className="hp-hero-desc hero-desc">
              Plateforme centralisée de gestion médicale pour administrateurs, médecins et patients. Accès sécurisé, données en temps réel, coordination optimale.
            </p>
            <div className="hp-hero-actions hero-actions">
              <button onClick={login} className="hp-btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                  <polyline points="10 17 15 12 10 7"/>
                  <line x1="15" y1="12" x2="3" y2="12"/>
                </svg>
                Se connecter
              </button>
              <div className="hp-actions-divider" />
              <button onClick={register} className="hp-btn-register">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <line x1="19" y1="8" x2="19" y2="14"/>
                  <line x1="22" y1="11" x2="16" y2="11"/>
                </svg>
                S'inscrire
              </button>
              <a href="#fonctionnalites" className="hp-btn-secondary">Découvrir →</a>
            </div>
            <div className="hp-hero-stats hero-stats">
              <div><div className="hp-stat-num">3</div><div className="hp-stat-label">Rôles distincts</div></div>
              <div><div className="hp-stat-num">100%</div><div className="hp-stat-label">Sécurisé JWT</div></div>
              <div><div className="hp-stat-num">24/7</div><div className="hp-stat-label">Disponibilité</div></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hp-hero-card">
              <div className="hp-card-header">
                <span className="hp-card-title">Accès par rôle</span>
                <span className="hp-card-badge">Actif</span>
              </div>
              <div className="hp-role-list">
                {[
                  { cls:'admin',   stroke:'#1a73c8', name:'Administrateur', desc:'Gestion complète du système',
                    icon:<><path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z"/><path d="M9 12l2 2 4-4"/></> },
                  { cls:'doctor',  stroke:'#0f9b8e', name:'Médecin',        desc:'Dossiers patients & consultations',
                    icon:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M15 11h4M17 9v4"/></> },
                  { cls:'patient', stroke:'#8b5cf6', name:'Patient',        desc:'Suivi santé & rendez-vous',
                    icon:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></> },
                ].map(r => (
                  <div key={r.cls} className="hp-role-item" onClick={login}>
                    <div className={`hp-role-icon ${r.cls}`}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={r.stroke} strokeWidth="1.8">{r.icon}</svg>
                    </div>
                    <div>
                      <div className="hp-role-name">{r.name}</div>
                      <div className="hp-role-desc">{r.desc}</div>
                    </div>
                    <span className="hp-role-arrow">→</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="hp-features" id="fonctionnalites">
        <span className="hp-section-tag">Fonctionnalités</span>
        <h2 className="hp-section-title">Tout ce dont vous<br/>avez besoin</h2>
        <p className="hp-section-desc">Une plateforme complète conçue pour simplifier la gestion médicale à tous les niveaux.</p>
        <div className="hp-features-grid">
          {[
            { color:'blue',   stroke:'#1a73c8', title:'Authentification SSO',      desc:"Connexion unique sécurisée via Keycloak avec tokens JWT et gestion des rôles automatique.",
              icon:<><path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z"/><path d="M9 12l2 2 4-4"/></> },
            { color:'teal',   stroke:'#0f9b8e', title:'Dossiers Patients',         desc:"Gestion complète des dossiers médicaux avec historique des consultations.",
              icon:<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></> },
            { color:'purple', stroke:'#8b5cf6', title:'Gestion des Rendez-vous',   desc:"Planification et suivi des consultations avec notifications automatiques.",
              icon:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></> },
            { color:'amber',  stroke:'#d97706', title:'Tableaux de Bord',          desc:"Statistiques et indicateurs en temps réel adaptés à chaque rôle utilisateur.",
              icon:<><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></> },
            { color:'green',  stroke:'#059669', title:'Gestion des Médecins',      desc:"Administration des profils médicaux, spécialités et planning des praticiens.",
              icon:<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></> },
            { color:'red',    stroke:'#dc2626', title:'Microservices',             desc:"Architecture distribuée avec Eureka, API Gateway et services indépendants.",
              icon:<><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></> },
          ].map(f => (
            <div key={f.title} className="hp-feature-card">
              <div className={`hp-feature-icon ${f.color}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={f.stroke} strokeWidth="1.8">{f.icon}</svg>
              </div>
              <div className="hp-feature-title">{f.title}</div>
              <div className="hp-feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ROLES */}
      <section className="hp-roles-section" id="roles">
        <div className="hp-roles-inner">
          <span className="hp-section-tag">Accès par rôle</span>
          <h2 className="hp-section-title">Un espace dédié<br/>pour chacun</h2>
          <p className="hp-section-desc">Chaque utilisateur accède à un tableau de bord personnalisé selon son rôle.</p>
          <div className="hp-roles-grid">
            {[
              { cls:'blue',   stroke:'#7ec8f7', dotCls:'blue',   name:'Administrateur',
                desc:"Contrôle total du système, gestion des utilisateurs et supervision globale.",
                perms:['Gestion des utilisateurs','Configuration système','Statistiques globales','Logs & audit'],
                icon:<><path d="M12 2L4 6V12C4 16.42 7.5 20.56 12 22C16.5 20.56 20 16.42 20 12V6L12 2Z"/><path d="M9 12l2 2 4-4"/></> },
              { cls:'teal',   stroke:'#5fe0d6', dotCls:'teal',   name:'Médecin',
                desc:"Accès aux dossiers patients, gestion des consultations et prescriptions.",
                perms:['Dossiers patients','Consultations','Ordonnances','Planning personnel'],
                icon:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M15 11h4M17 9v4"/></> },
              { cls:'purple', stroke:'#c4b5fd', dotCls:'purple', name:'Patient',
                desc:"Consultation du dossier médical personnel, rendez-vous et suivi de santé.",
                perms:['Mon dossier médical','Mes rendez-vous','Mes ordonnances','Mes médecins'],
                icon:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></> },
            ].map(r => (
              <div key={r.name} className="hp-role-card">
                <div className={`hp-role-card-icon ${r.cls}`}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={r.stroke} strokeWidth="1.8">{r.icon}</svg>
                </div>
                <div className="hp-role-card-name">{r.name}</div>
                <div className="hp-role-card-desc">{r.desc}</div>
                <div className="hp-role-card-perms">
                  {r.perms.map(p => (
                    <div key={p} className="hp-perm-item">
                      <span className={`hp-perm-dot ${r.dotCls}`} />
                      {p}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hp-cta-section" id="contact">
        <span className="hp-section-tag">Accès</span>
        <h2 className="hp-section-title">Prêt à commencer ?</h2>
        <p className="hp-section-desc" style={{margin:'0 auto 40px'}}>Connectez-vous ou créez votre compte pour accéder à toutes les fonctionnalités.</p>
        <div className="hp-cta-buttons">
          <button onClick={login} className="hp-btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            Se connecter
          </button>
          <button onClick={register} className="hp-btn-outline-dark">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
            Créer un compte
          </button>
          <a href="#fonctionnalites" className="hp-btn-outline">En savoir plus</a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="hp-footer">
        <div className="hp-footer-logo">HealthCare</div>
        <div className="hp-footer-text">© 2026 HealthCare · Système de Gestion Médicale · ESPRIT</div>
        <div className="hp-footer-links">
          <a href="#">Confidentialité</a>
          <a href="#">Support</a>
          <a href="http://localhost:8180/admin">Admin Keycloak</a>
        </div>
      </footer>

    </div>
  );
}