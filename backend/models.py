from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Text, Enum as SQLEnum, Float
from sqlalchemy.orm import relationship
import enum
from database import Base

class UserRole(str, enum.Enum):
    TEACHER = "teacher"
    STUDENT = "student"

class BloomLevel(str, enum.Enum):
    REMEMBER = "Remember"
    UNDERSTAND = "Understand"
    APPLY = "Apply"
    ANALYZE = "Analyze"
    EVALUATE = "Evaluate"
    CREATE = "Create"

class Difficulty(str, enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

class QuestionType(str, enum.Enum):
    MCQ = "MCQ"
    TRUE_FALSE = "True / False"
    FILL_IN_BLANKS = "Fill in the Blanks"
    SHORT_ANSWER = "Short Answer"
    LONG_ANSWER = "Long Answer"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(SQLEnum(UserRole))
    is_active = Column(Boolean, default=True)
    # For students: which standard/class they belong to
    standard = Column(Integer, nullable=True) 

    assignments = relationship("Assignment", back_populates="creator")
    submissions = relationship("Submission", back_populates="student")

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    subject = Column(String)
    grade = Column(Integer)
    topic = Column(String)
    difficulty = Column(SQLEnum(Difficulty))
    bloom_level = Column(SQLEnum(BloomLevel))
    type = Column(SQLEnum(QuestionType), default=QuestionType.MCQ)
    marks = Column(Integer, default=1)
    text = Column(Text)
    answer = Column(Text)
    explanation = Column(Text, nullable=True)
    grading_criteria = Column(Text, nullable=True)
    
    # Optional: Link to a specific assignment if it's not a global question bank
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=True)
    
    assignment = relationship("Assignment", back_populates="questions")

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(String, nullable=True)
    standard = Column(Integer) # The class this is assigned to
    creator_id = Column(Integer, ForeignKey("users.id"))
    
    # Metadata for the assignment
    subject = Column(String, nullable=True)
    topic = Column(String, nullable=True)
    difficulty = Column(SQLEnum(Difficulty), nullable=True)
    bloom_level = Column(SQLEnum(BloomLevel), nullable=True)

    creator = relationship("User", back_populates="assignments")
    questions = relationship("Question", back_populates="assignment")
    submissions = relationship("Submission", back_populates="assignment")

class Submission(Base):
    __tablename__ = "submissions"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"))
    student_id = Column(Integer, ForeignKey("users.id"))
    total_score = Column(Float)
    
    assignment = relationship("Assignment", back_populates="submissions")
    student = relationship("User", back_populates="submissions")
    answers = relationship("SubmissionAnswer", back_populates="submission")
    
    # Teacher Grading
    teacher_comment = Column(Text, nullable=True)
    is_approved = Column(Boolean, default=False)

class SubmissionAnswer(Base):
    __tablename__ = "submission_answers"
    
    id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, ForeignKey("submissions.id"))
    question_id = Column(Integer, ForeignKey("questions.id"))
    student_response = Column(Text)
    score = Column(Float)
    feedback = Column(Text)
    
    submission = relationship("Submission", back_populates="answers")
    question = relationship("Question")
