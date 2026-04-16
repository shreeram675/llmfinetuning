export interface Question {
    id: number;
    text: string;
    answer: string;
    type: string;
    marks: number;
    difficulty: string;
    bloom_level: string;
    explanation?: string | null;
    grading_criteria?: string | null;
}

export interface Assignment {
    id: number;
    title: string;
    description?: string | null;
    standard: number;
    creator_id: number;
    subject?: string | null;
    topic?: string | null;
    difficulty?: string | null;
    bloom_level?: string | null;
    questions?: Question[];
}

export interface SubmissionAnswer {
    id: number;
    question_id: number;
    student_response: string;
    score: number;
    feedback?: string | null;
    question?: Question;
}

export interface Submission {
    id: number;
    total_score: number;
    student_id: number;
    is_approved: boolean;
    teacher_comment?: string | null;
    answers: SubmissionAnswer[];
}
