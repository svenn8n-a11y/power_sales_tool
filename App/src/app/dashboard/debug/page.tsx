'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect } from 'react'

export default function DebugProgressPage() {
    const supabase = createClient()
    const [status, setStatus] = useState<any>({})
    const [logs, setLogs] = useState<string[]>([])

    const addLog = (msg: string) => setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`])

    const runTests = async () => {
        setLogs([])
        addLog("Starting Diagnosis...")

        // 1. Check Auth
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            addLog(`Auth Error: ${authError?.message || 'No User'}`)
            return
        }
        addLog(`User Authenticated: ${user.id}`)

        // 2. Check Table Existence (by simple select)
        const { data: list, error: listError } = await supabase.from('user_progress').select('*').limit(1)
        if (listError) {
            addLog(`❌ Table Access Error: ${listError.message}`)
            addLog(`Hint: RLS Policy might be blocking SELECT or Table missing.`)
        } else {
            addLog(`✅ Table 'user_progress' accessible. Found ${list.length} rows.`)
        }

        // 3. Try INSERT (Dummy Data)
        const dummyId = '00000000-0000-0000-0000-000000000000' // Needs a valid UUID format
        // But lesson_id must reference lessons table! 
        // We need a real lesson ID.
        const { data: lessons } = await supabase.from('lessons').select('id, slug').limit(1).single()

        if (!lessons) {
            addLog("❌ No lessons found to test reference.")
            return
        }
        addLog(`Using Lesson: ${lessons.slug} (${lessons.id})`)

        const { error: insertError } = await supabase.from('user_progress').upsert({
            user_id: user.id,
            lesson_id: lessons.id,
            completed_types: ['TEST'],
            completed: false,
            score: 0,
            last_attempt_at: new Date().toISOString()
        })

        if (insertError) {
            addLog(`❌ INSERT Failed: ${insertError.message}`)
            addLog(`Code: ${insertError.code}`)
        } else {
            addLog(`✅ INSERT/UPSERT Successful!`)
        }

        setStatus({ user: user.id })
    }

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">🕵️‍♂️ Database Diagnostic Tool</h1>
            <button onClick={runTests} className="bg-indigo-600 text-white px-4 py-2 rounded mb-6">
                Start Diagnosis
            </button>

            <div className="bg-black text-green-400 p-4 rounded font-mono text-sm min-h-[300px]">
                {logs.map((log, i) => <div key={i}>{log}</div>)}
            </div>
        </div>
    )
}
