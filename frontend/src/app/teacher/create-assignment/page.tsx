'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import type { Question } from '@/lib/types';

const SUBJECTS_BY_CLASS: Record<number, string[]> = {
    6: ['Math', 'Science', 'English', 'Social Science', 'Hindi'],
    7: ['Math', 'Science', 'English', 'Social Science', 'Hindi'],
    8: ['Math', 'Science', 'English', 'Social Science', 'Hindi'],
    9: ['Math', 'Science', 'English', 'Social Science', 'Hindi'],
    10: ['Math', 'Science', 'English', 'Social Science', 'Hindi'],
    11: ['Physics', 'Chemistry', 'Math', 'Biology', 'English', 'Computer Science'],
    12: ['Physics', 'Chemistry', 'Math', 'Biology', 'English', 'Computer Science']
};

export default function CreateAssignmentPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [provider, setProvider] = useState<'local' | 'gemini'>('local');

    // Form State (Retained for backend compatibility but defaults used)
    // Form State
    const [title, setTitle] = useState('');
    const [standard, setStandard] = useState(10);
    const [subject, setSubject] = useState('Science');
    const [topic, setTopic] = useState('');
    const [difficulty] = useState('medium');
    const [bloomLevel] = useState('Understand');
    const [count] = useState(1);
    const [prompt, setPrompt] = useState('');

    const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);

    const handleGenerate = async () => {
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const generationMode = 'AI_PROMPT';

            const res = await fetch(`${API_BASE_URL}/questions/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    mode: generationMode,
                    provider: provider,
                    subject: subject,
                    grade: standard,
                    topic: topic,
                    difficulty: difficulty,
                    bloom_level: bloomLevel,
                    count: count,
                    prompt: prompt
                })
            });
            const data = await res.json() as { questions?: Question[]; assignment_title?: string; detail?: string };
            if (data.questions) {
                setGeneratedQuestions(data.questions);
                if (data.assignment_title) setTitle(data.assignment_title);
                setStep(2);
            } else {
                throw new Error(data.detail || 'Failed to generate questions');
            }
        } catch (err: unknown) {
            alert(err instanceof Error ? err.message : 'Failed to generate questions');
        } finally {
            setLoading(false);
        }
    };

    const handlePublish = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_BASE_URL}/assignments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    description: `Generated via AI Prompt`,
                    standard,
                    subject,
                    topic,
                    difficulty,
                    bloom_level: bloomLevel,
                    questions: generatedQuestions
                })
            });
            router.push('/dashboard');
        } catch {
            alert('Failed to publish assignment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-8 bg-background text-foreground">
            <div className="container max-w-6xl">
                <header className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-primary">Assignment Studio</h1>
                        <p className="text-gray-400">Create curriculum-aligned assessments powered by AI</p>
                    </div>

                    {/* Model Provider Toggle */}
                    <div className="glass-panel p-1 rounded-lg border border-white/10 flex items-center shadow-sm">
                        <button
                            onClick={() => setProvider('local')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${provider === 'local' ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                            <span>⚡ Standard AI</span>
                        </button>
                        <button
                            onClick={() => setProvider('gemini')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${provider === 'gemini' ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                            <span>🌟 Gemini Pro</span>
                        </button>
                    </div>
                </header>

                {step === 1 && (
                    <div className="card-panel p-6 min-h-[600px] flex flex-col">

                        {/* Status Bar */}
                        {provider === 'gemini' && (
                            <div className="mb-6 bg-purple-900/20 border border-purple-500/30 p-4 rounded-lg flex items-center gap-3 animate-in slide-in-from-top-2">
                                <span className="text-2xl">✨</span>
                                <p className="text-sm text-purple-200">
                                    <strong>Gemini Pro Selected:</strong> Using your configured API Key. Generation typically takes 2-5 seconds.
                                </p>
                            </div>
                        )}

                        {/* PROMPT MODE - Default and Only Mode */}
                        <div className="max-w-3xl mx-auto w-full py-4 animate-in fade-in slide-in-from-bottom-2 duration-500 flex-1 flex flex-col">
                            <div className="space-y-8 flex-1 flex flex-col">
                                <div className="bg-blue-900/20 p-6 rounded-xl border border-blue-500/30 mb-6">
                                    <h4 className="text-blue-300 font-bold mb-2 flex items-center gap-2">
                                        ✨ AI Prompt Mode
                                    </h4>
                                    <p className="text-sm text-blue-200/80 leading-relaxed">
                                        Describe exactly what you need in plain English. The AI will extract the class, subject, topic, and constraints from your text.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                    <div className="md:col-span-1">
                                        <label className="block text-lg font-bold text-gray-200 mb-2">Assignment Title</label>
                                        <input
                                            className="input-field w-full text-lg p-4"
                                            value={title}
                                            onChange={e => setTitle(e.target.value)}
                                            placeholder="e.g., Physics Mid-Term"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-gray-200 mb-2">Topic</label>
                                        <input
                                            className="input-field w-full text-lg p-4"
                                            value={topic}
                                            onChange={e => setTopic(e.target.value)}
                                            placeholder="e.g., Heredity"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-gray-200 mb-2">Target Class</label>
                                        <select
                                            className="input-field w-full text-lg p-4 appearance-none"
                                            value={standard}
                                            onChange={e => {
                                                const newStd = parseInt(e.target.value);
                                                setStandard(newStd);
                                                // Reset subject to first valid option for new class
                                                const validSubjects = SUBJECTS_BY_CLASS[newStd] || [];
                                                if (validSubjects.length > 0) {
                                                    setSubject(validSubjects[0]);
                                                }
                                            }}
                                        >
                                            {[6, 7, 8, 9, 10, 11, 12].map(num => (
                                                <option key={num} value={num}>Class {num}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-gray-200 mb-2">Subject</label>
                                        <select
                                            className="input-field w-full text-lg p-4 appearance-none"
                                            value={subject}
                                            onChange={e => setSubject(e.target.value)}
                                        >
                                            {(SUBJECTS_BY_CLASS[standard] || []).map(subj => (
                                                <option key={subj} value={subj}>{subj}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col">
                                    <label className="block text-lg font-bold text-gray-200 mb-2">Teacher&apos;s Instruction</label>
                                    <div className="relative flex-1 flex flex-col">
                                        <textarea
                                            className="input-field w-full h-full min-h-[200px] resize-none p-6 text-base leading-relaxed focus:bg-slate-900/80 transition-colors"
                                            value={prompt}
                                            onChange={e => setPrompt(e.target.value)}
                                            placeholder="e.g., Create 5 difficult short-answer questions for Class 10 Biology about Heredity. Include one long answer question about Mendel's experiments."
                                        />
                                        <div className="absolute bottom-4 right-4 text-xs text-gray-400 pointer-events-none">
                                            {prompt.length} chars
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-auto pt-8 border-t border-white/10 flex justify-between items-center">
                            <div className="text-gray-400 text-xs flex gap-4">
                                {provider === 'local' ? (
                                    <>
                                        <span>⚡ Model: Phi-2 (Apple MPS Optimized)</span>
                                        <span>⏳ Est. time: 5-10s</span>
                                    </>
                                ) : (
                                    <>
                                        <span>🌟 Model: Gemini Pro</span>
                                        <span>⏳ Est. time: 2-3s</span>
                                    </>
                                )}
                            </div>

                            <button
                                onClick={handleGenerate}
                                disabled={loading || !prompt || !title}
                                className={`btn btn-primary px-10 py-3 text-lg shadow-lg shadow-primary/20 transition-all transform hover:-translate-y-1 ${loading ? 'opacity-75 cursor-wait' : ''}`}
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">Generate Assessment 🚀</span>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 max-w-4xl mx-auto">
                        <div className="card-panel p-8">
                            <h2 className="text-2xl font-bold text-gray-100 mb-6">Review & Publish</h2>
                            <div className="space-y-6">
                                {generatedQuestions.map((q, idx) => (
                                    <div key={idx} className="p-6 rounded-lg bg-slate-800/50 border border-white/10 hover:border-white/20 transition-colors">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex gap-2">
                                                <span className="bg-primary/20 text-blue-300 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                                                    {q.type}
                                                </span>
                                                <span className="bg-secondary/20 text-emerald-300 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                                                    {q.bloom_level}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="block text-gray-400 text-xs font-mono uppercase">Difficulty: {q.difficulty}</span>
                                                <span className="block text-blue-400 text-xs font-bold font-mono">{q.marks} Mark{q.marks > 1 ? 's' : ''}</span>
                                            </div>
                                        </div>
                                        <p className="text-gray-200 font-medium text-lg mb-4">{q.text}</p>

                                        <div className="space-y-3">
                                            <div className="pl-4 border-l-4 border-secondary/50 bg-secondary/10 p-3 rounded-r">
                                                <p className="text-sm text-gray-300">
                                                    <span className="font-bold text-emerald-400 text-xs uppercase mr-2">Correct Answer</span>
                                                    {q.answer}
                                                </p>
                                            </div>

                                            {q.explanation && (
                                                <div className="pl-4 border-l-4 border-blue-500/50 bg-blue-900/20 p-3 rounded-r">
                                                    <p className="text-sm text-gray-300">
                                                        <span className="font-bold text-blue-400 text-xs uppercase mr-2">Explanation</span>
                                                        {q.explanation}
                                                    </p>
                                                </div>
                                            )}

                                            {q.grading_criteria && (
                                                <div className="pl-4 border-l-4 border-orange-500/50 bg-orange-900/20 p-3 rounded-r">
                                                    <p className="text-sm text-gray-300">
                                                        <span className="font-bold text-orange-400 text-xs uppercase mr-2">Grading Criteria</span>
                                                        {q.grading_criteria}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={() => setStep(1)} className="btn btn-outline flex-1 py-3">Back to Edit</button>
                            <button
                                onClick={handlePublish}
                                disabled={loading}
                                className="btn btn-primary flex-1 py-3"
                            >
                                {loading ? 'Publishing...' : 'Publish to Students 🚀'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
