'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle, Trophy, XCircle, ChevronRight, Star } from 'lucide-react'
import { useRouter } from 'next/navigation'
import DeepContent from './DeepContent'
import confetti from 'canvas-confetti'
import { generateFlashcardsForLesson } from '@/app/actions/spaced_repetition'

interface LessonInteractiveProps {
    lessonId: string
    userId: string
    disgMatrix: any // The full DISG matrix from DB
    fullContent: any // The deep content (psychology etc)
    initialCompletedTypes: string[]
    level?: number
    nextLessonSlug?: string | null
}

// Dekorative Gesprächspartner-Avatare (NICHT an DISG-Typ gekoppelt).
// Zuweisung erfolgt deterministisch über einen Hash aus item.id.
const L1_AVATARS = [
    '/avatars/mann-brille.png',
    '/avatars/mann-ernst.png',
    '/avatars/mann-freundlich.png',
    '/avatars/frau-aelter.png',
    '/avatars/frau-kritisch.png',
    '/avatars/frau-freundlich.png',
] as const

// Stabiler String-Hash über die Zeichen-Codes -> Index in L1_AVATARS.
// Gleiche item.id -> immer derselbe Avatar, unabhängig vom correct_type.
const avatarForItemId = (id: string) => {
    let hash = 0
    for (let i = 0; i < id.length; i++) {
        hash = (hash + id.charCodeAt(i)) % L1_AVATARS.length
    }
    return L1_AVATARS[hash]
}

// Level-1 data contract (lesson.content.items)
interface Level1Item {
    id: string
    correct_type: 'D' | 'I' | 'S' | 'G'
    context?: string
    core?: {
        customer_quote?: string
        tone?: string
        body_language?: string[]
        signal_words?: string[]
    }
    resolution?: {
        recognized_by?: {
            language?: string
            body?: string
            question_type?: string
        }
        hidden_psychology?: string
    }
    wrong_type_hints?: Record<string, string>
}

export default function LessonInteractive({ lessonId, userId, disgMatrix, fullContent, initialCompletedTypes, level = 1, nextLessonSlug }: LessonInteractiveProps) {
    const supabase = createClient()
    const router = useRouter()

    // State
    const [selectedType, setSelectedType] = useState<string | null>(null)
    const [completedTypes, setCompletedTypes] = useState<string[]>(initialCompletedTypes || [])
    const [quizState, setQuizState] = useState<'IDLE' | 'ANSWERED_CORRECT' | 'ANSWERED_WRONG'>('IDLE')
    const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    // --- LEVEL 1 STATE (Scene -> guess the DISG type) ---
    const [l1Index, setL1Index] = useState(0)
    const [l1Guess, setL1Guess] = useState<string | null>(null)
    const [l1State, setL1State] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE')

    // --- LEVEL 1 RUNDEN-TRACKING (pro Durchlauf, getrennt vom Lebenszeit-Status) ---
    // Typen, die in DIESER Runde beim ERSTEN Versuch erkannt wurden:
    const [l1FirstTryTypes, setL1FirstTryTypes] = useState<string[]>([])
    // Typen, bei denen in dieser Runde schon ein Fehlversuch passiert ist (nicht mehr first-try):
    const [l1WrongOnceTypes, setL1WrongOnceTypes] = useState<string[]>([])
    // Anzahl Fehlversuche in der aktuellen Runde:
    const [l1RoundWrong, setL1RoundWrong] = useState(0)
    // Anzahl richtiger Antworten in der aktuellen Runde:
    const [l1RoundCorrect, setL1RoundCorrect] = useState(0)
    // Ob die aktuelle Runde alle 4 Items durchlaufen hat -> Completion-Overlay anzeigen:
    const [l1RoundComplete, setL1RoundComplete] = useState(false)
    // Nonce zum Neu-Mischen der Items bei "Nochmal üben":
    const [l1RoundNonce, setL1RoundNonce] = useState(0)
    // Ob diese Runde einen neuen Bestwert erzielt hat (für positive Anzeige):
    const [l1NewBest, setL1NewBest] = useState(false)
    // Gutschrift dieses Durchlaufs (für positive Completion-Anzeige).
    // Erstabschluss = XP (Lernerfolg), Wiederholung = PP (Fleiß).
    const [l1AwardedPp, setL1AwardedPp] = useState(0)
    // Ob die Gutschrift dieses Durchlaufs ein Übungs-Bonus (Wiederholung) war:
    const [l1WasReplay, setL1WasReplay] = useState(false)

    // Derived Constants
    const allTypes = ['D', 'I', 'S', 'G']
    // Level 1: Completion-Overlay erscheint erst, wenn die AKTUELLE Runde durch ist
    // (nicht schon beim Öffnen einer bereits gemeisterten Lektion -> Re-Play möglich).
    // Level 2/3: unverändert am Lebenszeit-Status.
    const isLessonComplete = level === 1
        ? l1RoundComplete
        : allTypes.every(t => completedTypes.includes(t))
    const pointsPerType = level === 1 ? 5 : level === 2 ? 10 : 20
    const maxPoints = pointsPerType * 4
    const currentPoints = completedTypes.length * pointsPerType

    // --- QUIZ GENERATION (The Matrix Hack) ---
    const quizOptions = useMemo(() => {
        if (!selectedType || !disgMatrix) return []

        // Content Logic:
        // Level 1: "Typ erkennen" -> Show Customer Quote (wording)
        // Level 3+: "Einwand behandeln" -> Show Strategy/Intent (as proxy for answer)
        const useIntentAsAnswer = level >= 3

        const getAnswerText = (type: string) => {
            const data = disgMatrix[type]
            if (!data) return "Keine Daten."

            // NEW: Use Response Framework if available (Prioritize Anchor)
            if (data.response_framework) {
                if (data.response_framework['Anchor']) return "⚓️ " + data.response_framework['Anchor']
                if (data.response_framework['Power-Satz']) return "💪 " + data.response_framework['Power-Satz']
                // Fallback: Use the first available value
                return Object.values(data.response_framework)[0] as string
            }

            if (useIntentAsAnswer) {
                return data.intent || "Strategie..."
            } else {
                return data.quote || data.wording || "Zitat..."
            }
        }

        const correctAnswer = {
            id: selectedType,
            text: getAnswerText(selectedType),
            isCorrect: true,
            type: selectedType
        }

        const wrongAnswers = allTypes
            .filter(t => t !== selectedType)
            .map(t => ({
                id: t,
                text: getAnswerText(t),
                isCorrect: false,
                type: t
            }))

        // Shuffle
        return [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5)
    }, [selectedType, disgMatrix, level])

    // --- LEVEL 1: shuffled items (interleaving, types not in fixed D/I/S/G order) ---
    const l1Items: Level1Item[] = useMemo(() => {
        const items = (fullContent?.items as Level1Item[]) || []
        // Simple shuffle so the 4 types are interleaved.
        // l1RoundNonce erzwingt ein Neu-Mischen bei "Nochmal üben".
        return [...items].sort(() => Math.random() - 0.5)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fullContent, l1RoundNonce])

    // --- HANDLERS ---

    const handleSelectType = (type: string) => {
        // If switching types, reset quiz unless already completed
        if (selectedType !== type) {
            setSelectedType(type)
            if (completedTypes.includes(type)) {
                setQuizState('ANSWERED_CORRECT') // Show content directly if already done
            } else {
                setQuizState('IDLE')
                setSelectedAnswerId(null)
            }
        }
    }

    const handleAnswer = async (answerId: string, isCorrect: boolean) => {
        if (loading || quizState === 'ANSWERED_CORRECT') return
        setSelectedAnswerId(answerId)

        if (isCorrect) {
            setQuizState('ANSWERED_CORRECT')
            if (selectedType && !completedTypes.includes(selectedType)) {
                // Save Progress
                const newCompleted = [...completedTypes, selectedType]
                setCompletedTypes(newCompleted)
                await saveProgress(newCompleted)

                // Trigger Confetti if this was the last one
                if (newCompleted.length === 4) {
                    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
                }
            }
        } else {
            setQuizState('ANSWERED_WRONG')
        }
    }

    const saveProgress = async (newCompletedTypes: string[]) => {
        setLoading(true)
        try {
            const isNowComplete = newCompletedTypes.length === 4
            const score = newCompletedTypes.length * pointsPerType

            await supabase.from('user_progress').upsert({
                user_id: userId,
                lesson_id: lessonId,
                completed_types: newCompletedTypes,
                completed: isNowComplete,
                last_attempt_at: new Date().toISOString(),
                score: score
            }, { onConflict: 'user_id, lesson_id' })

            if (isNowComplete) {
                // Trigger for all 4 types
                // We cast to any to avoid strict type checks on the matrix structure for now
                if (disgMatrix) {
                    Object.values(disgMatrix as any).forEach((data: any) => {
                        generateFlashcardsForLesson(lessonId, data)
                    })
                }

                router.refresh()
            }
        } catch (err) {
            console.error('Save error:', err)
        } finally {
            setLoading(false)
        }
    }

    // --- LEVEL 1: Runden-Ende speichern (akkumulieren + Bestwert maximieren) ---
    // Liest die bestehende Zeile, akkumuliert times_correct/times_incorrect und
    // maximiert score / mastery_score, damit Wiederholungen nur verbessern können.
    const saveLevel1Round = async (params: {
        firstTryCount: number
        roundCorrect: number
        roundWrong: number
        roundXp: number
    }) => {
        const { firstTryCount, roundCorrect, roundWrong, roundXp } = params
        setLoading(true)
        try {
            // Bestehende Werte lesen (robust gegen fehlende Zeile / Felder)
            const { data: existing } = await supabase
                .from('user_progress')
                .select('score, times_correct, times_incorrect, mastery_score, completed, runs')
                .eq('user_id', userId)
                .eq('lesson_id', lessonId)
                .maybeSingle()

            const prevScore = existing?.score ?? 0
            const prevCorrect = existing?.times_correct ?? 0
            const prevIncorrect = existing?.times_incorrect ?? 0
            const prevMastery = existing?.mastery_score ?? 0
            const prevRuns = existing?.runs ?? 0
            // Status VOR diesem Durchlauf: bereits abgeschlossen = Wiederholung
            const wasCompleted = existing?.completed === true

            const roundMastery = firstTryCount * 25 // 0..100, 100 = alle 4 beim ersten Versuch
            const newScore = Math.max(prevScore, roundXp)
            const newMastery = Math.max(prevMastery, roundMastery)

            // Neuer Bestwert? (für positive Completion-Anzeige)
            setL1NewBest(roundXp > prevScore || roundMastery > prevMastery)

            await supabase.from('user_progress').upsert({
                user_id: userId,
                lesson_id: lessonId,
                completed_types: allTypes,
                completed: true,
                score: newScore,
                times_correct: prevCorrect + roundCorrect,
                times_incorrect: prevIncorrect + roundWrong,
                mastery_score: newMastery,
                runs: prevRuns + 1,
                last_attempt_at: new Date().toISOString(),
            }, { onConflict: 'user_id, lesson_id' })

            // --- Belohnung fortschreiben ---
            // Motivieren, nie bestrafen: jeder Durchlauf wird positiv belohnt.
            // Erstabschluss = Lernerfolg -> profiles.xp (treibt Level).
            // Wiederholung = Fleiß -> profiles.pp (Practice Points, kein XP/Level).
            try {
                if (wasCompleted) {
                    // Wiederholung: volle Runden-Punkte als PP gutschreiben, XP/Level unangetastet.
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('pp')
                        .eq('id', userId)
                        .maybeSingle()

                    const newPp = (profile?.pp ?? 0) + roundXp

                    const { error: ppError } = await supabase
                        .from('profiles')
                        .update({ pp: newPp })
                        .eq('id', userId)

                    if (ppError) console.error('PP-Update fehlgeschlagen (L1):', ppError)
                } else {
                    // Erstabschluss: XP gutschreiben + Level neu berechnen.
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('xp, level')
                        .eq('id', userId)
                        .maybeSingle()

                    const newXp = (profile?.xp ?? 0) + roundXp
                    const newLevel = Math.floor(newXp / 1000) + 1

                    const { error: xpError } = await supabase
                        .from('profiles')
                        .update({ xp: newXp, level: newLevel })
                        .eq('id', userId)

                    if (xpError) console.error('XP-Update fehlgeschlagen (L1):', xpError)
                }
            } catch (rewardErr) {
                // Quiz nicht blockieren (z.B. RLS); Gutschrift ist Nice-to-have
                console.error('Belohnungs-Update fehlgeschlagen (L1):', rewardErr)
            }

            // Gutschrift für positive Completion-Anzeige merken (PP bei Wiederholung, sonst XP)
            setL1AwardedPp(roundXp)
            setL1WasReplay(wasCompleted)

            // Flashcards bei vollständiger Lektion (wie bisher)
            if (disgMatrix) {
                Object.values(disgMatrix as any).forEach((data: any) => {
                    generateFlashcardsForLesson(lessonId, data)
                })
            }

            router.refresh()
        } catch (err) {
            console.error('Save error (L1):', err)
        } finally {
            setLoading(false)
        }
    }

    // Colors Helper
    const getTypeColor = (type: string) => {
        switch (type) {
            case 'D': return 'bg-red-500 border-red-600 text-white'
            case 'I': return 'bg-yellow-400 border-yellow-500 text-black'
            case 'S': return 'bg-green-500 border-green-600 text-white'
            case 'G': return 'bg-blue-500 border-blue-600 text-white'
            default: return 'bg-zinc-200'
        }
    }

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'D': return 'Dominant (Rot)'
            case 'I': return 'Initiativ (Gelb)'
            case 'S': return 'Stetig (Grün)'
            case 'G': return 'Gewissenhaft (Blau)'
            default: return type
        }
    }

    // --- LEVEL 1 HANDLERS ---
    const handleL1Guess = (item: Level1Item, guessedType: string) => {
        if (loading || l1State === 'CORRECT') return
        setL1Guess(guessedType)

        if (guessedType === item.correct_type) {
            setL1State('CORRECT')

            // Runden-Tracking: first-try nur, wenn dieses Item noch keinen Fehlversuch hatte
            const wasErrorFree = !l1WrongOnceTypes.includes(item.correct_type)
            if (wasErrorFree && !l1FirstTryTypes.includes(item.correct_type)) {
                setL1FirstTryTypes(prev => [...prev, item.correct_type])
            }
            setL1RoundCorrect(c => c + 1)

            // Lebenszeit-Status: Typ rein, sobald 1x richtig
            if (!completedTypes.includes(item.correct_type)) {
                setCompletedTypes(prev => [...prev, item.correct_type])
            }
        } else {
            setL1State('WRONG')
            setL1RoundWrong(w => w + 1)
            // Dieses Item ist in dieser Runde nicht mehr first-try
            if (!l1WrongOnceTypes.includes(item.correct_type)) {
                setL1WrongOnceTypes(prev => [...prev, item.correct_type])
            }
        }
    }

    const handleL1Retry = () => {
        setL1State('IDLE')
        setL1Guess(null)
    }

    // Schließt die aktuelle Runde ab: Effizienz-XP berechnen, speichern, Overlay zeigen.
    const finishL1Round = async (firstTryTypes: string[], roundCorrect: number, roundWrong: number) => {
        const firstTryCount = firstTryTypes.length
        // Effizienz-XP: 5 XP bei Erste-Versuch-Treffer, 3 XP wenn mit Fehlversuch(en) gelöst. Nie 0/Abzug.
        const roundXp = firstTryCount * pointsPerType + (4 - firstTryCount) * 3
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
        await saveLevel1Round({ firstTryCount, roundCorrect, roundWrong, roundXp })
        setL1RoundComplete(true)
    }

    const handleL1Next = () => {
        if (l1Index < l1Items.length - 1) {
            setL1State('IDLE')
            setL1Guess(null)
            setL1Index(i => i + 1)
        } else {
            // Letztes Item gelöst -> Runde abschließen
            finishL1Round(l1FirstTryTypes, l1RoundCorrect, l1RoundWrong)
        }
    }

    // "Nochmal üben": frische Runde, Runden-States reset, neu gemischt.
    const handleL1Replay = () => {
        setL1RoundComplete(false)
        setL1NewBest(false)
        setL1AwardedPp(0)
        setL1WasReplay(false)
        setL1FirstTryTypes([])
        setL1WrongOnceTypes([])
        setL1RoundWrong(0)
        setL1RoundCorrect(0)
        setL1State('IDLE')
        setL1Guess(null)
        setL1Index(0)
        setLoading(false)
        setL1RoundNonce(n => n + 1) // erzwingt Neu-Mischen von l1Items
    }

    // --- LEVEL 1 QUIZ: Scene -> user guesses the DISG type ---
    const renderLevel1Quiz = () => {
        if (!l1Items.length) {
            return (
                <div className="text-center py-12 text-zinc-400">
                    <p>Für diese Lektion sind keine Szenen hinterlegt.</p>
                </div>
            )
        }

        const item = l1Items[Math.min(l1Index, l1Items.length - 1)]
        const core = item.core || {}
        const bodyLanguage = core.body_language || []
        const signalWords = core.signal_words || []
        const recognized = item.resolution?.recognized_by || {}

        return (
            <div className="animate-in fade-in zoom-in-95 duration-300">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-lg">

                    {/* SCENE / MULTIMODAL CORE */}
                    <div className="mb-8 space-y-4">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Szene {l1Index + 1} / {l1Items.length}
                        </div>

                        {item.context && (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/40 p-4">
                                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5">Situation</div>
                                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{item.context}</p>
                            </div>
                        )}

                        {core.customer_quote && (
                            <div className="flex items-start gap-4">
                                <Image
                                    src={avatarForItemId(item.id)}
                                    alt="Gesprächspartner"
                                    width={80}
                                    height={80}
                                    className="w-[72px] h-[72px] sm:w-20 sm:h-20 flex-shrink-0 rounded-2xl object-cover shadow-md"
                                />
                                <div className="flex-1 text-base sm:text-lg italic text-slate-800 dark:text-slate-100 border-l-4 border-indigo-400 dark:border-indigo-500/70 pl-4 py-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-r-xl">
                                    "{core.customer_quote}"
                                </div>
                            </div>
                        )}

                        {/* Beobachtungs-Karten: scanbar statt Fließtext */}
                        {(core.tone || bodyLanguage.length > 0) && (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {core.tone && (
                                    <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/40 p-4">
                                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5">Tonfall</div>
                                        <p className="text-sm text-slate-700 dark:text-slate-300">{core.tone}</p>
                                    </div>
                                )}
                                {bodyLanguage.length > 0 && (
                                    <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/40 p-4">
                                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5">Körpersprache</div>
                                        <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                                            {bodyLanguage.map((b, i) => (
                                                <li key={i} className="flex gap-2"><span className="text-indigo-400 dark:text-indigo-400/80 mt-0.5">•</span><span>{b}</span></li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}

                        {signalWords.length > 0 && (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/40 p-4">
                                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">Signalwörter</div>
                                <div className="flex flex-wrap gap-2">
                                    {signalWords.map((w, i) => (
                                        <span key={i} className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium">
                                            {w}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                            <p className="pt-4 text-base font-semibold text-slate-900 dark:text-white">
                                Welcher DISG-Typ steckt hinter dieser Szene?
                            </p>
                        </div>
                    </div>

                    {/* ANSWER BUTTONS (neutral, no hint to correct answer) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {allTypes.map(type => {
                            const showResult = l1State !== 'IDLE'
                            const isGuess = l1Guess === type
                            const isCorrectType = type === item.correct_type

                            let stateClass = 'hover:-translate-y-1 hover:shadow-md opacity-90 hover:opacity-100'
                            if (showResult) {
                                if (isCorrectType && (isGuess || l1State === 'CORRECT')) {
                                    stateClass = 'ring-2 ring-offset-2 ring-green-500 scale-105 shadow-xl'
                                } else if (isGuess && !isCorrectType) {
                                    stateClass = 'ring-2 ring-offset-2 ring-red-500'
                                } else {
                                    stateClass = 'opacity-40 saturate-50'
                                }
                            }

                            return (
                                <button
                                    key={type}
                                    onClick={() => handleL1Guess(item, type)}
                                    disabled={showResult}
                                    className={`
                                        relative p-6 rounded-xl border-b-4 transition-all duration-200 transform text-left
                                        ${getTypeColor(type)}
                                        ${stateClass}
                                    `}
                                >
                                    <span className="text-2xl font-black block mb-1">{type}</span>
                                    <span className="text-xs uppercase font-bold opacity-80">{getTypeLabel(type)}</span>
                                </button>
                            )
                        })}
                    </div>

                    {/* WRONG FEEDBACK */}
                    {l1State === 'WRONG' && l1Guess && (
                        <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-lg animate-in fade-in">
                            <div className="flex items-start gap-2">
                                <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-red-500" />
                                <div>
                                    <strong>Noch nicht ganz.</strong>
                                    <p className="mt-1">
                                        {item.wrong_type_hints?.[l1Guess] || `Diese Szene passt nicht zum Typ ${getTypeLabel(l1Guess)}.`}
                                    </p>
                                    <button onClick={handleL1Retry} className="block mt-2 text-red-600 dark:text-red-400 underline font-bold">
                                        Nochmal versuchen
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* CORRECT FEEDBACK + RESOLUTION */}
                    {l1State === 'CORRECT' && (
                        <div className="mt-6 animate-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center gap-2 mb-4 text-green-600 font-bold">
                                <Trophy className="w-6 h-6" />
                                <span>Richtig erkannt: {getTypeLabel(item.correct_type)}!</span>
                            </div>

                            <div className="p-5 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 space-y-3 text-sm">
                                {recognized.language && (
                                    <div>
                                        <span className="font-bold text-zinc-700 dark:text-zinc-200">Sprache: </span>
                                        <span className="text-zinc-600 dark:text-zinc-300">{recognized.language}</span>
                                    </div>
                                )}
                                {recognized.body && (
                                    <div>
                                        <span className="font-bold text-zinc-700 dark:text-zinc-200">Körpersprache: </span>
                                        <span className="text-zinc-600 dark:text-zinc-300">{recognized.body}</span>
                                    </div>
                                )}
                                {recognized.question_type && (
                                    <div>
                                        <span className="font-bold text-zinc-700 dark:text-zinc-200">Fragetyp: </span>
                                        <span className="text-zinc-600 dark:text-zinc-300">{recognized.question_type}</span>
                                    </div>
                                )}
                                {item.resolution?.hidden_psychology && (
                                    <div className="pt-2 border-t border-green-200 dark:border-green-800">
                                        <span className="font-bold text-zinc-700 dark:text-zinc-200">Dahinter steckt: </span>
                                        <span className="text-zinc-600 dark:text-zinc-300">{item.resolution.hidden_psychology}</span>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={handleL1Next}
                                disabled={loading}
                                className="mt-6 w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 transform hover:scale-[1.02] disabled:opacity-60"
                            >
                                {l1Index < l1Items.length - 1
                                    ? <>Nächste Szene <ChevronRight className="w-5 h-5" /></>
                                    : <>Runde abschließen <Trophy className="w-5 h-5" /></>}
                            </button>
                        </div>
                    )}

                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">

            {/* 1. PROGRESS BAR & STATUS */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm flex items-center justify-between">
                <div>
                    <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Dein Punktestand</div>
                    <div className={`text-2xl font-black flex items-center gap-2 ${isLessonComplete ? 'text-yellow-500' : 'text-zinc-700 dark:text-zinc-200'}`}>
                        {currentPoints} <span className="text-zinc-400 text-sm font-normal">/ {maxPoints}</span>
                        {isLessonComplete && <Star className="fill-yellow-500 text-yellow-500 w-6 h-6 animate-pulse" />}
                    </div>
                </div>

                {/* Visual Segments */}
                <div className="flex gap-1">
                    {allTypes.map(t => (
                        <div key={t} className={`w-8 h-2 rounded-full transition-all ${completedTypes.includes(t) ? getTypeColor(t).split(' ')[0] : 'bg-zinc-200 dark:bg-zinc-800'}`} />
                    ))}
                </div>
            </div>

            {/* LEVEL 1: Scene -> guess the type */}
            {level === 1 && renderLevel1Quiz()}

            {/* LEVEL 2/3+: existing "pick type -> find answer" logic */}
            {level !== 1 && (
            <>
            {/* 2. TYPE SELECTOR (Cockpit) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {allTypes.map(type => {
                    const isActive = selectedType === type
                    const isDone = completedTypes.includes(type)

                    return (
                        <button
                            key={type}
                            onClick={() => handleSelectType(type)}
                            className={`
                                relative p-6 rounded-xl border-b-4 transition-all duration-200 transform hover:-translate-y-1 text-left
                                ${isActive ? 'ring-2 ring-offset-2 ring-indigo-500 scale-105 shadow-xl z-10' : 'hover:shadow-md opacity-90 hover:opacity-100'}
                                ${getTypeColor(type)}
                                ${isDone && !isActive ? 'opacity-60 saturate-50' : ''}
                            `}
                        >
                            {isDone && <CheckCircle className="absolute top-2 right-2 w-5 h-5 opacity-50" />}
                            <span className="text-2xl font-black block mb-1">{type}</span>
                            <span className="text-xs uppercase font-bold opacity-80">{getTypeLabel(type)}</span>
                        </button>
                    )
                })}
            </div>

            {/* 3. QUIZ AREA */}
            {selectedType && disgMatrix?.[selectedType] && (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-lg">

                        <div className="mb-8">
                            <h3 className="text-xl font-bold mb-2">Der Kunde ({getTypeLabel(selectedType)}) sagt:</h3>
                            <div className="text-lg italic text-zinc-600 dark:text-zinc-400 border-l-4 border-indigo-500 pl-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-r">
                                "{disgMatrix[selectedType]?.wording || "Das ist zu teuer!"}"
                            </div>
                            <p className="mt-4 font-bold text-zinc-800 dark:text-white">
                                Welche Antwort überzeugt diesen Typen am meisten?
                            </p>
                        </div>

                        {/* ANSWER OPTIONS */}
                        <div className="space-y-3">
                            {quizOptions.map((opt) => {
                                const isSelected = selectedAnswerId === opt.id
                                const showResult = quizState !== 'IDLE'

                                let containerClass = "border-zinc-200 hover:border-indigo-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                                if (showResult) {
                                    if (opt.isCorrect && (isSelected || quizState === 'ANSWERED_CORRECT')) {
                                        containerClass = "border-green-500 bg-green-50 dark:bg-green-900/20"
                                    } else if (isSelected && !opt.isCorrect) {
                                        containerClass = "border-red-500 bg-red-50 dark:bg-red-900/20"
                                    } else {
                                        containerClass = "opacity-50 grayscale"
                                    }
                                }

                                return (
                                    <button
                                        key={opt.id}
                                        onClick={() => handleAnswer(opt.id, opt.isCorrect)}
                                        disabled={showResult}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${containerClass}`}
                                    >
                                        <div className="flex gap-3">
                                            <div className="mt-1">
                                                {showResult && opt.isCorrect ? <CheckCircle className="text-green-500 w-5 h-5" /> :
                                                    showResult && isSelected && !opt.isCorrect ? <XCircle className="text-red-500 w-5 h-5" /> :
                                                        <div className="w-5 h-5 rounded-full border border-zinc-300" />}
                                            </div>
                                            <span className="text-zinc-800 dark:text-zinc-200">{opt.text}</span>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>

                        {/* WRONG ANSWER FEEDBACK */}
                        {quizState === 'ANSWERED_WRONG' && (
                            <div className="mt-6 p-4 bg-red-50 text-red-800 rounded-lg animate-in fade-in">
                                <strong>Das passt nicht ganz!</strong><br />
                                Diese Antwort würde eher zu einem anderen Typen passen. Überlege: Was braucht ein <u>{getTypeLabel(selectedType)}</u>?
                                <button onClick={() => { setQuizState('IDLE'); setSelectedAnswerId(null) }} className="block mt-2 text-red-600 underline font-bold">Nochmal versuchen</button>
                            </div>
                        )}

                    </div>

                    {/* 4. UNLOCKED DEEP CONTENT */}
                    {quizState === 'ANSWERED_CORRECT' && (
                        <div className="mt-8 animate-in slide-in-from-bottom-8 duration-500">
                            <div className="flex items-center gap-2 mb-4 text-green-600 font-bold">
                                <Trophy className="w-6 h-6" />
                                <span>Klasse! Framework freigeschaltet.</span>
                            </div>
                            <DeepContent
                                content={fullContent}
                                selectedDisg={selectedType}
                                disgContent={disgMatrix[selectedType]} // Pass specific data
                            />
                        </div>
                    )}
                </div>
            )}
            </>
            )}

            {/* 5. COMPLETION SCREEN (Winner's Circle) */}
            {isLessonComplete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-500">
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-lg w-full shadow-2xl border-4 border-yellow-400 text-center relative overflow-hidden">

                        {/* Decor */}
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-yellow-400 to-blue-500" />
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-400/20 rounded-full blur-3xl pointer-events-none" />

                        <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4 animate-bounce" />

                        <h2 className="text-3xl font-black mb-2 text-zinc-900 dark:text-white">
                            {level === 1 && l1FirstTryTypes.length === 4 ? 'Fehlerfrei gemeistert!' : 'Lektion gemeistert!'}
                        </h2>

                        {level === 1 ? (
                            <div className="mb-6">
                                <p className="text-zinc-600 dark:text-zinc-300 text-lg">
                                    {l1FirstTryTypes.length === 4
                                        ? 'Sie haben alle 4 Typen auf Anhieb richtig erkannt. Stark!'
                                        : `Sie haben ${l1FirstTryTypes.length} von 4 Typen sofort erkannt. Klasse Fortschritt!`}
                                </p>
                                {l1NewBest && (
                                    <span className="inline-flex items-center gap-1 mt-3 px-3 py-1 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 font-bold text-sm">
                                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" /> Neuer Bestwert!
                                    </span>
                                )}
                                {l1AwardedPp > 0 && (
                                    <div className="mt-3">
                                        {l1WasReplay ? (
                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                                                <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                                                Übungs-Bonus +{l1AwardedPp} PP
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-bold text-sm">
                                                <Star className="w-4 h-4 fill-indigo-500 text-indigo-500" />
                                                +{l1AwardedPp} XP
                                            </span>
                                        )}
                                    </div>
                                )}
                                <span className="font-bold text-green-600 flex items-center justify-center gap-1 mt-3">
                                    <CheckCircle className="w-4 h-4" /> Fortschritt gespeichert.
                                </span>
                            </div>
                        ) : (
                            <p className="text-zinc-500 mb-6 text-lg">
                                Du hast alle 4 Typen erfolgreich erkannt/bearbeitet.
                                <br />
                                <span className="font-bold text-green-600 flex items-center justify-center gap-1 mt-2">
                                    <CheckCircle className="w-4 h-4" /> Fortschritt gespeichert.
                                </span>
                            </p>
                        )}

                        <div className="grid gap-3">
                            {level === 1 && (
                                <button
                                    onClick={handleL1Replay}
                                    className="w-full py-4 bg-white dark:bg-zinc-800 border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-zinc-700 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                                >
                                    Nochmal üben
                                </button>
                            )}
                            <button
                                onClick={() => router.push('/dashboard/training')}
                                className="w-full py-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                Zurück zur Übersicht
                            </button>

                            {/* Next Lesson Button */}
                            {nextLessonSlug ? (
                                <button
                                    onClick={() => {
                                        setLoading(true) // Show Feedback
                                        router.push(`/dashboard/training/${nextLessonSlug}`)
                                    }}
                                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 transform hover:scale-[1.02]"
                                >
                                    Nächste Lektion <ChevronRight className="w-5 h-5" />
                                </button>
                            ) : (
                                <button
                                    onClick={() => router.push('/dashboard/training')}
                                    className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                                >
                                    Training abgeschlossen! 🏆
                                </button>
                            )}
                        </div>

                    </div>
                </div>
            )}

            {level !== 1 && !selectedType && (
                <div className="text-center py-12 text-zinc-400">
                    <p>Wähle einen Typen um das Training zu starten.</p>
                </div>
            )}

        </div>
    )
}
