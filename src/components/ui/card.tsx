import React from "react";
import { LucideIcon } from "lucide-react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
}

export function Card({
  children,
  className = "",
  highlight = false,
}: CardProps) {
  return (
    <div
      className={`rounded-2xl p-5 transition-colors ${
        highlight ? "qiuex-card-violet" : "qiuex-card"
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  trend?: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export function StatCard({
  label,
  value,
  sublabel,
  trend,
  icon: Icon,
  highlight = false,
}: StatCardProps) {
  return (
    <Card highlight={highlight} className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {value}
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/10 text-violet-300">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(sublabel || trend) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {sublabel && <span className="text-slate-400">{sublabel}</span>}
          {trend && (
            <span className="rounded-md bg-violet-500/15 px-2 py-0.5 font-medium text-violet-300">
              {trend}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function SectionHeader({
  title,
  description,
  actions,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
