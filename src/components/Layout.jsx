import { useState } from 'react';
import { Building2, BarChart3, Users, GitCompare, Briefcase } from 'lucide-react';

const TABS = [
  { id: 'portfolio', label: 'Portafolio', icon: Briefcase },
  { id: 'benestare', label: 'Benestare', icon: Building2 },
  { id: 'blt', label: 'Bosques Las Tapias', icon: Building2 },
  { id: 'b5', label: 'Boulevard 5', icon: Building2 },
  { id: 'compare', label: 'Comparativa', icon: GitCompare },
  { id: 'team', label: 'Equipo de Ventas', icon: Users },
];

export default function Layout({ children, activeTab, onTabChange }) {
  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, var(--navy2) 0%, #0A1929 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '16px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img
            src="/logo.png"
            alt="Puerta Abierta"
            style={{
              width: 40, height: 40,
              borderRadius: 10,
              objectFit: 'cover',
            }}
          />
          <div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px' }}>
              PUERTA ABIERTA
            </div>
            <div style={{ fontSize: 11, color: 'var(--silver)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Departamento de Créditos — Panel de Análisis
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge badge-vendido" style={{ fontSize: 10 }}>Datos a Feb. 2026</span>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav style={{
        background: 'var(--navy2)',
        borderBottom: '1px solid var(--border2)',
        padding: '0 28px',
        display: 'flex',
        gap: 0,
        overflowX: 'auto',
      }}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid var(--gold)' : '2px solid transparent',
                color: active ? 'var(--gold)' : 'var(--silver)',
                padding: '12px 18px',
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                whiteSpace: 'nowrap',
                transition: 'color 0.15s, border-color 0.15s',
                fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={e => { if (!active) e.target.style.color = 'var(--white)'; }}
              onMouseLeave={e => { if (!active) e.target.style.color = 'var(--silver)'; }}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Content */}
      <main style={{ padding: '24px 28px', maxWidth: 1400, margin: '0 auto' }}>
        {children}
      </main>
    </div>
  );
}
