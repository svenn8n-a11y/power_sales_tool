import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BarChart3, Users, Repeat, AlertTriangle } from 'lucide-react'

interface TrackingRow {
    user_id: string
    email: string | null
    level: number | null
    xp: number | null
    pp: number | null
    current_streak: number | null
    lessons_completed: number | null
    lessons_gold: number | null
    total_runs: number | null
    total_correct: number | null
    total_incorrect: number | null
    accuracy: number | null
    last_activity: string | null
}

function formatDate(value: string | null) {
    if (!value) return '—'
    try {
        return new Date(value).toLocaleString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    } catch {
        return '—'
    }
}

export default async function TrackingPage() {
    const supabase = await createClient()

    // 1. Security Check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const isAdmin = profile?.role === 'admin' || user.email === 'sven.n8n@gmail.com'
    if (!isAdmin) {
        return redirect('/dashboard')
    }

    // 2. RPC: aggregiertes Tracking ueber die SECURITY DEFINER Funktion
    const { data, error } = await supabase.rpc('get_user_tracking')
    const rows: TrackingRow[] = (data as TrackingRow[]) || []

    const totalUsers = rows.length
    const totalRuns = rows.reduce((sum, r) => sum + (r.total_runs || 0), 0)

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-8">
            <header className="mb-8">
                <Link href="/admin" className="text-sm text-zinc-500 hover:text-indigo-600 flex items-center gap-2 mb-4">
                    <ArrowLeft className="w-4 h-4" /> Zurück zum Cockpit
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                        <BarChart3 className="text-indigo-600" />
                        Lern-Tracking
                    </h1>
                    <p className="text-zinc-500">Fortschritt, Wiederholungen und Genauigkeit pro Nutzer.</p>
                </div>
            </header>

            {error ? (
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-2xl p-6 flex items-start gap-4">
                    <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-bold mb-1">Tracking-Daten konnten nicht geladen werden.</p>
                        <p className="text-sm">
                            Vermutlich ist die Datenbank-Funktion noch nicht angelegt. Bitte führen Sie
                            das SQL-Skript <span className="font-mono">24_get_user_tracking.sql</span> in
                            Supabase aus.
                        </p>
                        <p className="text-xs font-mono mt-3 opacity-70">{error.message}</p>
                    </div>
                </div>
            ) : (
                <>
                    {/* KPI Kacheln */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-500 font-bold uppercase">Nutzer gesamt</p>
                                    <p className="text-3xl font-bold">{totalUsers}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                                    <Repeat className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-500 font-bold uppercase">Wiederholungen gesamt</p>
                                    <p className="text-3xl font-bold">{totalRuns}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabelle */}
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
                                <tr>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">Nutzer</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">Level</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">XP</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">PP</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">Lektionen bestanden</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">davon Gold</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">Wiederholungen</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">Genauigkeit</th>
                                    <th className="p-4 font-bold text-zinc-500 text-sm">Letzte Aktivität</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                                {rows.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="p-8 text-center text-zinc-400">
                                            Noch keine Tracking-Daten vorhanden.
                                        </td>
                                    </tr>
                                ) : (
                                    rows.map((r) => (
                                        <tr key={r.user_id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                                            <td className="p-4">
                                                <div className="font-bold text-zinc-900 dark:text-zinc-100">{r.email || 'Keine Email'}</div>
                                                <div className="font-mono text-xs text-zinc-400">{r.user_id}</div>
                                            </td>
                                            <td className="p-4 font-bold">{r.level ?? 1}</td>
                                            <td className="p-4">{r.xp ?? 0}</td>
                                            <td className="p-4">{r.pp ?? 0}</td>
                                            <td className="p-4">{r.lessons_completed ?? 0}</td>
                                            <td className="p-4">
                                                <span className="text-amber-600 dark:text-amber-400 font-bold">{r.lessons_gold ?? 0}</span>
                                            </td>
                                            <td className="p-4">{r.total_runs ?? 0}</td>
                                            <td className="p-4">
                                                <span className="font-bold">{r.accuracy ?? 0}%</span>
                                            </td>
                                            <td className="p-4 text-sm text-zinc-500">{formatDate(r.last_activity)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    )
}
