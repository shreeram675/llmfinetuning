'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import type { Assignment, Submission } from '@/lib/types';

export default function TakeAssignmentPage() {
    const params = useParams();
    const router = useRouter();
    const assignmentId = Array.isArray(params.id) ? params.id[0] : params.id;
    const [assignment, setAssignment] = useState<Assignment | null>(null);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<Submission | null>(null);

    const checkExistingSubmission = useCallback(async (token: string | null) => {
        try {
            const res = await fetch(`${API_BASE_URL}/assignments/${assignmentId}/my_submission`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data: Submission | null = await res.json();
                if (data) {
                    setResult(data);
                }
            }
        } catch (e) {
            console.error('Failed to check existing submission', e);
        }
    }, [assignmentId]);

    const fetchAssignment = useCallback(async () => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/assignments/${assignmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            const data: Assignment = await res.json();
            setAssignment(data);
            await checkExistingSubmission(token);
        }
    }, [assignmentId, checkExistingSubmission]);

    // Load state
    useEffect(() => {
        fetchAssignment();
    }, [fetchAssignment]);

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const formattedAnswers = Object.entries(answers).map(([qId, resp]) => ({
                question_id: Number(qId),
                student_response: resp
            }));

            const res = await fetch(`${API_BASE_URL}/assignments/${assignmentId}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ answers: formattedAnswers })
            });

            const data: Submission = await res.json();
            setResult(data);
        } catch {
            alert('Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (!assignment) return <div className="p-8">Loading assignment...</div>;

    if (result) {
        return (
            <div className="min-h-screen p-8 bg-background">
                <div className="container max-w-4xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-3xl font-bold text-primary">Assessment Result</h1>
                        <button onClick={() => router.push('/dashboard')} className="btn btn-outline">Return to Dashboard</button>
                    </div>

                    <div className="card-panel p-8 text-center mb-8 bg-gradient-to-r from-blue-900/30 to-purple-900/30">
                        <div className="text-sm uppercase tracking-widest text-secondary font-bold mb-2">
                            {result.is_approved ? 'Verified Score' : 'Provisional Score'}
                        </div>
                        <div className="text-7xl font-black mb-4">
                            {result.is_approved ? (
                                <>{result.total_score} <span className="text-xl text-gray-400 font-normal">points</span></>
                            ) : (
                                <span className="text-4xl text-yellow-400/80">Pending Review</span>
                            )}
                        </div>
                        {!result.is_approved && (
                            <p className="text-yellow-400 text-sm bg-yellow-400/10 inline-block px-4 py-2 rounded-full">
                                ⏳ Pending Teacher Review
                            </p>
                        )}
                        {result.teacher_comment && (
                            <div className="mt-6 p-4 bg-white/5 rounded-lg border border-white/5 text-gray-300 italic max-w-2xl mx-auto">
                                Teacher&apos;s Note: &quot;{result.teacher_comment}&quot;
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        {result.answers?.map((ans, idx: number) => (
                            <div key={ans.id} className="glass-panel p-6 border-l-4 border-l-primary">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-lg"><span className="text-gray-500 mr-2">Q{idx + 1}.</span> {ans.question?.text}</h3>
                                    {result.is_approved && (
                                        <span className="text-sm font-bold bg-white/10 px-3 py-1 rounded">
                                            {ans.score} / {ans.question?.marks}
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-4 mb-4">
                                    <div className={`p-4 rounded border ${result.is_approved ? (ans.score > 0 ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20') : 'bg-white/5 border-white/10'}`}>
                                        <span className="text-xs text-gray-400 block mb-1">Your Answer</span>
                                        <p className="font-medium">{ans.student_response}</p>
                                    </div>

                                    {result.is_approved && (
                                        <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded">
                                            <span className="text-xs text-blue-400 block mb-1">Correct Answer</span>
                                            <p className="text-gray-300">{ans.question?.answer}</p>
                                        </div>
                                    )}
                                </div>

                                {result.is_approved && (
                                    <div className="bg-black/20 p-4 rounded text-sm text-gray-300">
                                        <strong className="text-secondary block mb-1">Feedback & Explanation:</strong>
                                        {ans.feedback || "No feedback provided."}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-8">
            <div className="container max-w-3xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">{assignment.title}</h1>
                    <p className="text-gray-400">{assignment.description}</p>
                </div>

                <div className="space-y-8">
                    {assignment.questions?.map((q, idx: number) => (
                        <div key={q.id} className="glass-panel p-6">
                            <p className="font-medium text-lg mb-4"><span className="text-primary mr-2">Q{idx + 1}.</span> {q.text}</p>
                            <p className="text-xs text-gray-500 mb-2 text-right">Marks: {q.marks}</p>
                            <textarea
                                className="input-field min-h-[100px]"
                                placeholder="Type your answer here..."
                                value={answers[q.id] || ''}
                                onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                            />
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="btn btn-primary px-8"
                    >
                        {submitting ? 'Submitting...' : 'Submit Assessment'}
                    </button>
                </div>
            </div>
        </div>
    );
}
