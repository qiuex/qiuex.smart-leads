"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import {
  ADMIN_NAV_ITEM,
  AGENT_NAV_ITEMS,
  type NavItem,
} from "@/components/layout/nav-config";
import { DemoBanner } from "@/components/ui/demo-banner";
import { useWorkspace } from "@/context/workspace-context";

function SidebarNavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
        active
          ? "bg-gradient-to-r from-violet-600/25 via-purple-600/15 to-transparent text-white border border-violet-500/35 shadow-sm"
          : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
      }`}
    >
      <span className="flex items-center gap-3">
        <Icon
          className={`h-4 w-4 transition-colors ${
            active
              ? "text-violet-400"
              : "text-slate-500 group-hover:text-violet-300"
          }`}
        />
        <span>{item.label}</span>
      </span>
      {item.badge && (
        <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-300">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { agent } = useWorkspace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div className="space-y-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-1"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600 shadow-lg shadow-violet-600/30">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-white">
                QIUEX
              </span>
              <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300">
                DEMO
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400">
              Smart Leads SaaS
            </p>
          </div>
        </Link>

        {/* Agent Navigation */}
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Espacio del Agente
          </p>
          {AGENT_NAV_ITEMS.map((item) => (
            <SidebarNavLink
              key={item.href}
              item={item}
              active={isRouteActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        {/* Future Admin Panel Section */}
        <div className="space-y-1 border-t border-white/10 pt-4">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Plataforma QIUEX
          </p>
          <SidebarNavLink
            item={ADMIN_NAV_ITEM}
            active={isRouteActive(ADMIN_NAV_ITEM.href)}
            onNavigate={onNavigate}
          />
        </div>
      </div>

      {/* Agent Profile Card */}
      <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-bold text-white">
            {agent.avatarInitials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {agent.fullName}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {agent.agencyName}
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between border-t border-white/5 pt-2 text-[11px]">
          <span className="text-slate-400">Plan {agent.subscriptionTier.toUpperCase()}</span>
          <span className="text-emerald-400">Datos privados</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="qiuex-bg-mesh flex min-h-screen text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#08080e]/90 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent()}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-white/10 bg-[#090910]">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="h-full overflow-y-auto">
              {sidebarContent(() => setMobileMenuOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#07070c]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú de navegación"
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs text-slate-400">
                Sesión de agente aislada ·{" "}
                <span className="font-medium text-violet-300">
                  {agent.fullName}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              Datos Demo Locales
            </span>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <DemoBanner />
          {children}
        </main>
      </div>
    </div>
  );
}
