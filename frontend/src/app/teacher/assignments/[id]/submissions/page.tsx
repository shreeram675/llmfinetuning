'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import type { Submission, SubmissionAnswer } from '@/lib/types';

type EditState = Record<number, { score: string | number, feedback: string }>;

export default function ReviewSubmissionsPage() {
    const { id } = useParams();
    const router = useRouter();
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeSubmission, setActiveSubmission] = useState<Submission | null>(null);

    // Edit States
    const [edits, setEdits] = useState<EditState>({});
    const [activeComment, setActiveComment] = useState('');

    const fetchSubmissions = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/assignments/${id}/submissions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data: Submission[] = await res.json();
            setSubmissions(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchSubmissions();
    }, [fetchSubmissions]);

    const openSubmission = (sub: Submission) => {
        setActiveSubmission(sub);
        setActiveComment(sub.teacher_comment || '');
        // Initialize edits with current values
        const initialEdits: EditState = {};
        sub.answers.forEach((ans: SubmissionAnswer) => {
            initialEdits[ans.id] = { score: ans.score, feedback: ans.feedback || '' };
        });
        setEdits(initialEdits);
    };

    const handleRectify = async () => {
        if (!activeSubmission) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const updates = Object.keys(edits).map(ansId => ({
                answer_id: Number(ansId),
                // Ensure we send a number
                score: edits[Number(ansId)].score === "" ? 0 : Number(edits[Number(ansId)].score),
                feedback: edits[Number(ansId)].feedback
            }));

            const body = {
                updates: updates,
                teacher_comment: activeComment
            };

            const res = await fetch(`${API_BASE_URL}/submissions/${activeSubmission.id}/rectify`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                alert('Marks updated and released to student!');
                setActiveSubmission(null);
                fetchSubmissions();
            } else {
                alert('Failed to update');
            }
        } catch (e) {
            console.error(e);
            alert('Error updating');
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen p-8 bg-background">
            <div className="container max-w-5xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-primary">Student Submissions</h1>
                    <button onClick={() => router.back()} className="btn btn-outline text-sm">Back</button>
                </header>

                {/* LIST VIEW */}
                {!activeSubmission && (
                    <div className="grid grid-cols-1 gap-4">
                        {submissions.length === 0 && <p className="text-gray-500">No submissions yet.</p>}
                        {submissions.map(s => (
                            <div key={s.id} className="card-panel p-6 flex justify-between items-center bg-white/5 border border-white/10 hover:border-primary/50 transition-colors">
                                <div>
                                    <h3 className="text-lg font-bold">Student #{s.student_id}</h3>
                                    <p className="text-sm text-gray-400">Total Score: {s.total_score}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${s.is_approved ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                        {s.is_approved ? 'COMPLETED' : 'PENDING REVIEW'}
                                    </span>
                                    <button
                                        onClick={() => openSubmission(s)}
                                        className="btn btn-primary text-sm"
                                    >
                                        Review & Grade
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* DETAIL / EDIT VIEW */}
                {activeSubmission && (
                    <div className="animate-in slide-in-from-right duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">Reviewing Student #{activeSubmission.student_id}</h2>
                            <button onClick={() => setActiveSubmission(null)} className="text-sm text-gray-400 underline">Close</button>
                        </div>

                        <div className="space-y-6 mb-8">
                            {activeSubmission.answers.map((ans, idx: number) => {
                                const editState = edits[ans.id] || { score: ans.score, feedback: ans.feedback };
                                return (
                                    <div key={ans.id} className="glass-panel p-6 border-l-4 border-l-primary">
                                        <div className="mb-4">
                                            <p className="text-xs text-gray-400 uppercase mb-1">Question {idx + 1}</p>
                                            <p className="text-lg font-medium mb-4">{ans.question?.text || 'Question Text Unavailable'}</p>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <div className="p-4 bg-white/5 rounded">
                                                    <span className="text-xs text-blue-400 block mb-1">Student Answer</span>
                                                    <p>{ans.student_response}</p>
                                                </div>
                                                <div className="p-4 bg-green-500/10 rounded border border-green-500/20">
                                                    <span className="text-xs text-green-400 block mb-1">Correct Answer</span>
                                                    <p>{ans.question?.answer || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-black/20 p-4 rounded-lg flex flex-col md:flex-row gap-4 items-start">
                                            <div className="flex-1 w-full">
                                                <label className="text-xs text-gray-400 block mb-1">AI Feedback / Correction</label>
                                                <textarea
                                                    className="input-field text-sm min-h-[80px]"
                                                    value={editState.feedback}
                                                    onChange={(e) => setEdits({ ...edits, [ans.id]: { ...editState, feedback: e.target.value } })}
                                                />
                                            </div>
                                            <div className="w-32">
                                                <label className="text-xs text-gray-400 block mb-1">Score ({ans.question?.marks} max)</label>
                                                <input
                                                    type="number"
                                                    step="0.1"
                                                    className="input-field text-center font-bold"
                                                    value={editState.score}
                                                    onChange={(e) => setEdits({ ...edits, [ans.id]: { ...editState, score: e.target.value } })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="card-panel p-6 bg-slate-900 sticky bottom-4 border border-primary/30 shadow-2xl">
                            <h3 className="font-bold mb-2">Overall Feedback</h3>
                            <textarea
                                className="input-field mb-4"
                                placeholder="General comments for the student..."
                                value={activeComment}
                                onChange={(e) => setActiveComment(e.target.value)}
                            />
                            <div className="flex justify-end gap-4">
                                <button onClick={() => setActiveSubmission(null)} className="btn btn-outline">Cancel</button>
                                <button onClick={handleRectify} className="btn btn-primary px-8">Update Marks & Approve</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
