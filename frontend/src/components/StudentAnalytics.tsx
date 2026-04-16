"use client";

import { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
} from "recharts";
import { API_BASE_URL } from "@/lib/api";

interface SubjectPerformance {
    subject: string;
    average_score: number;
    quizzes_taken: number;
}

interface AnalyticsData {
    overall_average: number;
    subject_breakdown: SubjectPerformance[];
    recent_scores: number[];
}

export default function StudentAnalytics() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    // If no token, set empty data and stop loading
                    setData({ overall_average: 0, subject_breakdown: [], recent_scores: [] });
                    setLoading(false);
                    return;
                }

                // Use 127.0.0.1 to avoid Mac localhost resolution issues
                const res = await fetch(`${API_BASE_URL}/users/analytics`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                } else {
                    if (res.status === 401) {
                        // Token expired or invalid
                        localStorage.removeItem('token');
                        localStorage.removeItem('role');
                        window.location.href = '/login';
                        return;
                    }
                    console.error("Analytics fetch failed:", res.status);
                    // Set empty data to stop loading
                    setData({ overall_average: 0, subject_breakdown: [], recent_scores: [] });
                }
            } catch (err) {
                console.error("Failed to fetch analytics", err);
                // Set empty data to stop loading so user isn't stuck
                setData({ overall_average: 0, subject_breakdown: [], recent_scores: [] });
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) return <div className="text-white animate-pulse">Loading Analytics Data...</div>;
    if (!data || (data.overall_average === 0 && data.subject_breakdown.length === 0 && data.recent_scores.length === 0)) {
        return <div className="text-gray-400 text-center mt-8">Unable to load analytics or no data available.</div>;
    }

    // Prepare Data for Charts
    const barData = data.subject_breakdown.map((s) => ({
        name: s.subject,
        score: s.average_score,
        count: s.quizzes_taken,
    }));

    const lineData = data.recent_scores.map((score, index) => ({
        quiz: `Quiz ${index + 1}`,
        score: score,
    }));

    return (
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 mt-8">
            <h2 className="text-2xl font-bold text-white mb-6">Performance Analytics</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-600/20 p-4 rounded-xl border border-blue-500/30">
                    <h3 className="text-gray-300 text-sm">Overall Average</h3>
                    <p className="text-4xl font-bold text-white">{data.overall_average}%</p>
                </div>
                <div className="bg-purple-600/20 p-4 rounded-xl border border-purple-500/30">
                    <h3 className="text-gray-300 text-sm">Subjects Active</h3>
                    <p className="text-4xl font-bold text-white">{data.subject_breakdown.length}</p>
                </div>
                <div className="bg-green-600/20 p-4 rounded-xl border border-green-500/30">
                    <h3 className="text-gray-300 text-sm">Recent Trend</h3>
                    <p className="text-xl font-bold text-white">
                        {lineData.length > 0 ? "Tracking Active" : "No Data Yet"}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bar Chart: Subject Performance */}
                <div className="h-80 bg-black/20 p-4 rounded-xl">
                    <h3 className="text-lg font-semibold text-white mb-4">Subject Proficiency</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                            <XAxis dataKey="name" stroke="#ccc" />
                            <YAxis max={100} stroke="#ccc" />
                            <Tooltip
                                contentStyle={{ backgroundColor: "#333", border: "none" }}
                                itemStyle={{ color: "#fff" }}
                            />
                            <Legend />
                            <Bar dataKey="score" fill="#8884d8" name="Avg Score (%)" radius={[5, 5, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Line Chart: Recent History */}
                <div className="h-80 bg-black/20 p-4 rounded-xl">
                    <h3 className="text-lg font-semibold text-white mb-4">Recent Progress</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={lineData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                            <XAxis dataKey="quiz" stroke="#ccc" />
                            <YAxis stroke="#ccc" />
                            <Tooltip
                                contentStyle={{ backgroundColor: "#333", border: "none" }}
                                itemStyle={{ color: "#fff" }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="score" stroke="#82ca9d" strokeWidth={3} name="Score" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
