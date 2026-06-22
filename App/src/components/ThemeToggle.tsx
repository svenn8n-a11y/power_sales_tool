'use client'

import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle() {
    const [isDark, setIsDark] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'))
        setMounted(true)
    }, [])

    const toggle = () => {
        const root = document.documentElement
        const next = !root.classList.contains('dark')
        root.classList.toggle('dark', next)
        localStorage.setItem('theme', next ? 'dark' : 'light')
        setIsDark(next)
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={isDark ? 'Heller Modus' : 'Dunkler Modus'}
            className="flex items-center gap-3 px-4 py-3 w-full text-zinc-600 hover:bg-zinc-100 rounded-xl dark:text-zinc-400 dark:hover:bg-zinc-900 transition-colors"
        >
            {mounted && isDark ? (
                <Sun className="w-5 h-5" />
            ) : (
                <Moon className="w-5 h-5" />
            )}
            <span className="font-medium">
                {mounted && isDark ? 'Heller Modus' : 'Dunkler Modus'}
            </span>
        </button>
    )
}
