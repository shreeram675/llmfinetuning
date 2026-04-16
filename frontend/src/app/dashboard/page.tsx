'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import StudentAnalytics from '@/components/StudentAnalytics';
import { API_BASE_URL } from '@/lib/api';
import type { Assignment } from '@/lib/types';

export default function Dashboard() {
    const [role] = useState<string | null>(() => {
        if (typeof window === 'undefined') {
            return null;
        }
        return localStorage.getItem('role');
    });
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const router = useRouter();

    const fetchAssignments = useCallback(async (token: string) => {
        try {
            const res = await fetch(`${API_BASE_URL}/assignments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data: Assignment[] = await res.json();
                setAssignments(data);
            } else if (res.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('role');
                router.push('/login');
            }
        } catch (err) {
            console.error(err);
        }
    }, [router]);

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            router.push('/login');
        } else {
            const timeoutId = window.setTimeout(() => {
                void fetchAssignments(token);
            }, 0);
            return () => window.clearTimeout(timeoutId);
        }
    }, [fetchAssignments, router]);

    if (!role) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen p-8">
            <div className="container">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                            {role?.toString().toLowerCase().trim() === 'teacher' ? 'Teacher Dashboard' : 'Student Portal'}
                        </h1>
                        <p className="text-gray-400 mt-1">Status: <span className="text-primary font-bold uppercase">{role}</span></p>
                    </div>
                    <button
                        onClick={() => {
                            localStorage.clear();
                            router.push('/login');
                        }}
                        className="btn btn-outline text-sm"
                    >
                        Sign Out
                    </button>
                </header>

                {(role?.toString().toLowerCase().trim() === 'teacher') && (
                    <div className="mb-8">
                        <button
                            onClick={() => router.push('/teacher/create-assignment')}
                            className="btn btn-primary"
                        >
                            + Create New Assignment
                        </button>
                    </div>
                )}

                <section>
                    <h2 className="text-xl font-semibold mb-4 border-b border-gray-100 pb-2 text-primary">
                        {role === 'teacher' ? 'Your Features' : 'Learning Hub'}
                    </h2>

                    {role === 'student' && (
                        <>
                            <div className="mb-8 p-6 card-panel bg-gradient-to-r from-primary to-secondary text-white shadow-lg">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-2xl font-bold mb-2">🚀 Adaptive Training Arena</h3>
                                        <p className="text-white/90">Master concepts with AI that adapts to your learning pace.</p>
                                    </div>
                                    <button
                                        onClick={() => router.push('/student/training')}
                                        className="px-6 py-3 bg-white text-primary font-bold rounded-lg shadow-md hover:bg-gray-50 transition-colors"
                                    >
                                        Start Practice
                                    </button>
                                </div>
                            </div>

                            {/* Analytics Section */}
                            <StudentAnalytics />
                            <div className="mb-8"></div>
                        </>
                    )}

                    <h2 className="text-xl font-semibold mb-4 border-b border-gray-100 pb-2 text-primary">
                        {role === 'teacher' ? 'Your Created Assignments' : 'Assigned Work'}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {assignments.length === 0 ? (
                            <div className="col-span-full p-8 text-center text-gray-500 bg-surface/30 rounded-lg border border-dashed border-white/10">
                                No assignments found.
                            </div>
                        ) : (
                            assignments.map((a) => (
                                <div key={a.id} className="glass-panel p-6 hover:border-primary/50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-semibold">{a.title}</h3>
                                        <span className="bg-secondary/20 text-secondary text-xs px-2 py-1 rounded">Class {a.standard}</span>
                                    </div>
                                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                                        {a.subject && <span className="mr-2">Subject: {a.subject} |</span>}
                                        {a.topic && <span className="mr-2">Topic: {a.topic} |</span>}
                                        {a.difficulty && <span>Level: {a.difficulty}</span>}
                                    </p>

                                    {role === 'student' && (
                                        <button
                                            onClick={() => router.push(`/student/assignments/${a.id}`)}
                                            className="btn btn-primary w-full text-sm"
                                        >
                                            Start Assessment
                                        </button>
                                    )}
                                    {role === 'teacher' && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => router.push(`/teacher/assignments/${a.id}/submissions`)}
                                                className="btn btn-primary flex-1 text-xs"
                                            >
                                                Review Submissions
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    if (confirm('Are you sure you want to delete this assignment?')) {
                                                        const token = localStorage.getItem('token');
                                                        await fetch(`${API_BASE_URL}/assignments/${a.id}`, {
                                                            method: 'DELETE',
                                                            headers: { 'Authorization': `Bearer ${token}` }
                                                        });
                                                        fetchAssignments(token!);
                                                    }
                                                }}
                                                className="btn btn-outline border-red-500/50 text-red-400 hover:bg-red-500/10 text-xs px-2"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
