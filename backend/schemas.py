from pydantic import BaseModel
from typing import Optional, List
from enum import Enum

class UserRole(str, Enum):
    TEACHER = "teacher"
    STUDENT = "student"

class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str
    role: UserRole
    standard: Optional[int] = None

class User(UserBase):
    id: int
    is_active: bool
    role: UserRole
    standard: Optional[int] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class QuestionType(str, Enum):
    MCQ = "MCQ"
    TRUE_FALSE = "True / False"
    FILL_IN_BLANKS = "Fill in the Blanks"
    SHORT_ANSWER = "Short Answer"
    LONG_ANSWER = "Long Answer"

class GenerationMode(str, Enum):
    MANUAL_CONFIGURATION = "MANUAL_CONFIGURATION"
    AI_PROMPT = "AI_PROMPT"

class QuestionCreate(BaseModel):
    subject: str
    grade: int
    topic: str
    difficulty: str
    bloom_level: str
    count: int = 1

class AssessmentEngineRequest(BaseModel):
    mode: GenerationMode
    # Manual Config Fields
    subject: Optional[str] = None
    grade: Optional[int] = None
    topic: Optional[str] = None
    difficulty: Optional[str] = None
    bloom_level: Optional[str] = None
    count: Optional[int] = 3
    # AI Prompt Field
    prompt: Optional[str] = None
    provider: Optional[str] = "local" # local or gemini
    gemini_api_key: Optional[str] = None # For passing key from UI

class AdaptiveQuestionRequest(BaseModel):
    subject: str
    grade: int
    focus_topic: Optional[str] = None
    count: int = 3

class QuestionResponse(BaseModel):
    id: int
    text: str
    answer: str
    type: str # Use str for robustness
    marks: int
    difficulty: str
    bloom_level: str
    explanation: Optional[str] = None
    grading_criteria: Optional[str] = None

    class Config:
        from_attributes = True

class AssignmentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    standard: int
    subject: Optional[str] = None
    topic: Optional[str] = None
    difficulty: Optional[str] = None
    bloom_level: Optional[str] = None
    questions: List[QuestionResponse]

class AssignmentResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    standard: int
    creator_id: int
    subject: Optional[str] = None
    topic: Optional[str] = None
    difficulty: Optional[str] = None
    bloom_level: Optional[str] = None
    questions: List[QuestionResponse] = []
    
    class Config:
        from_attributes = True

class SubmissionAnswerCreate(BaseModel):
    question_id: int
    student_response: str

class SubmissionAnswer(SubmissionAnswerCreate):
    id: int
    submission_id: int
    score: float
    feedback: str

    class Config:
        from_attributes = True

class SubmissionCreate(BaseModel):
    answers: List[SubmissionAnswerCreate]

class SubmissionAnswerResponse(BaseModel):
    id: int
    question_id: int
    student_response: str
    score: float
    feedback: Optional[str]
    question: Optional[QuestionResponse] # Include question details for display

    class Config:
        from_attributes = True

class SubmissionResponse(BaseModel):
    id: int
    total_score: float
    student_id: int
    is_approved: bool = False
    teacher_comment: Optional[str] = None
    answers: List[SubmissionAnswerResponse] = []
    
    class Config:
        from_attributes = True

class SubjectPerformance(BaseModel):
    subject: str
    average_score: float
    quizzes_taken: int
    
class AnalyticsResponse(BaseModel):
    overall_average: float
    subject_breakdown: List[SubjectPerformance]
    recent_scores: List[float] # Last 5 scores for trend
    
    class Config:
        from_attributes = True
