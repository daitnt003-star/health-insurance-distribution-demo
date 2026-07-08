'use client';

import React from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Network,
  Users,
  UserCheck,
  TrendingUp,
  FileText,
  BadgePercent,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeScenario: string | null;
  startSimulation: (scenarioId: string) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  activeScenario,
  startSimulation
}: SidebarProps) {
  const { resetDatabase } = usePlatform();

  const adminMenu = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'Product Catalog', icon: ShieldCheck },
    { id: 'partners', name: 'Partner Authorizations', icon: Network },
    { id: 'producers', name: 'Producers & Staff', icon: Users },
    { id: 'leads', name: 'Lead Management', icon: UserCheck },
    { id: 'commissions', name: 'Commission Ledger', icon: BadgePercent },
    { id: 'kpi', name: 'KPI Plan vs Actual', icon: TrendingUp }
  ];

  const journeyMenu = [
    { id: 'quote-selector', name: 'Journey Selector', icon: FileText },
    { id: 'quote-detail', name: 'Quote Configurator', icon: FileText },
    { id: 'proposal', name: 'KYC & Underwriting', icon: FileText },
    { id: 'payment', name: 'Payment Request', icon: FileText },
    { id: 'policy-detail', name: 'Issued Policies', icon: FileText }
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen shrink-0 sticky top-0 z-20">
      {/* Top Section */}
      <div className="p-6 flex flex-col gap-6 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/10">
            ABC
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight text-slate-800">ABC Distribution</h1>
            <p className="text-[10px] text-slate-500 font-semibold tracking-wide uppercase">Distribution Manager</p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => {
            resetDatabase();
            startSimulation('');
            setActiveTab('dashboard');
          }}
          className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-slate-250 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 hover:text-slate-900 transition-all shadow-sm active:scale-95 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Database
        </button>

        {/* Administration Section */}
        <div>
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Administrative Control</span>
          <nav className="mt-2 flex flex-col gap-1">
            {adminMenu.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 py-2 px-3 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                      : 'text-slate-600 hover:bg-slate-150 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Journey/Operations Section */}
        <div>
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Distribution Journeys</span>
          <nav className="mt-2 flex flex-col gap-1">
            {journeyMenu.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 py-2 px-3 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 border border-indigo-200 text-indigo-750'
                      : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 shadow-sm">
          <BookOpen className="w-4 h-4 text-indigo-550" />
          <div className="text-[10px] text-slate-500">
            <span className="font-bold text-slate-700 block">Stakeholder Demo Mode</span>
            Tenant: ABC_INS (Active)
          </div>
        </div>
      </div>
    </aside>
  );
}
