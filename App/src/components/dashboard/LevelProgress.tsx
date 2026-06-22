'use client'

import { Trophy, Star } from 'lucide-react'

interface LevelProgressProps {
    xp: number
    level: number
    maxXp?: number // XP needed for next level (default 1000?)
}

export default function LevelProgress({ xp, level, maxXp = 1000 }: LevelProgressProps) {
    // XP-Modell: maxXp = Untergrenze des aktuellen Levels (level*1000), xp = kumulative Gesamt-XP.
    // Fortschritt innerhalb des aktuellen Levels (0..maxXp), robust gegen Kumulativwerte.
    const levelFloor = (level - 1) * maxXp
    const xpInLevel = Math.max(0, xp - levelFloor)
    const progress = Math.min(100, (xpInLevel / maxXp) * 100)
    const remaining = Math.max(0, maxXp - xpInLevel)

    // Milestones: erreichbare Etappen bei 25/50/75% des aktuellen Levels.
    const milestones = [25, 50, 75].map(pct => ({ pct, reached: progress >= pct }))

    return (
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 rounded-xl p-4 text-white shadow-lg border border-indigo-700">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400">
                        <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                        <span className="text-xs text-indigo-200 uppercase font-bold tracking-wider">Level</span>
                        <div className="text-2xl font-bold leading-none">{level}</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-indigo-300 mb-1">{xpInLevel} / {maxXp} XP</div>
                    <div className="flex gap-0.5">
                        {[...Array(Math.min(3, level))].map((_, i) => (
                            <Star key={i} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        ))}
                    </div>
                </div>
            </div>

            {/* Progress Bar mit Milestone-Markern */}
            <div className="relative h-3 bg-indigo-950 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 transition-all duration-1000 ease-out"
                    style={{ width: `${progress}%` }}
                />
                {milestones.map(m => (
                    <span
                        key={m.pct}
                        className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-colors duration-1000 ${
                            m.reached ? 'bg-indigo-900 ring-1 ring-yellow-300' : 'bg-indigo-700'
                        }`}
                        style={{ left: `${m.pct}%` }}
                    />
                ))}
            </div>

            {/* Milestone-Labels */}
            <div className="relative h-3 mt-1">
                {milestones.map(m => (
                    <span
                        key={m.pct}
                        className={`absolute -translate-x-1/2 text-[9px] font-bold transition-colors duration-1000 ${
                            m.reached ? 'text-yellow-300' : 'text-indigo-400'
                        }`}
                        style={{ left: `${m.pct}%` }}
                    >
                        {m.reached ? '★' : '·'}
                    </span>
                ))}
            </div>

            <p className="mt-1 text-[10px] text-center text-indigo-300">
                {remaining === 0
                    ? `Level ${level} voll — weiter zu Level ${level + 1}!`
                    : `Noch ${remaining} XP bis Level ${level + 1} — du schaffst das!`}
            </p>
        </div>
    )
}
