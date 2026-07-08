'use client';

import React from 'react';
import {
  Play,
  Info,
  Shield,
  Smartphone,
  Building,
  Globe,
  Coins,
  ChevronRight,
  TrendingUp,
  FileCheck2,
  RefreshCw
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface HomeScreenProps {
  onStartScenario: (scenarioId: string) => void;
  onViewJourney: (scenarioId: string) => void;
}

export default function HomeScreen({ onStartScenario, onViewJourney }: HomeScreenProps) {
  const { resetDatabase } = usePlatform();

  const scenarios = [
    {
      id: 'A',
      title: 'A. Direct Online Individual Health',
      description: 'Simulates a customer purchasing Individual Health 2026 directly on the public web portal. Shows self-service checkout, web campaign discount, and zero commission.',
      channel: 'DIRECT_ONLINE (Portal)',
      partner: 'None (Direct to consumer)',
      producer: 'DIRECT_ONLINE_SYSTEM (System Producer)',
      product: 'Individual Health 2026',
      expectedPolicy: 'Issued immediately via automated underwriting. Snapshot captures DIRECT_WEBSITE source.',
      expectedCommission: '$0.00 (No commission applied to direct transactions)',
      color: 'border-emerald-250 hover:border-emerald-500 bg-emerald-50/30',
      icon: Globe,
      iconColor: 'text-emerald-600 bg-emerald-100'
    },
    {
      id: 'B',
      title: 'B. MoMo Mini App Individual Health',
      description: 'Simulates an end-user buying health coverage from within the MoMo Wallet App. Demonstrates Partner Channel Authorization check, discount campaigns, MoMo Platform Producer mapping, and 15% MoMo Revenue Share commissions.',
      channel: 'EWALLET (Digital Wallet)',
      partner: 'MOMO (MoMo E-Wallet Platform)',
      producer: 'MOMO_PLATFORM_PRODUCER (Partner Platform)',
      product: 'Individual Health 2026',
      expectedPolicy: 'Issued upon e-wallet API callback verification. Snapshot contains MOMO partner ID.',
      expectedCommission: '15% Revenue Share to MoMo Partner ($1,104,000)',
      color: 'border-pink-250 hover:border-pink-500 bg-pink-50/30',
      icon: Smartphone,
      iconColor: 'text-pink-600 bg-pink-100'
    },
    {
      id: 'C',
      title: 'C. Bank App Lead assigned to Bank RM',
      description: 'Simulates a lead captured inside Bank ABC App, assigned to BANKABC_RM_001. The RM applies a 5% bank campaign discount, runs KYC, and binds. Shows double commission split (20% Bank ABC revenue share + 3% individual RM incentive).',
      channel: 'BANCA (Bancassurance)',
      partner: 'BANK_ABC (Bank Partner)',
      producer: 'BANKABC_RM_001 (Bank RM Gold)',
      product: 'Individual Health 2026',
      expectedPolicy: 'Assisted sales issue. Snapshot contains RM staff ID, branch code HCM01, and Bank ABC link.',
      expectedCommission: 'Double split: 20% to Bank ABC Platform ($1,900,000) + 3% individual Gold RM incentive ($285,000)',
      color: 'border-sky-250 hover:border-sky-500 bg-sky-50/30',
      icon: Building,
      iconColor: 'text-sky-600 bg-sky-100'
    },
    {
      id: 'D',
      title: 'D. SME Group Health through Corporate RM',
      description: 'Simulates a corporate sale to ABC Manufacturing (120 employees). High claims history (85%) triggers manual underwriting. Underwriter applies +15% premium loading before approval. RM receives no incentive for group health.',
      channel: 'BANCA (Bancassurance)',
      partner: 'BANK_ABC (Bank Partner)',
      producer: 'BANKABC_CORP_RM_002 (Bank RM Gold)',
      product: 'SME Group Health 2026',
      expectedPolicy: 'Referred to Underwriter due to group size. Premium loaded 15% (claims history). Group certificate issued.',
      expectedCommission: '20% Platform Revenue Share only to Bank ABC ($55,200,000). No RM Gold individual incentive.',
      color: 'border-amber-250 hover:border-amber-500 bg-amber-50/30',
      icon: Shield,
      iconColor: 'text-amber-600 bg-amber-100'
    }
  ];

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-4">
      {/* Explanation Banner */}
      <div className="bg-gradient-to-r from-indigo-750 to-violet-700 text-white rounded-2xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <span className="text-[10px] bg-indigo-600/35 border border-indigo-400/30 text-indigo-200 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              Health Insurance Distribution Sandbox
            </span>
            <h1 className="text-2xl font-bold mt-2">Scenario Control Center</h1>
            <p className="text-xs text-indigo-150 mt-1 max-w-2xl leading-relaxed">
              Welcome to the ABC Insurance Distribution Platform demo. This environment simulates how ABC Insurance sells its premium health portfolios across multiple channels: Direct Web, E-Wallet Mini Apps, and Bancassurance partners.
            </p>
          </div>
          <button
            onClick={() => {
              resetDatabase();
              alert('Demo Database reset to default seeded state!');
            }}
            className="flex items-center gap-2 bg-white hover:bg-slate-100 text-indigo-800 text-xs font-bold py-2.5 px-4 rounded-lg shadow cursor-pointer transition active:scale-95 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset Demo Database
          </button>
        </div>
      </div>

      {/* Screen Business Purpose Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business questions does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            As a distribution director, how can we test different selling pathways? This control center allows you to orchestrate and audit step-by-step simulations of Direct Online self-service, E-Wallet partner integrations, Bank relationship manager channels, and Corporate manual underwriting flows.
          </p>
        </div>
      </div>

      {/* Grid of Scenarios */}
      <div>
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Select and Run Guided Scenarios</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {scenarios.map((sc) => {
            const IconComponent = sc.icon;
            return (
              <div
                key={sc.id}
                className={`border rounded-xl p-5 shadow-sm transition flex flex-col justify-between gap-4 ${sc.color}`}
              >
                {/* Header */}
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${sc.iconColor}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm leading-snug">{sc.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{sc.description}</p>
                  </div>
                </div>

                {/* Details Table */}
                <div className="bg-white/80 border border-slate-150 rounded-lg p-3 text-xs flex flex-col gap-2">
                  <div className="grid grid-cols-3 border-b border-slate-100 pb-1.5">
                    <span className="text-slate-500 font-medium">Channel / Partner</span>
                    <span className="col-span-2 text-slate-800 font-semibold">{sc.channel} {sc.partner !== 'None (Direct to consumer)' && `/ ${sc.partner}`}</span>
                  </div>
                  <div className="grid grid-cols-3 border-b border-slate-100 pb-1.5">
                    <span className="text-slate-500 font-medium">Selling Producer</span>
                    <span className="col-span-2 text-slate-800 font-semibold font-mono">{sc.producer}</span>
                  </div>
                  <div className="grid grid-cols-3 border-b border-slate-100 pb-1.5">
                    <span className="text-slate-500 font-medium">Product</span>
                    <span className="col-span-2 text-slate-800 font-semibold">{sc.product}</span>
                  </div>
                  <div className="grid grid-cols-3 border-b border-slate-100 pb-1.5">
                    <span className="text-slate-500 font-medium">Expected Policy</span>
                    <span className="col-span-2 text-slate-700 leading-normal">{sc.expectedPolicy}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="text-indigo-600 font-bold">Commission Result</span>
                    <span className="col-span-2 text-indigo-800 font-bold leading-normal font-mono">{sc.expectedCommission}</span>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex gap-3 mt-1.5">
                  <button
                    onClick={() => onStartScenario(sc.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer transition active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Run Scenario
                  </button>
                  <button
                    onClick={() => onViewJourney(sc.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-white border border-slate-250 hover:bg-slate-50 text-slate-700 text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer transition active:scale-95"
                  >
                    View Journey <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
