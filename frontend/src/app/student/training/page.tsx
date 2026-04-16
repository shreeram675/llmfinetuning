'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import type { Question, SubmissionAnswer } from '@/lib/types';

interface TrainingFeedback {
    score: number;
    feedback: string;
}

export default function TrainingPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [started, setStarted] = useState(false);

    // Config
    const [subject, setSubject] = useState('Physics');
    const [grade, setGrade] = useState('10');

    // Session
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState<TrainingFeedback | SubmissionAnswer | null>(null);

    const startTraining = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/questions/adaptive`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    subject,
                    grade: parseInt(grade),
                    count: 1
                })
            });
            const data: Question[] = await res.json();
            if (data && data.length > 0) {
                setQuestions(prev => [...prev, ...data]);
                setStarted(true);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to start training');
        } finally {
            setLoading(false);
        }
    };

    const submitAnswer = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const currentQ = questions[currentIndex];
            const res = await fetch(`${API_BASE_URL}/training/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    question_id: currentQ.id,
                    student_response: answer,
                    subject: subject
                })
            });

            const result: SubmissionAnswer = await res.json();
            setFeedback(result);

        } catch (err) {
            console.error(err);
            setFeedback({
                score: 0,
                feedback: "Error connecting to grading service."
            });
        } finally {
            setLoading(false);
        }
    };

    const nextQuestion = async () => {
        setAnswer('');
        setFeedback(null);
        if (currentIndex + 1 >= questions.length) {
            await startTraining();
        }
        setCurrentIndex(prev => prev + 1);
    };

    if (!started) {
        return (
            <div className="min-h-screen p-8 bg-background text-foreground flex items-center justify-center">
                <div className="card-panel p-8 max-w-md w-full bg-white space-y-6">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold text-primary mb-2">Adaptive Arena</h1>
                        <p className="text-gray-500">Select your class and subject to master.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">My Class</label>
                            <select
                                className="input-field w-full"
                                value={grade}
                                onChange={e => setGrade(e.target.value)}
                            >
                                <option value="9">Class 9</option>
                                <option value="10">Class 10</option>
                                <option value="11">Class 11</option>
                                <option value="12">Class 12</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                            <select
                                className="input-field w-full"
                                value={subject}
                                onChange={e => setSubject(e.target.value)}
                            >
                                <option value="Physics">Physics</option>
                                <option value="Chemistry">Chemistry</option>
                                <option value="Math">Math</option>
                                <option value="Biology">Biology</option>
                                <option value="Computer Science">Computer Science</option>
                                <option value="English">English</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={startTraining}
                        disabled={loading}
                        className="btn btn-primary w-full py-3 text-lg"
                    >
                        {loading ? 'Initializing AI...' : 'Start Training'}
                    </button>

                    <button onClick={() => router.back()} className="btn btn-outline w-full">Cancel</button>
                </div>
            </div>
        );
    }

    // Guard against empty question state if starting
    if (questions.length === 0) return <div>Loading questions...</div>;

    const currentQ = questions[currentIndex];

    return (
        <div className="min-h-screen p-8 bg-background text-foreground">
            <div className="container max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-2xl font-bold text-primary">Adaptive Training: <span className="text-secondary">{subject}</span></h1>
                    <button onClick={() => router.push('/dashboard')} className="btn btn-outline btn-sm">Exit</button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Question Area */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card-panel p-6 bg-white min-h-[300px] flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded uppercase">
                                    {currentQ.bloom_level}
                                </span>
                                <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${currentQ.difficulty === 'hard' ? 'bg-red-100 text-red-600' :
                                    currentQ.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                                        'bg-green-100 text-green-600'
                                    }`}>
                                    {currentQ.difficulty} Mode
                                </span>
                            </div>

                            <h2 className="text-xl font-medium text-gray-800 leading-relaxed flex-1">
                                {currentQ.text}
                            </h2>
                        </div>

                        {!feedback ? (
                            <div className="space-y-4">
                                <textarea
                                    className="input-field w-full h-32 p-4 resize-none"
                                    placeholder="Type your answer here..."
                                    value={answer}
                                    onChange={e => setAnswer(e.target.value)}
                                />
                                <div className="flex justify-end">
                                    <button
                                        onClick={submitAnswer}
                                        disabled={loading || !answer}
                                        className="btn btn-primary px-8"
                                    >
                                        {loading ? 'Analyzing...' : 'Submit Answer'}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="card-panel p-6 bg-white border-l-4 border-secondary space-y-4 animate-in fade-in slide-in-from-bottom-4">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-bold text-gray-800">AI Feedback</h3>
                                    <span className="text-2xl font-bold text-secondary">{feedback.score}/10</span>
                                </div>
                                <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap">
                                    {feedback.feedback}
                                </div>

                                <div className="flex justify-end pt-4">
                                    <button
                                        onClick={nextQuestion}
                                        className="btn btn-primary"
                                    >
                                        Next Challenge →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar Stats */}
                    <div className="space-y-6">
                        <div className="card-panel p-6 bg-white">
                            <h3 className="text-sm font-bold text-gray-400 uppercase mb-4">Session Stats</h3>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Questions</span>
                                        <span className="font-bold">{currentIndex + 1}</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary" style={{ width: '100%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Current Streak</span>
                                        <span className="font-bold text-secondary">🔥 {feedback && feedback.score > 5 ? 'Active' : '...'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                            <h4 className="font-bold text-primary text-sm mb-2">💡 Adaptive Insight</h4>
                            <p className="text-xs text-gray-600">
                                The AI is analyzing your answers. If you perform well on <strong>{currentQ.difficulty}</strong> questions, the next one will be harder!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
