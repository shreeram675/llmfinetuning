import google.generativeai as genai
import json
import os

class GeminiService:
    def __init__(self, api_key=None):
        if not api_key:
            # Try getting from env
            api_key = os.getenv("GEMINI_API_KEY")
        
        if not api_key:
            print("Warning: GEMINI_API_KEY not found. Operations will fail if not provided later.")
            
        if api_key:
            genai.configure(api_key=api_key)
            # Using gemini-2.0-flash as it is a valid model name for the current API version
            self.model = genai.GenerativeModel('gemini-2.0-flash')
        else:
            self.model = None

    def generate_assessment(self, mode, **kwargs):
        if not self.model:
            return {"error": "Gemini API Key not configured."}

        # Reuse the prompt logic or build new one. 
        # Since Gemini is smarter, we can be more direct, but adhering to the same JSON structure is crucial.
        
        if mode == "MANUAL_CONFIGURATION":
            prompt = self._build_manual_prompt(kwargs)
        else:
            prompt = self._build_ai_prompt(kwargs.get("prompt", ""))

        try:
            response = self.model.generate_content(prompt)
            raw_output = response.text
            
            # Extract JSON
            json_start = raw_output.find("{")
            json_end = raw_output.rfind("}") + 1
            if json_start != -1 and json_end != -1:
                json_str = raw_output[json_start:json_end]
                
                # Robust cleaning of JSON string
                import re
                # Remove control characters that often break JSON parsing but keep newlines/tabs
                json_str = re.sub(r'[\x00-\x1F\x7F-\x9F]', '', json_str)
                # Ensure we handle potential backslash issues
                try:
                    return json.loads(json_str)
                except json.JSONDecodeError:
                    return json.loads(json_str, strict=False)
            else:
                 print(f"RAW OUTPUT (No JSON found):\n{raw_output}")
                 return {"error": "Could not parse Gemini output as JSON", "raw": raw_output}

        except Exception as e:
            print(f"Gemini API Error: {str(e)}")
            return {"error": f"Gemini API Error: {str(e)}"}

    def _build_manual_prompt(self, params):
        return f"""You are an educational AI expert trained on NCERT (National Council of Educational Research and Training) curriculum for Indian schools.

Your task is to generate curriculum-aligned questions that strictly follow NCERT textbooks and syllabus.

CRITICAL REQUIREMENTS:
1. Questions MUST be based on NCERT textbook content for the specified class
2. Follow Bloom's Taxonomy levels precisely
3. Align difficulty with NCERT exam patterns
4. Use terminology and concepts from NCERT books
5. Include proper explanations referencing NCERT chapters

INPUTS:
Class: {params.get('grade')}
Subject: {params.get('subject')}
Topic: {params.get('topic')}
Bloom Level: {params.get('bloom_level')}
Difficulty: {params.get('difficulty')}
Number of Questions: {params.get('count')}

BLOOM'S TAXONOMY GUIDE:
- Remember: Recall facts, terms, basic concepts (e.g., "Define...", "List...")
- Understand: Explain ideas, concepts (e.g., "Explain why...", "Describe...")
- Apply: Use information in new situations (e.g., "Calculate...", "Solve...")
- Analyze: Draw connections, examine relationships (e.g., "Compare...", "Analyze...")
- Evaluate: Justify decisions, critique (e.g., "Evaluate...", "Justify...")
- Create: Produce new work, design solutions (e.g., "Design...", "Propose...")

DIFFICULTY LEVELS:
- Easy: Direct recall from NCERT, basic concepts
- Medium: Application of concepts, 2-step problems
- Hard: Complex analysis, multi-concept integration

OUTPUT FORMAT (STRICT JSON):
{{
  "mode": "MANUAL_CONFIGURATION",
  "assignment_title": "{params.get('topic')} Assessment - Class {params.get('grade')}",
  "class": "{params.get('grade')}",
  "subject": "{params.get('subject')}",
  "questions": [
    {{
      "question_no": 1,
      "type": "MCQ" or "Short Answer" or "Long Answer",
      "bloom_level": "{params.get('bloom_level')}",
      "difficulty": "{params.get('difficulty')}",
      "marks": 1 or 2 or 5,
      "question": "Clear, NCERT-aligned question text",
      "correct_answer": "Detailed answer with NCERT references",
      "explanation": "Why this answer is correct, with NCERT chapter/concept reference",
      "grading_criteria": "How to evaluate student responses"
    }}
  ]
}}

Generate exactly {params.get('count')} questions. Return ONLY valid JSON, no additional text.
"""

    def _build_ai_prompt(self, user_prompt):
        return f"""You are an educational AI expert trained on NCERT (National Council of Educational Research and Training) curriculum for Indian schools.

Your task is to generate curriculum-aligned questions that strictly follow NCERT textbooks and syllabus.

CRITICAL REQUIREMENTS:
1. Parse the teacher's instruction carefully
2. Questions MUST be based on NCERT textbook content
3. Follow Bloom's Taxonomy levels precisely
4. Use terminology and concepts from NCERT books
5. Include proper explanations referencing NCERT chapters

TEACHER'S INSTRUCTION:
{user_prompt}

BLOOM'S TAXONOMY GUIDE:
- Remember: Recall facts, terms, basic concepts (e.g., "Define...", "List...")
- Understand: Explain ideas, concepts (e.g., "Explain why...", "Describe...")
- Apply: Use information in new situations (e.g., "Calculate...", "Solve...")
- Analyze: Draw connections, examine relationships (e.g., "Compare...", "Analyze...")
- Evaluate: Justify decisions, critique (e.g., "Evaluate...", "Justify...")
- Create: Produce new work, design solutions (e.g., "Design...", "Propose...")

TASK:
1. Extract: Class, Subject, Topic, Number of questions, Difficulty, Bloom levels, Question types
2. Generate NCERT-aligned questions matching the teacher's requirements
3. If not specified, use: Class 10, Medium difficulty, Understand level

OUTPUT FORMAT (STRICT JSON):
{{
  "mode": "AI_PROMPT",
  "assignment_title": "Appropriate title based on topic",
  "class": "Inferred or specified class",
  "subject": "Inferred or specified subject",
  "questions": [
    {{
      "question_no": 1,
      "type": "MCQ" or "Short Answer" or "Long Answer",
      "bloom_level": "Remember/Understand/Apply/Analyze/Evaluate/Create",
      "difficulty": "Easy/Medium/Hard",
      "marks": 1 or 2 or 5,
      "question": "Clear, NCERT-aligned question text",
      "correct_answer": "Detailed answer with NCERT references",
      "explanation": "Why this answer is correct, with NCERT chapter/concept reference",
      "grading_criteria": "How to evaluate student responses"
    }}
  ]
}}

Return ONLY valid JSON, no additional text.
"""
