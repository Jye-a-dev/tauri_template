import { useEffect, useState, type FormEvent } from 'react';
import { Activity, Cpu, Send, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatErrorMessage, loadRuntimeSummary, sendCorePing } from '../services/example.service';
import type { AppInfo, PingResponse, PingStreamEvent } from '../types/example.types';

export function ExamplePanel() {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [message, setMessage] = useState('Hello from React + Zod');
  const [events, setEvents] = useState<PingStreamEvent[]>([]);
  const [response, setResponse] = useState<PingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let active = true;
    loadRuntimeSummary()
      .then((info) => {
        if (active) setAppInfo(info);
      })
      .catch((err: unknown) => {
        if (active) setError(formatErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEvents([]);
    setResponse(null);
    setIsSending(true);

    try {
      const result = await sendCorePing(message, (evt) => {
        setEvents((prev) => [...prev, evt]);
      });
      setResponse(result);
    } catch (err: unknown) {
      setError(formatErrorMessage(err));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
      <header className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Tauri v2 Rust Core Bridge</h1>
            <p className="text-xs text-slate-400">
              End-to-end typed IPC (Zod + Serde + Validator + Channel)
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Strict IPC
        </span>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <InfoTile label="App" value={appInfo?.name ?? '—'} />
        <InfoTile label="Version" value={appInfo?.version ?? '—'} />
        <InfoTile label="Tauri" value={appInfo?.tauriVersion ?? '—'} />
        <InfoTile
          label="Env / OS"
          value={appInfo ? `${appInfo.appEnv} / ${appInfo.platform}` : '—'}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-xs font-medium tracking-wide text-slate-400 uppercase">
          Ping Rust Core
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter message (1–120 chars)"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSending}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50',
            )}
          >
            <Send className="h-4 w-4" />
            {isSending ? 'Sending...' : 'Ping'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {(events.length > 0 || response) && (
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Activity className="h-4 w-4 text-sky-400" />
            IPC Channel & Response
          </div>
          {events.length > 0 && (
            <ul className="space-y-1 text-xs text-slate-400">
              {events.map((evt, idx) => (
                <li key={`${evt.stage}-${idx}`} className="flex justify-between">
                  <span>stage: {evt.stage}</span>
                  <span>{evt.progress}%</span>
                </li>
              ))}
            </ul>
          )}
          {response && (
            <div className="border-t border-slate-800 pt-2 text-sm text-emerald-300">
              {response.echo} ({response.receivedLen} chars, status: {response.status})
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2.5">
      <div className="text-[11px] font-medium text-slate-500 uppercase">{label}</div>
      <div className="mt-0.5 truncate text-sm font-medium text-slate-200">{value}</div>
    </div>
  );
}
