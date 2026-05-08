import React, { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  HeartPulse,
  Home,
  Hospital,
  Lock,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Trash2,
  User,
  X,
} from "lucide-react";
import { obtenerPaciente, estimarCopago } from "./services/api";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const planCatalog = {
  basico: {
    name: "Básico",
    coverage: 0.65,
    deductible: 10,
    description: "Cobertura esencial para consultas generales y red básica.",
  },
  premium: {
    name: "Premium",
    coverage: 0.82,
    deductible: 5,
    description: "Mayor cobertura, red preferente y menor copago en especialidades.",
  },
  vip: {
    name: "VIP",
    coverage: 0.9,
    deductible: 0,
    description: "Cobertura avanzada, red ampliada y prioridad de atención.",
  },
};

const planVisual = {
  basico: {
    badge:
      "border-[#7A3F15] bg-gradient-to-r from-[#F8D39B] via-[#C77C32] to-[#7A3F15] text-[#241205] shadow-md",
    card:
      "border-[#7A3F15] bg-gradient-to-br from-[#FFF1DC] via-[#D08A45] to-[#6B3512] text-[#241205] shadow-xl shadow-orange-200/70 dark:border-[#D08A45] dark:from-[#3B1B08] dark:via-[#9B5521] dark:to-[#1F0D03] dark:text-[#FFF1DC]",
    icon:
      "border-[#7A3F15] bg-gradient-to-br from-[#FFDDB4] via-[#C77C32] to-[#7A3F15] text-[#241205] shadow-md dark:text-[#FFF1DC]",
    text: "text-[#241205] dark:text-[#FFF1DC]",
    subtle: "text-[#3A220F] dark:text-[#FFE2BB]",
    inner:
      "border border-white/60 bg-white/45 text-[#241205] shadow-sm backdrop-blur-md dark:border-white/20 dark:bg-black/20 dark:text-[#FFF1DC]",
    ring: "ring-[#D08A45]/80 dark:ring-[#D08A45]/50",
  },
  premium: {
    badge:
      "border-[#A46A00] bg-gradient-to-r from-[#FFF7CC] via-[#F4C542] to-[#A46A00] text-[#2B1D00] shadow-md",
    card:
      "border-[#A46A00] bg-gradient-to-br from-[#FFFBE0] via-[#F4C542] to-[#B77906] text-[#2B1D00] shadow-xl shadow-yellow-200/70 dark:border-[#F4C542] dark:from-[#3B2A00] dark:via-[#B77906] dark:to-[#1F1600] dark:text-[#FFF7CC]",
    icon:
      "border-[#A46A00] bg-gradient-to-br from-[#FFF3B0] via-[#F4C542] to-[#A46A00] text-[#2B1D00] shadow-md dark:text-[#FFF7CC]",
    text: "text-[#2B1D00] dark:text-[#FFF7CC]",
    subtle: "text-[#4A3500] dark:text-[#FFECA3]",
    inner:
      "border border-white/60 bg-white/42 text-[#2B1D00] shadow-sm backdrop-blur-md dark:border-white/20 dark:bg-black/20 dark:text-[#FFF7CC]",
    ring: "ring-[#F4C542]/90 dark:ring-[#F4C542]/60",
  },
  vip: {
    badge:
      "border-[#7B8794] bg-gradient-to-r from-[#FFFFFF] via-[#D9E1EA] to-[#7B8794] text-[#0F172A] shadow-md",
    card:
      "border-[#7B8794] bg-gradient-to-br from-[#FFFFFF] via-[#DDE4EC] to-[#7B8794] text-[#0F172A] shadow-xl shadow-slate-300/70 dark:border-[#CBD5E1] dark:from-[#E5E7EB] dark:via-[#94A3B8] dark:to-[#334155] dark:text-[#0F172A]",
    icon:
      "border-[#7B8794] bg-gradient-to-br from-[#FFFFFF] via-[#E7ECF2] to-[#94A3B8] text-[#0F172A] shadow-md",
    text: "text-[#0F172A]",
    subtle: "text-[#1E293B]",
    inner:
      "border border-white/70 bg-white/50 text-[#0F172A] shadow-sm backdrop-blur-md dark:border-white/30 dark:bg-white/35",
    ring: "ring-[#CBD5E1]/90 dark:ring-[#CBD5E1]/60",
  },
};

const patientSeed = {
  id: 1,
  name: "Juan Doe",
  initials: "JD",
  email: "juan.doe@email.com",
  phone: "+593 99 123 4567",
  age: 39,
  bloodType: "O+",
  conditions: "Hipertensión arterial controlada, asma leve",
  allergies: "Penicilina, polen",
  planId: "premium",
  policy: "NX-78B-3K2L",
};

const hospitals = [
  {
    id: 1,
    name: "Hospital Central San Miguel",
    tier: "Red Preferente",
    distanceKm: 1.2,
    rating: 4.7,
    open24h: true,
    address: "Av. Principal 1204, Guayaquil",
    specialties: ["Cardiología", "Medicina General", "Emergencias", "Laboratorio"],
    baseCost: {
      Cardiología: 120,
      "Medicina General": 55,
      Emergencias: 180,
      Neurología: 130,
      Gastroenterología: 90,
      Psicología: 70,
    },
  },
  {
    id: 2,
    name: "Clínica del Corazón",
    tier: "Red Premium",
    distanceKm: 2.6,
    rating: 4.9,
    open24h: false,
    address: "Cdla. Kennedy Norte, Guayaquil",
    specialties: ["Cardiología", "Medicina General"],
    baseCost: {
      Cardiología: 150,
      "Medicina General": 70,
      Emergencias: 210,
    },
  },
  {
    id: 3,
    name: "Centro Médico Norte",
    tier: "Red Básica",
    distanceKm: 3.4,
    rating: 4.4,
    open24h: true,
    address: "Av. Francisco de Orellana, Guayaquil",
    specialties: ["Medicina General", "Gastroenterología", "Psicología", "Emergencias"],
    baseCost: {
      "Medicina General": 45,
      Gastroenterología: 80,
      Psicología: 60,
      Emergencias: 150,
    },
  },
  {
    id: 4,
    name: "NeuroCare Especialidades",
    tier: "Red Preferente",
    distanceKm: 4.1,
    rating: 4.8,
    open24h: false,
    address: "Urdesa Central, Guayaquil",
    specialties: ["Neurología", "Medicina General"],
    baseCost: {
      Neurología: 135,
      "Medicina General": 65,
    },
  },
];

const menu = [
  { id: "dashboard", label: "Inicio", icon: Home },
  { id: "chat", label: "Agente IA", icon: MessageSquare },
  { id: "cobertura", label: "Cobertura", icon: CreditCard },
  { id: "historial", label: "Historial", icon: Clock },
  { id: "citas", label: "Citas", icon: CalendarDays },
  { id: "perfil", label: "Perfil", icon: User },
  { id: "configuracion", label: "Configuración", icon: Settings },
];

function getPlanVisual(planId) {
  return planVisual[planId] || planVisual.basico;
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "NC";
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}

function adaptPatientFromApi(paciente) {
  if (!paciente) return patientSeed;

  return {
    ...patientSeed,
    ...paciente,
    initials: paciente.initials || getInitials(paciente.name),
    planId: paciente.planId || patientSeed.planId,
    policy: paciente.policy || patientSeed.policy,
  };
}

function adaptarEstimacionBackend(data) {
  const hospital = data.hospitalRecomendado || {};
  const alternativas = Array.isArray(data.alternativas) ? data.alternativas : [];

  return {
    source: data.fuente || "backend",
    symptom: data.sintoma,
    specialty: data.especialidad,
    priority: data.prioridad,
    urgency: data.urgencia,
    reason: data.motivo,
    plan: {
      name: data.paciente?.planId || "Plan",
    },
    patientName: data.paciente?.name,
    recommended: {
      id: hospital.id,
      name: hospital.name || "Hospital recomendado",
      tier: hospital.tier || "Red médica",
      distanceKm: hospital.distanceKm ?? 0,
      rating: hospital.rating ?? 4.7,
      open24h: hospital.open24h ?? true,
      address: hospital.address || "",
      specialtyCost: hospital.costoBase || 0,
      coverageRate: hospital.coberturaAplicada || 0,
      copay: hospital.copagoEstimado || data.copagoEstimado || 0,
    },
    alternatives: alternativas.map((h) => ({
      id: h.id,
      name: h.name,
      tier: h.tier,
      distanceKm: h.distanceKm,
      rating: h.rating,
      open24h: h.open24h,
      address: h.address,
      specialtyCost: h.costoBase,
      coverageRate: h.coberturaAplicada,
      copay: h.copagoEstimado,
    })),
    generatedAt: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function buildAgentAnswer(analysis) {
  return `Listo. Analicé el síntoma y crucé la información con el plan disponible.

Especialidad sugerida: ${analysis.specialty}.
Prioridad: ${analysis.priority}.
Tiempo recomendado: ${analysis.urgency}.

Hospital recomendado: ${analysis.recommended.name}.
Copago estimado: $${analysis.recommended.copay}.
Cobertura aplicada: ${Math.round(analysis.recommended.coverageRate * 100)}%.
Distancia: ${analysis.recommended.distanceKm} km.

Motivo: ${analysis.reason}`;
}

function Card({ children, className = "" }) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-900",
        className
      )}
    >
      {children}
    </section>
  );
}

function IconBox({ icon: Icon, color = "blue", className = "" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
    green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300",
    red: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300",
    yellow: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
    purple: "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300",
  };

  return (
    <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", colors[color], className)}>
      <Icon size={22} />
    </div>
  );
}

function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary:
      "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed right-5 top-5 z-[90] max-w-sm rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
      <div className="flex gap-3">
        <IconBox icon={toast.type === "danger" ? X : CheckCircle2} color={toast.type === "danger" ? "red" : "green"} className="h-9 w-9 rounded-xl" />
        <div className="flex-1">
          <b>{toast.title}</b>
          <p className="text-sm text-slate-500 dark:text-slate-400">{toast.message}</p>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

function ThemeToggle({ dark, setDark }) {
  return (
    <button
      onClick={() => setDark(!dark)}
      className="flex h-10 w-20 items-center justify-between rounded-full border border-slate-200 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
      aria-label="Cambiar tema"
    >
      <Sun size={17} className={!dark ? "text-blue-600" : "text-slate-400"} />
      <span className={cn("h-6 w-6 rounded-full bg-blue-600 transition", dark ? "translate-x-0" : "-translate-x-8 opacity-0")} />
      <Moon size={17} className={dark ? "text-blue-400" : "text-slate-400"} />
    </button>
  );
}

function Input({ label, className = "", ...props }) {
  return (
    <label className={cn("grid gap-2 text-sm font-semibold", className)}>
      {label}
      <input
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-900"
        {...props}
      />
    </label>
  );
}

function Info({ label, value }) {
  return (
    <div className="mt-4 grid gap-2 border-b border-slate-100 pb-4 last:border-b-0 dark:border-slate-800 sm:grid-cols-[160px_1fr]">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <b className="break-words text-sm">{value || "No registrado"}</b>
    </div>
  );
}

function PlanBadge({ planId, className = "" }) {
  const plan = planCatalog[planId] || planCatalog.basico;
  const visual = getPlanVisual(planId);

  return (
    <span className={cn("inline-flex items-center rounded-full border px-3 py-1 text-xs font-black uppercase tracking-wide", visual.badge, className)}>
      {plan.name}
    </span>
  );
}

function PlanSummary({ patient }) {
  const plan = planCatalog[patient.planId] || planCatalog.basico;
  const visual = getPlanVisual(patient.planId);

  return (
    <div className={cn("relative max-w-full overflow-hidden rounded-2xl border p-5 shadow-xl ring-1", visual.card, visual.ring)}>
      <div className="pointer-events-none absolute -right-8 -top-10 h-24 w-24 rounded-full bg-white/25 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-black/10 blur-2xl" />

      <div className="relative flex items-start justify-between gap-3">
        <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border", visual.icon)}>
          <ShieldCheck size={22} />
        </div>
        <PlanBadge planId={patient.planId} />
      </div>

      <p className={cn("relative mt-5 text-sm font-semibold opacity-80", visual.subtle)}>Plan registrado</p>
      <h3 className={cn("relative mt-1 break-words text-2xl font-black md:text-3xl", visual.text)}>{plan.name}</h3>
      <p className={cn("relative mt-2 text-sm leading-6", visual.subtle)}>
        {Math.round(plan.coverage * 100)}% cobertura base • póliza <span className="break-all font-semibold">{patient.policy}</span>
      </p>
    </div>
  );
}

function PlanPanel({ patient, compact = false }) {
  const plan = planCatalog[patient.planId] || planCatalog.basico;
  const visual = getPlanVisual(patient.planId);

  if (compact) {
    return (
      <div className={cn("relative max-w-full overflow-hidden rounded-2xl border p-4 shadow-lg ring-1", visual.card, visual.ring)}>
        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-black/10 blur-2xl" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0 flex items-center gap-3">
            <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border", visual.icon)}>
              <ShieldCheck size={20} />
            </div>
            <div className="min-w-0">
              <PlanBadge planId={patient.planId} className="px-2.5 py-1 text-[10px]" />
              <h4 className={cn("mt-2 max-w-[110px] truncate text-xl font-black", visual.text)}>{plan.name}</h4>
            </div>
          </div>

          <div className={cn("shrink-0 rounded-xl px-3 py-2 text-right", visual.inner)}>
            <p className="text-[10px] font-black uppercase tracking-wide opacity-70">Cobertura</p>
            <p className="text-lg font-black">{Math.round(plan.coverage * 100)}%</p>
          </div>
        </div>

        <div className="relative mt-4 grid grid-cols-2 gap-2">
          <div className={cn("rounded-xl p-3", visual.inner)}>
            <p className="text-[11px] font-semibold opacity-75">Deducible</p>
            <b className="block text-base">${plan.deductible}</b>
          </div>

          <div className={cn("rounded-xl p-3", visual.inner)}>
            <p className="text-[11px] font-semibold opacity-75">Póliza</p>
            <b className="block break-all text-sm leading-5">{patient.policy}</b>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative max-w-full overflow-hidden rounded-2xl border p-5 shadow-xl ring-1", visual.card, visual.ring)}>
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-white/25 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-black/10 blur-2xl" />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex items-center gap-3">
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border", visual.icon)}>
            <ShieldCheck size={24} />
          </div>
          <div className="min-w-0">
            <PlanBadge planId={patient.planId} />
            <h4 className={cn("mt-2 text-2xl font-black", visual.text)}>{plan.name}</h4>
          </div>
        </div>

        <div className={cn("shrink-0 rounded-2xl px-4 py-3 text-right", visual.inner)}>
          <p className="text-xs font-black uppercase tracking-wide opacity-70">Cobertura</p>
          <p className="text-2xl font-black">{Math.round(plan.coverage * 100)}%</p>
        </div>
      </div>

      <p className={cn("relative mt-4 text-sm leading-6", visual.subtle)}>{plan.description}</p>

      <div className="relative mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className={cn("rounded-xl p-3", visual.inner)}>
          <p className="text-xs font-semibold opacity-75">Deducible</p>
          <b className="text-base">${plan.deductible}</b>
        </div>

        <div className={cn("rounded-xl p-3", visual.inner)}>
          <p className="text-xs font-semibold opacity-75">Póliza</p>
          <b className="block break-all text-base">{patient.policy}</b>
        </div>
      </div>
    </div>
  );
}

function Sidebar({ active, setActive, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  return (
    <>
      {mobileOpen && <button className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all dark:border-slate-800 dark:bg-slate-950 lg:sticky lg:top-0 lg:h-screen",
          collapsed ? "lg:w-24" : "lg:w-72",
          mobileOpen ? "w-72 translate-x-0" : "w-72 -translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-5 dark:border-slate-800">
          <button className="flex items-center gap-3" onClick={() => setActive("dashboard")}>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <Activity />
            </div>
            {!collapsed && <h1 className="text-xl font-black">Nexura Care</h1>}
          </button>

          <button className="hidden rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:block" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-5">
          {menu.map((item) => {
            const Icon = item.icon;
            const selected = active === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActive(item.id);
                  setMobileOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left font-semibold transition",
                  selected && "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
                  !selected && "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                )}
              >
                <Icon size={22} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-4">
            <Card className="p-4">
              <ShieldCheck className="text-blue-600" />
              <p className="mt-3 font-bold">Datos desde Notion</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                El agente consulta la base de datos conectada para estimar cobertura, copago y hospital.
              </p>
            </Card>
          </div>
        )}
      </aside>
    </>
  );
}

function Topbar({ dark, setDark, setMobileOpen, showToast, patient }) {
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-6">
      <div className="flex items-center gap-3">
        <button className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" onClick={() => setMobileOpen(true)}>
          <Menu />
        </button>

        <div className="hidden w-[420px] items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 md:flex">
          <Search size={19} className="text-slate-400" />
          <input className="w-full bg-transparent text-sm outline-none" placeholder="Buscar síntoma, hospital, cita, póliza..." />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle dark={dark} setDark={setDark} />

        <button onClick={() => showToast("Notificaciones", "Demo lista: backend, agente y Notion conectados.")} className="relative rounded-2xl p-3 hover:bg-slate-100 dark:hover:bg-slate-800">
          <Bell />
          <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">1</span>
        </button>

        <button className="flex items-center gap-3 rounded-2xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">{patient.initials}</span>
          <span className="hidden font-bold sm:block">{patient.name}</span>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

function RightPanel({ open, setOpen, setActive, latestAnalysis, patient }) {
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 rounded-l-2xl border border-r-0 border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900 xl:block"
      >
        <ChevronLeft />
      </button>
    );
  }

  return (
    <aside className="relative hidden w-[320px] shrink-0 border-l border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-950/80 xl:block 2xl:w-[340px]">
      <button onClick={() => setOpen(false)} className="absolute -left-5 top-40 rounded-l-2xl border border-r-0 border-slate-200 bg-white p-3 shadow dark:border-slate-700 dark:bg-slate-900">
        <ChevronRight />
      </button>

      <div className="sticky top-24 grid gap-4">
        <Card className="min-w-0">
          <div className="flex gap-3">
            <IconBox icon={ShieldCheck} color="green" />
            <div className="min-w-0 flex-1">
              <h3 className="font-black">Plan activo</h3>
              <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">Póliza {patient.policy}</p>
              <div className="mt-4">
                <PlanPanel patient={patient} compact />
              </div>
            </div>
          </div>
        </Card>

        {latestAnalysis ? (
          <Card className="min-w-0">
            <div className="flex gap-3">
              <IconBox icon={Sparkles} color="yellow" />
              <div className="min-w-0">
                <h3 className="font-black">Última estimación</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {latestAnalysis.specialty} • prioridad {latestAnalysis.priority}
                </p>

                <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
                  <p className="text-sm font-bold text-blue-600">Copago estimado</p>
                  <h4 className="mt-1 text-3xl font-black">${latestAnalysis.recommended.copay}</h4>
                  <p className="mt-2 break-words text-sm text-slate-600 dark:text-slate-300">{latestAnalysis.recommended.name}</p>
                  {latestAnalysis.source === "notion" && (
                    <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      Fuente: Notion
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="min-w-0">
            <div className="flex gap-3">
              <IconBox icon={MessageSquare} color="blue" />
              <div className="min-w-0">
                <h3 className="font-black">Consulta pendiente</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Describe un síntoma para estimar copago, cobertura y hospital recomendado.
                </p>
                <Button className="mt-4 w-full" onClick={() => setActive("chat")}>
                  Abrir agente
                </Button>
              </div>
            </div>
          </Card>
        )}

        <Card>
          <h3 className="font-black">Acciones rápidas</h3>
          <div className="mt-4 grid gap-2">
            <PanelAction icon={MessageSquare} title="Consultar síntoma" text="Estimador agéntico" onClick={() => setActive("chat")} />
            <PanelAction icon={CalendarDays} title="Agendar cita" text="Después de estimar copago" onClick={() => setActive("citas")} />
            <PanelAction icon={Hospital} title="Red hospitalaria" text="Comparar costos" onClick={() => setActive("cobertura")} />
          </div>
        </Card>
      </div>
    </aside>
  );
}

function PanelAction({ icon: Icon, title, text, onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-3 rounded-2xl p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
      <IconBox icon={Icon} color="blue" />
      <span className="flex-1">
        <span className="block font-bold">{title}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">{text}</span>
      </span>
      <ChevronRight size={18} />
    </button>
  );
}

function Summary({ icon, title, value, text, color = "blue" }) {
  return (
    <Card>
      <IconBox icon={icon} color={color} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{title}</p>
      <h3 className="mt-1 text-2xl font-black">{value}</h3>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{text}</p>
    </Card>
  );
}

function Quick({ icon: Icon, title, text, onClick }) {
  return (
    <button onClick={onClick} className="rounded-2xl border border-slate-200 p-4 text-left hover:shadow-md dark:border-slate-700">
      <IconBox icon={Icon} />
      <p className="mt-3 font-black">{title}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{text}</p>
    </button>
  );
}

function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">
      <IconBox icon={Icon} />
      <h3 className="mt-4 font-black">{title}</h3>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{text}</p>
    </div>
  );
}

function Dashboard({ setActive, openModal, appointments, latestAnalysis, patient }) {
  const next = appointments[0];

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-black">Estimador agéntico de copago y cobertura</h1>
          <p className="mt-2 max-w-3xl text-slate-500 dark:text-slate-400">
            Consulta síntomas, entiende tu cobertura y elige el hospital de la red que más te conviene antes de atenderte.
          </p>
        </div>

        <Button onClick={() => setActive("chat")} className="w-full md:w-auto">
          <Sparkles size={18} />
          Consultar síntoma
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4">
        <PlanSummary patient={patient} />

        <Summary
          icon={CreditCard}
          title="Último copago"
          value={latestAnalysis ? `$${latestAnalysis.recommended.copay}` : "Sin cálculo"}
          text={latestAnalysis ? latestAnalysis.recommended.name : "Consulta un síntoma para estimar"}
          color="blue"
        />

        <Summary
          icon={Stethoscope}
          title="Especialidad"
          value={latestAnalysis ? latestAnalysis.specialty : "Pendiente"}
          text={latestAnalysis ? latestAnalysis.urgency : "El agente la detecta automáticamente"}
          color="purple"
        />

        <Summary
          icon={CalendarDays}
          title="Próxima cita"
          value={next ? next.fecha : "Sin citas"}
          text={next ? `${next.titulo} • ${next.hora}` : "Agenda después del cálculo"}
          color="yellow"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_.9fr]">
        <Card className="overflow-hidden border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
          <div className="grid items-center gap-6 md:grid-cols-[170px_1fr]">
            <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
              <span className="absolute h-full w-full animate-ping rounded-full bg-blue-400/20" />
              <button onClick={() => setActive("chat")} className="relative flex h-28 w-28 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl">
                <MessageSquare size={42} />
              </button>
            </div>

            <div>
              <h2 className="text-3xl font-black">Decide mejor antes de pagar</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                El agente cruza síntomas, póliza, red hospitalaria, costos y distancia para entregar una recomendación clara y accionable.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={() => setActive("chat")}>Iniciar consulta</Button>
                <Button variant="secondary" onClick={() => setActive("cobertura")}>
                  Ver red hospitalaria
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-black">Hospital recomendado</h3>
          {latestAnalysis ? (
            <HospitalRecommendation analysis={latestAnalysis} compact />
          ) : (
            <EmptyState icon={Hospital} title="Sin recomendación aún" text="Haz una consulta en el agente para obtener hospital y copago." />
          )}
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex justify-between">
            <h3 className="font-black">Citas próximas</h3>
            <button onClick={() => setActive("citas")} className="font-bold text-blue-600">
              Ver todas
            </button>
          </div>

          <div className="grid gap-3">
            {appointments.length ? appointments.slice(0, 3).map((cita) => <CitaRow key={cita.id} cita={cita} />) : <p className="text-slate-500">Aún no tienes citas agendadas.</p>}
          </div>
        </Card>

        <Card>
          <h3 className="font-black">Atajos principales</h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Quick icon={MessageSquare} title="Agente IA" text="Síntoma + copago" onClick={() => setActive("chat")} />
            <Quick icon={CalendarDays} title="Agendar cita" text="Reservar atención" onClick={openModal} />
            <Quick icon={Hospital} title="Red hospitalaria" text="Comparar costos" onClick={() => setActive("cobertura")} />
            <Quick icon={FileText} title="Historial" text="Consultas guardadas" onClick={() => setActive("historial")} />
          </div>
        </Card>
      </div>
    </main>
  );
}

function HospitalRecommendation({ analysis, compact = false }) {
  const h = analysis.recommended;

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-4">
        <IconBox icon={Hospital} color="blue" />

        <div className="flex-1">
          <h3 className="text-xl font-black">{h.name}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {h.tier} • {h.distanceKm} km • ★ {h.rating} {h.open24h ? "• 24/7" : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label="Copago" value={`$${h.copay}`} />
        <Metric label="Cobertura" value={`${Math.round(h.coverageRate * 100)}%`} />
        <Metric label="Costo base" value={`$${h.specialtyCost}`} />
      </div>

      {!compact && (
        <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <b>Razón del agente:</b> {analysis.reason} Se recomienda este hospital porque combina menor copago estimado, cercanía y disponibilidad dentro de la red.
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-black">{value}</p>
    </div>
  );
}

function Chat({ setActive, chatMessages, setChatMessages, addHistory, setLatestAnalysis, showToast, openModal }) {
  const [message, setMessage] = useState("");
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const quickSymptoms = [
    "ACCIDENTE FATAL Y PERDIO UN BRAZO",
    "Tengo dolor en el pecho y falta de aire",
    "Tengo dolor de cabeza fuerte",
    "Tengo fiebre y tos",
    "Tengo dolor de estómago y náuseas",
  ];

  const send = async (customText) => {
    const text = (customText || message).trim();
    if (!text || loading) return;

    try {
      setLoading(true);
      const dataBackend = await estimarCopago(1, text);
      const analysis = adaptarEstimacionBackend(dataBackend);

      const userMsg = {
        id: Date.now(),
        role: "user",
        text,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      const botMsg = {
        id: Date.now() + 1,
        role: "ai",
        text: buildAgentAnswer(analysis),
        time: analysis.generatedAt,
        analysis,
      };

      setChatMessages((prev) => [...prev, userMsg, botMsg]);
      setCurrentAnalysis(analysis);
      setLatestAnalysis(analysis);
      setMessage("");

      addHistory(
        "Estimación de copago",
        `${analysis.specialty} • ${analysis.recommended.name} • copago $${analysis.recommended.copay}`,
        MessageSquare
      );
    } catch (error) {
      console.error("Error al consultar el backend:", error);
      showToast(
        "Error de conexión",
        "No se pudo consultar el backend. Verifica que la API esté corriendo en localhost:4000.",
        "danger"
      );
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setChatMessages([
      {
        id: 1,
        role: "ai",
        text: "Hola. Soy el agente de copago y cobertura. Describe un síntoma y estimaré especialidad, copago y hospital recomendado.",
        time: "10:20 AM",
      },
    ]);
    setCurrentAnalysis(null);
    showToast("Chat reiniciado", "La conversación fue limpiada.");
  };

  const visibleAnalysis = currentAnalysis || chatMessages.find((m) => m.analysis)?.analysis;

  return (
    <main className="grid min-h-[calc(100vh-80px)] grid-rows-[auto_1fr_auto] p-4 sm:p-6 lg:p-8">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black leading-tight sm:text-3xl">Estimador agéntico de copago</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
              Describe un síntoma. El agente sugiere especialidad, cruza el plan y recomienda el hospital más conveniente.
            </p>
          </div>

          <Button variant="secondary" className="shrink-0 px-3 py-2 text-xs sm:px-4 sm:py-3 sm:text-sm" onClick={clearChat}>
            Limpiar chat
          </Button>
        </div>

        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 sm:mt-6 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 xl:grid-cols-5">
          {quickSymptoms.map((x) => (
            <button
              key={x}
              onClick={() => send(x)}
              className="min-w-[210px] rounded-2xl border border-slate-200 bg-white p-3 text-left hover:shadow-md dark:border-slate-700 dark:bg-slate-900 sm:min-w-0 sm:p-4"
            >
              <IconBox
                icon={x.includes("pecho") ? HeartPulse : x.includes("cabeza") ? Activity : x.includes("fiebre") ? Bell : Stethoscope}
                className="h-9 w-9 rounded-xl sm:h-11 sm:w-11 sm:rounded-2xl"
              />
              <p className="mt-2 text-sm font-black leading-tight sm:mt-3 sm:text-base">{x.replace("Tengo ", "")}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">Tocar para calcular</p>
            </button>
          ))}
        </div>
      </div>

      <Card className="mt-4 overflow-y-auto sm:mt-6">
        <div className="space-y-4">
          {chatMessages.map((m) => (
            <Bubble key={m.id} ai={m.role === "ai"} time={m.time} analysis={m.analysis}>
              {m.text}
            </Bubble>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                Consultando backend y Notion...
              </div>
            </div>
          )}
        </div>

        {visibleAnalysis && (
          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_.85fr]">
            <Card className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-black">Resultado de cobertura</h3>
                {visibleAnalysis.source === "notion" && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    Notion
                  </span>
                )}
              </div>
              <HospitalRecommendation analysis={visibleAnalysis} />
            </Card>

            <Card>
              <h3 className="font-black">Alternativas de la red</h3>

              <div className="mt-4 grid gap-3">
                {visibleAnalysis.alternatives.slice(0, 3).map((h) => (
                  <div key={h.id} className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
                    <div className="flex justify-between gap-3">
                      <b>{h.name}</b>
                      <span className="font-black text-blue-600">${h.copay}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {h.distanceKm} km • ★ {h.rating} • {h.tier}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button onClick={openModal}>
                  <CalendarDays size={18} />
                  Agendar cita
                </Button>
                <Button variant="secondary" onClick={() => setActive("cobertura")}>
                  Ver red
                </Button>
              </div>
            </Card>
          </div>
        )}
      </Card>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
      >
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1 bg-transparent outline-none"
          placeholder="Ej: tengo dolor en el pecho desde ayer..."
        />
        <Button disabled={loading}>
          <Send size={18} />
        </Button>
      </form>
    </main>
  );
}

function Bubble({ children, ai, time, analysis }) {
  return (
    <div className={cn("flex", ai ? "justify-start" : "justify-end")}>
      <div className={cn("max-w-3xl whitespace-pre-line rounded-2xl p-4 text-sm leading-6", ai ? "bg-slate-50 dark:bg-slate-800" : "bg-blue-50 dark:bg-blue-950")}>
        <p>{children}</p>
        {analysis && (
          <p className="mt-3 rounded-xl bg-white/70 px-3 py-2 text-xs font-bold text-blue-700 dark:bg-slate-900/70 dark:text-blue-300">
            Resultado guardado en historial.
          </p>
        )}
        <p className="mt-2 text-xs text-slate-400">{time}</p>
      </div>
    </div>
  );
}

function CoveragePage({ patient, latestAnalysis }) {
  const plan = planCatalog[patient.planId] || planCatalog.basico;

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-3xl font-black">Cobertura y red hospitalaria</h1>
        <p className="mt-2 max-w-3xl text-slate-500 dark:text-slate-400">
          Compara hospitales de la red por especialidad, costo base, cobertura aplicada y copago estimado según la póliza registrada.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <PlanSummary patient={patient} />
        <Summary icon={CreditCard} title="Cobertura base" value={`${Math.round(plan.coverage * 100)}%`} text={`Deducible base $${plan.deductible}`} color="blue" />
        <Summary icon={Hospital} title="Hospitales en red" value={hospitals.length} text="Centros disponibles para atención" color="purple" />
      </div>

      {latestAnalysis && (
        <Card className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
          <h3 className="mb-4 font-black">Recomendación calculada</h3>
          <HospitalRecommendation analysis={latestAnalysis} />
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {hospitals.map((h) => (
          <Card key={h.id}>
            <div className="flex items-start gap-4">
              <IconBox icon={Hospital} color="blue" />
              <div className="flex-1">
                <h3 className="text-xl font-black">{h.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {h.tier} • {h.distanceKm} km • ★ {h.rating} {h.open24h ? "• Abierto 24/7" : ""}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{h.address}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {h.specialties.map((s) => (
                <span key={s} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {s}
                </span>
              ))}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {Object.entries(h.baseCost)
                .slice(0, 4)
                .map(([specialty, cost]) => {
                  const copay = Math.max(0, Math.round(cost * (1 - plan.coverage) + plan.deductible));
                  return (
                    <div key={specialty} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                      <b>{specialty}</b>
                      <p className="text-slate-500 dark:text-slate-400">
                        Costo ${cost} • Copago aprox. ${copay}
                      </p>
                    </div>
                  );
                })}
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

function HistoryPage({ history, clearHistory }) {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-black">Historial del agente</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Consultas realizadas, estimaciones generadas y citas agendadas.</p>
        </div>
        <Button variant="secondary" onClick={clearHistory}>
          Limpiar historial
        </Button>
      </div>

      <Card>
        <div className="mb-5 flex flex-wrap gap-3">
          <Button variant="secondary">Consultas IA</Button>
          <Button variant="secondary">Citas</Button>
          <Button variant="secondary">Cobertura</Button>
        </div>

        <div className="grid gap-3">
          {history.length === 0 ? (
            <p className="text-slate-500">No hay actividad registrada.</p>
          ) : (
            history.map((item) => {
              const Icon = item.icon || Clock;
              return (
                <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                  <IconBox icon={Icon} color="blue" />
                  <div className="flex-1">
                    <p className="font-black">{item.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.text}</p>
                  </div>
                  <span className="text-sm text-slate-400">{item.date}</span>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </main>
  );
}

function AppointmentsPage({ openModal, appointments, cancelAppointment }) {
  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-black">Citas médicas</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Agenda atención después de conocer especialidad, cobertura y copago estimado.</p>
        </div>

        <Button onClick={openModal}>
          <CalendarDays size={18} />
          Agendar cita
        </Button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[330px_1fr]">
        <Card>
          <div className="mb-5 flex justify-between">
            <ChevronLeft />
            <h3 className="font-black">Mayo 2026</h3>
            <ChevronRight />
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-sm">
            {"LUN MAR MIÉ JUE VIE SÁB DOM".split(" ").map((d) => (
              <b key={d} className="text-xs text-slate-500">
                {d}
              </b>
            ))}

            {Array.from({ length: 35 }).map((_, i) => {
              const day = i < 3 ? 28 + i : i - 2;
              return (
                <button key={i} className={cn("aspect-square rounded-xl font-semibold hover:bg-slate-100 dark:hover:bg-slate-800", day === 24 && "bg-blue-600 text-white hover:bg-blue-600")}>
                  {day}
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 font-black">Próximas citas</h3>
          <div className="grid gap-3">
            {appointments.length === 0 ? <p className="text-slate-500">No tienes citas agendadas.</p> : appointments.map((cita) => <CitaRow key={cita.id} cita={cita} onCancel={cancelAppointment} />)}
          </div>
        </Card>
      </div>
    </main>
  );
}

function CitaRow({ cita, onCancel }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
      <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950">
        <b>{cita.dia}</b>
        <span className="text-xs font-bold">{cita.mes}</span>
      </div>

      <div className="flex-1">
        <p className="font-black">{cita.titulo}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {cita.doctor} • {cita.lugar}
        </p>
        <p className="text-xs text-slate-400"> {cita.modalidad} • Copago estimado {cita.copay ? `$${cita.copay}` : "pendiente"} </p>
      </div>

      <div className="text-right text-sm">
        <p className="font-bold">{cita.hora}</p>
        <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-bold text-green-600 dark:bg-green-950">{cita.estado}</span>
      </div>

      {onCancel && (
        <button onClick={() => onCancel(cita.id)} className="rounded-xl p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950">
          <Trash2 size={18} />
        </button>
      )}
    </div>
  );
}

function ProfilePage({ patient, setPatient, showToast }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(patient);

  const save = () => {
    setPatient({ ...draft, initials: getInitials(draft.name) });
    setEditing(false);
    showToast("Perfil actualizado", "Tus datos fueron guardados localmente para la demo.");
  };

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-3xl font-black">Perfil del paciente</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Datos clínicos y póliza usados para calcular cobertura y copago.</p>
      </div>

      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-black text-white">{patient.initials}</div>
          <div>
            <h2 className="text-2xl font-black">{patient.name}</h2>
            <p className="text-slate-500 dark:text-slate-400">
              {patient.email} • {patient.phone}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {patient.age} años • Sangre {patient.bloodType} • Póliza {patient.policy}
            </p>
          </div>
        </div>

        <Button variant="secondary" onClick={() => setEditing(!editing)}>
          {editing ? "Cancelar edición" : "Editar datos"}
        </Button>
      </Card>

      {editing && (
        <Card>
          <h3 className="font-black">Editar datos personales</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Input label="Nombre" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <Input label="Correo" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            <Input label="Teléfono" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
            <Input label="Tipo de sangre" value={draft.bloodType} onChange={(e) => setDraft({ ...draft, bloodType: e.target.value })} />

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-800">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Plan del seguro</span>
              <p className="mt-1 font-black">{planCatalog[patient.planId]?.name || "Plan"}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Este dato viene desde la póliza/base de datos y no lo modifica el paciente.</p>
            </div>
          </div>

          <Button className="mt-4" onClick={save}>
            Guardar cambios
          </Button>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="font-black">Datos médicos</h3>
          <Info label="Nombre" value={patient.name} />
          <Info label="Edad" value={`${patient.age} años`} />
          <Info label="Tipo de sangre" value={patient.bloodType} />
          <Info label="Condiciones" value={patient.conditions} />
          <Info label="Alergias" value={patient.allergies} />
        </Card>

        <Card>
          <h3 className="font-black">Póliza y cobertura</h3>
          <div className="mt-4">
            <PlanPanel patient={patient} />
          </div>
        </Card>

        <Card>
          <h3 className="font-black">Métodos de pago</h3>
          <Payment title="Visa terminada en 4242" />
          <Payment title="Mastercard terminada en 8888" />
          <Button variant="secondary" className="mt-4" onClick={() => showToast("Pago", "Flujo listo para integración futura.")}>
            Agregar método de pago
          </Button>
        </Card>

        <Card>
          <h3 className="font-black">Información de integración</h3>
          <Info label="Backend" value="Express API en localhost:4000" />
          <Info label="Base" value="Notion conectado desde el backend" />
          <Info label="Agente" value="Estimador de especialidad, cobertura, copago y hospital recomendado" />
        </Card>
      </div>
    </main>
  );
}

function Payment({ title }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
      <IconBox icon={CreditCard} />
      <p className="font-semibold">{title}</p>
    </div>
  );
}

function SettingsPage({ dark, setDark, settings, setSettings, showToast }) {
  const toggle = (key) => setSettings((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <main className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-3xl font-black">Configuración</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Preferencias visuales y opciones de demo del estimador.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="font-black">Apariencia</h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button onClick={() => setDark(false)} className={cn("rounded-2xl border p-5 text-left dark:border-slate-700", !dark && "border-blue-500 bg-blue-50 dark:bg-blue-950")}>
              <Sun className="text-blue-600" />
              <p className="mt-3 font-black">Modo claro</p>
            </button>

            <button onClick={() => setDark(true)} className={cn("rounded-2xl border p-5 text-left dark:border-slate-700", dark && "border-blue-500 bg-blue-50 dark:bg-blue-950")}>
              <Moon className="text-blue-600" />
              <p className="mt-3 font-black">Modo oscuro</p>
            </button>
          </div>
        </Card>

        <Card>
          <h3 className="font-black">Notificaciones</h3>
          <Setting title="Notificaciones por email" value={settings.email} onChange={() => toggle("email")} />
          <Setting title="Alertas visuales de consulta" value={settings.push} onChange={() => toggle("push")} />
          <Setting title="Recordatorios de citas" value={settings.reminders} onChange={() => toggle("reminders")} />
        </Card>

        <Card>
          <h3 className="font-black">Privacidad</h3>
          <Setting title="Guardar historial de consultas" value={settings.saveHistory} onChange={() => toggle("saveHistory")} />
          <Setting title="Mostrar datos del paciente en dashboard" value={settings.historyVisible} onChange={() => toggle("historyVisible")} />
        </Card>

        <Card>
          <h3 className="font-black">Seguridad del prototipo</h3>
          <PanelAction icon={Lock} title="Variables protegidas" text="El token de Notion vive en el backend" onClick={() => showToast("Correcto", "El token no se expone en React.")} />
          <PanelAction icon={ShieldCheck} title="Arquitectura segura" text="React → Express → Notion" onClick={() => showToast("Arquitectura", "La conexión se realiza mediante API intermedia.")} />
        </Card>
      </div>

      <Button onClick={() => showToast("Configuración guardada", "Tus preferencias fueron actualizadas.")}>Guardar cambios</Button>
    </main>
  );
}

function Setting({ title, value, onChange }) {
  return (
    <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <p className="font-semibold">{title}</p>
      <button onClick={onChange} className={cn("relative h-7 w-12 rounded-full transition", value ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700")}>
        <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white transition", value ? "left-6" : "left-1")} />
      </button>
    </div>
  );
}

function AppointmentModal({ open, onClose, onCreate, latestAnalysis }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    specialty: "Cardiología",
    reason: "Control médico",
    priority: "Normal",
    mode: "Presencial",
    day: "24",
    month: "MAY",
    date: "24 mayo 2026",
    time: "10:30 AM",
  });

  useEffect(() => {
    if (open) {
      setForm({
        specialty: latestAnalysis?.specialty || "Cardiología",
        reason: latestAnalysis?.symptom || "Control médico",
        priority: latestAnalysis?.priority || "Normal",
        mode: "Presencial",
        day: "24",
        month: "MAY",
        date: "24 mayo 2026",
        time: "10:30 AM",
      });
    }
  }, [open, latestAnalysis]);

  if (!open) return null;

  const selectedHospital = latestAnalysis?.recommended || hospitals[0];

  const submit = () => {
    onCreate({
      id: Date.now(),
      dia: form.day,
      mes: form.month,
      fecha: form.date,
      titulo: form.specialty,
      doctor: form.specialty === "Cardiología" ? "Dra. Laura Méndez" : form.specialty === "Neurología" ? "Dr. Andrés Molina" : "Dr. Carlos Rivera",
      lugar: selectedHospital.name,
      hora: form.time,
      estado: "Confirmada",
      modalidad: form.mode,
      motivo: form.reason,
      copay: latestAnalysis?.recommended?.copay,
    });

    setStep(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex h-[100dvh] w-full flex-col bg-white shadow-2xl dark:bg-slate-950 sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-black">Agendar nueva cita</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">La cita toma la especialidad y hospital recomendados por el agente.</p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 border-b border-slate-200 p-4 text-center text-sm dark:border-slate-800">
          {["Motivo", "Fecha y hora", "Confirmación"].map((label, index) => (
            <button key={label} onClick={() => setStep(index + 1)} className={cn("rounded-xl px-2 py-3 font-bold", step === index + 1 ? "bg-blue-50 text-blue-600 dark:bg-blue-950" : "text-slate-400")}>
              {index + 1}. {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {step === 1 && <ModalStep1 form={form} setForm={setForm} />}
          {step === 2 && <ModalStep2 form={form} setForm={setForm} latestAnalysis={latestAnalysis} selectedHospital={selectedHospital} />}
          {step === 3 && <ModalStep3 form={form} latestAnalysis={latestAnalysis} selectedHospital={selectedHospital} />}
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-slate-200 p-5 dark:border-slate-800">
          <Button variant="secondary" onClick={() => (step === 1 ? onClose() : setStep(step - 1))}>
            {step === 1 ? "Cancelar" : "Atrás"}
          </Button>
          <Button onClick={() => (step === 3 ? submit() : setStep(step + 1))}>{step === 3 ? "Confirmar cita" : "Continuar"}</Button>
        </div>
      </div>
    </div>
  );
}

function ModalStep1({ form, setForm }) {
  const specialties = ["Cardiología", "Medicina General", "Neurología", "Gastroenterología", "Psicología", "Traumatología"];

  return (
    <div className="space-y-5">
      <div>
        <label className="font-black">Especialidad sugerida</label>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {specialties.map((x) => (
            <button
              key={x}
              onClick={() => setForm({ ...form, specialty: x })}
              className={cn("rounded-2xl border p-4 text-center font-semibold dark:border-slate-700", form.specialty === x && "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950")}
            >
              {x}
            </button>
          ))}
        </div>
      </div>

      <label className="grid gap-2 font-black">
        Motivo
        <textarea
          className="min-h-28 rounded-2xl border border-slate-200 bg-white p-4 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
        />
      </label>
    </div>
  );
}

function ModalStep2({ form, setForm, latestAnalysis, selectedHospital }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_230px]">
      <div className="space-y-5">
        <div>
          <label className="font-black">Modalidad</label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {["Presencial", "Virtual"].map((m) => (
              <button key={m} onClick={() => setForm({ ...form, mode: m })} className={cn("rounded-2xl border p-4 font-bold dark:border-slate-700", form.mode === m && "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950")}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <Card className="p-4">
          <div className="mb-4 flex justify-between">
            <ChevronLeft />
            <b>Mayo 2026</b>
            <ChevronRight />
          </div>
          <div className="grid grid-cols-7 gap-2 text-center">
            {[21, 22, 23, 24, 25, 26, 27].map((d) => (
              <button key={d} onClick={() => setForm({ ...form, day: String(d), date: `${d} mayo 2026` })} className={cn("rounded-xl py-3 font-bold", Number(form.day) === d ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}>
                {d}
              </button>
            ))}
          </div>
        </Card>

        <div>
          <label className="font-black">Horarios disponibles</label>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {["09:00 AM", "10:30 AM", "02:00 PM", "04:30 PM"].map((hora) => (
              <button key={hora} onClick={() => setForm({ ...form, time: hora })} className={cn("rounded-xl border px-4 py-3 font-bold dark:border-slate-700", form.time === hora && "border-blue-600 bg-blue-600 text-white")}>
                {hora}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card className="h-fit">
        <h3 className="font-black">Resumen</h3>
        <Info label="Fecha" value={form.date} />
        <Info label="Hora" value={form.time} />
        <Info label="Hospital" value={selectedHospital.name} />
        <Info label="Copago" value={latestAnalysis ? `$${latestAnalysis.recommended.copay}` : "Por calcular"} />
      </Card>
    </div>
  );
}

function ModalStep3({ form, latestAnalysis, selectedHospital }) {
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-950">
        <ShieldCheck size={34} />
      </div>

      <h3 className="mt-4 text-2xl font-black">Confirma tu cita</h3>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Revisa los datos antes de confirmar.</p>

      <Card className="mt-6 text-left">
        <Info label="Especialidad" value={form.specialty} />
        <Info label="Fecha" value={form.date} />
        <Info label="Hora" value={form.time} />
        <Info label="Modalidad" value={form.mode} />
        <Info label="Hospital" value={selectedHospital.name} />
        <Info label="Copago estimado" value={latestAnalysis ? `$${latestAnalysis.recommended.copay}` : "Pendiente"} />
        <Info label="Motivo" value={form.reason} />
      </Card>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [patient, setPatient] = useState(patientSeed);
  const [appointments, setAppointments] = useState([]);
  const [latestAnalysis, setLatestAnalysis] = useState(null);

  const [settings, setSettings] = useState({
    email: true,
    push: true,
    reminders: true,
    historyVisible: true,
    saveHistory: true,
  });

  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      role: "ai",
      text: "Hola. Soy el agente de copago y cobertura. Describe un síntoma y estimaré especialidad, copago y hospital recomendado.",
      time: "10:20 AM",
    },
  ]);

  const [history, setHistory] = useState([
    {
      id: 1,
      title: "Sistema listo",
      text: "Frontend conectado al backend. El backend consulta la base de datos de Notion.",
      date: "Hoy",
      icon: User,
    },
  ]);

  useEffect(() => {
    async function cargarPaciente() {
      try {
        const data = await obtenerPaciente(1);
        setPatient(adaptPatientFromApi(data.paciente));
      } catch (error) {
        console.warn("No se pudo cargar paciente desde backend. Se usará demo local.", error.message);
      }
    }

    cargarPaciente();
  }, []);

  const showToast = (title, message, type = "success") => {
    setToast({ title, message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const addHistory = (title, text, icon = Clock) => {
    setHistory((prev) => [{ id: Date.now(), title, text, date: new Date().toLocaleDateString(), icon }, ...prev]);
  };

  const createAppointment = (appointment) => {
    setAppointments((prev) => [appointment, ...prev]);
    addHistory("Cita agendada", `${appointment.titulo} en ${appointment.lugar} para ${appointment.fecha} a las ${appointment.hora}.`, CalendarDays);
    showToast("Cita agendada", "La cita fue agregada al calendario.");
  };

  const cancelAppointment = (id) => {
    const appointment = appointments.find((a) => a.id === id);
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    addHistory("Cita cancelada", appointment ? `${appointment.titulo} del ${appointment.fecha} fue cancelada.` : "Cita cancelada.", CalendarDays);
    showToast("Cita cancelada", "La cita fue eliminada de tu agenda.", "danger");
  };

  const pages = {
    dashboard: <Dashboard setActive={setActive} openModal={() => setModal(true)} appointments={appointments} latestAnalysis={latestAnalysis} patient={patient} />,
    chat: (
      <Chat
        setActive={setActive}
        chatMessages={chatMessages}
        setChatMessages={setChatMessages}
        addHistory={addHistory}
        setLatestAnalysis={setLatestAnalysis}
        showToast={showToast}
        openModal={() => setModal(true)}
      />
    ),
    historial: (
      <HistoryPage
        history={history}
        clearHistory={() => {
          setHistory([]);
          showToast("Historial limpio", "Se eliminaron los eventos de la demo.");
        }}
      />
    ),
    citas: <AppointmentsPage openModal={() => setModal(true)} appointments={appointments} cancelAppointment={cancelAppointment} />,
    perfil: <ProfilePage patient={patient} setPatient={setPatient} showToast={showToast} />,
    configuracion: <SettingsPage dark={dark} setDark={setDark} settings={settings} setSettings={setSettings} showToast={showToast} />,
    cobertura: <CoveragePage patient={patient} latestAnalysis={latestAnalysis} />,
  };

  return (
    <div className={cn(dark && "dark")}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Toast toast={toast} onClose={() => setToast(null)} />

        <div className="flex min-h-screen">
          <Sidebar active={active} setActive={setActive} collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

          <div className="min-w-0 flex-1">
            <Topbar dark={dark} setDark={setDark} setMobileOpen={setMobileOpen} showToast={showToast} patient={patient} />

            <div className="flex min-w-0">
              <div className="min-w-0 flex-1 overflow-hidden">{pages[active]}</div>
              <RightPanel open={rightOpen} setOpen={setRightOpen} setActive={setActive} latestAnalysis={latestAnalysis} patient={patient} />
            </div>
          </div>
        </div>

        <AppointmentModal open={modal} onClose={() => setModal(false)} onCreate={createAppointment} latestAnalysis={latestAnalysis} />
      </div>
    </div>
  );
}
