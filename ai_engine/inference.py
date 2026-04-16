import json
import os
import tempfile

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import PeftModel

class AIInferenceService:
    def log_debug(self, msg):
        log_path = os.path.join(tempfile.gettempdir(), "ai_engine_debug.log")
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(f"{msg}\n")

    def __init__(self, model_path="edu_lora_model"):
        self.log_debug(f"Initializing AIInferenceService with path: {model_path}")
        print(f"Loading inference model from {model_path}...")
        
        if torch.backends.mps.is_available():
            self.device = "mps"
        elif torch.cuda.is_available():
            self.device = "cuda"
        else:
            self.device = "cpu"
            
        self.log_debug(f"Inference Device set to: {self.device}")

        # Base model 
        base_model_name = "unsloth/Llama-3.2-3B-Instruct"
        
        try:
            # Load Base Model
            # Use float16 for MPS/CUDA to save memory (Crucial for 8GB/16GB Macs)
            # Use float32 for CPU stability
            dtype = torch.float32
            if torch.backends.mps.is_available() or torch.cuda.is_available():
                dtype = torch.float16
                
            self.base_model = AutoModelForCausalLM.from_pretrained(
                base_model_name,
                torch_dtype=dtype, 
                trust_remote_code=True
            )
            self.tokenizer = AutoTokenizer.from_pretrained(base_model_name)
            self.tokenizer.pad_token = self.tokenizer.eos_token
            
            # Load Adapters
            # Load Adapters
            if model_path and os.path.exists(model_path):
                self.log_debug(f"Loading PEFT adapters from {model_path}...")
                self.model = PeftModel.from_pretrained(self.base_model, model_path)
            else:
                self.log_debug("No adapters found or path invalid, using base model.")
                self.model = self.base_model
                
            # Move final model to target device (MPS/CUDA)
            try:
                self.log_debug(f"Attempting to move model to {self.device}...")
                self.model.to(self.device)
                if self.device == "cpu":
                    self.model.float() # Force float32 on CPU for stability
                self.log_debug(f"Model successfully moved to {self.device}.")
            except Exception as e:
                self.log_debug(f"Failed to move to {self.device}: {e}. Falling back to CPU.")
                self.device = "cpu"
                self.model.to("cpu")
                self.model.float()
                
            self.model.eval()
            self.log_debug("Model loaded successfully.")
        except Exception as e:
            self.log_debug(f"Critical Error loading model: {e}")
            print(f"CRITICAL MODEL LOAD ERROR: {e}")
            # Identify mismatch
            if "size mismatch" in str(e):
                 print("Hint: The base model set in inference.py does not match the model used for training the adapter.")
            import traceback
            self.log_debug(traceback.format_exc())
            traceback.print_exc()
            self.model = None

    def ask_model(self, prompt, max_tokens=300):
        # User's exact generation logic
        inputs = self.tokenizer(
            prompt,
            return_tensors="pt",
            truncation=True
        ).to(self.device)

        try:
            with torch.no_grad():
                outputs = self.model.generate(
                    **inputs,
                    max_new_tokens=max_tokens,
                    temperature=0.7,
                    do_sample=True,
                    top_p=0.9,
                    pad_token_id=self.tokenizer.eos_token_id
                )
        except RuntimeError as e:
            if "probability tensor contains either `inf`, `nan`" in str(e):
                print("Warning: Stability error in sampling (common on MPS). Retrying with greedy decoding.")
                with torch.no_grad():
                    outputs = self.model.generate(
                        **inputs,
                        max_new_tokens=max_tokens,
                        do_sample=False, # Stable fallback
                        pad_token_id=self.tokenizer.eos_token_id
                    )
            else:
                raise e

        full_output = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
        if full_output.startswith(prompt):
            return full_output[len(prompt):].strip()
        return full_output.strip()

    def generate_assessment(self, mode, **kwargs):
        if not self.model:
            return {"error": "Model not loaded"}

        user_prompt = kwargs.get('prompt', '').lower()
        
        # --- INTELLIGENT PARSING ---
        # Check if prompt contains multiple segments (comma separated or 'and')
        # Example: "3 easy short mcq questions, 2 medium long apply, 1 hard long remember"
        
        import re
        
        # 1. Base Metadata Parsing (Global Context)
        assignment_title = kwargs.get('topic', 'Assessment')
        topic_match = re.search(r'(?:on|about|for)\s+([a-zA-Z\s]+)', user_prompt)
        if topic_match:
            assignment_title = topic_match.group(1).strip().title()
            
        class_match = re.search(r'(?:class|grade|standard|std)\s+(\d+)', user_prompt)
        if class_match:
            kwargs['grade'] = int(class_match.group(1))

        subject_match = re.search(r'subject\s+([a-zA-Z]+)', user_prompt)
        if subject_match:
            kwargs['subject'] = subject_match.group(1).title()

        # 2. Segment Parsing
        # Split by comma or 'and ' (with space to avoid breaking words like 'understand')
        segments = re.split(r',|\sand\s', user_prompt)
        
        questions_plan = []
        
        # Helper to parse a segment
        def parse_segment(segment):
            plan_count = 1
            # extraction logic
            count_match = re.search(r'(\d+)', segment)
            if count_match:
                plan_count = int(count_match.group(1))
            
            p_type = kwargs.get('type', 'Short Answer')
            if "mcq" in segment or "multiple choice" in segment: p_type = "MCQ"
            elif "short" in segment: p_type = "Short Answer"
            elif "long" in segment: p_type = "Long Answer"
            elif "true" in segment: p_type = "True / False"
            elif "fill" in segment: p_type = "Fill in the Blanks"
            
            p_diff = kwargs.get('difficulty', 'Medium')
            if "easy" in segment: p_diff = "Easy"
            elif "medium" in segment: p_diff = "Medium"
            elif "hard" in segment: p_diff = "Hard"
            
            p_bloom = kwargs.get('bloom_level', 'Understand')
            if "remember" in segment: p_bloom = "Remember"
            elif "understand" in segment: p_bloom = "Understand"
            elif "apply" in segment: p_bloom = "Apply"
            elif "analyze" in segment: p_bloom = "Analyze"
            elif "evaluate" in segment: p_bloom = "Evaluate"
            elif "create" in segment: p_bloom = "Create"
            
            return [{"type": p_type, "diff": p_diff, "bloom": p_bloom} for _ in range(plan_count)]

        # If simple prompt (no numbers implying specific breakdown), use default logic or parse once
        if len(segments) == 1 and not re.search(r'\d+', user_prompt):
             # Just use the default kwargs + simple parse
             total_count = kwargs.get('count', 1) # Default from request if not in prompt
             # Try to find count in prompt again just in case
             c_match = re.search(r'(\d+)', user_prompt)
             if c_match: total_count = int(c_match.group(1))
             
             base_plan = parse_segment(user_prompt)[0] # Parse attributes
             questions_plan = [base_plan for _ in range(total_count)]
        else:
            # Complex Multi-Segment Parsing
            for seg in segments:
                if not seg.strip(): continue
                questions_plan.extend(parse_segment(seg))
                
        # Fallback if plan is empty
        if not questions_plan:
             questions_plan = [{"type": "Short Answer", "diff": "Medium", "bloom": "Understand"}]

        # STRICT GENERATION PLAN
        marks_map = {"MCQ": 1, "True / False": 1, "Fill in the Blanks": 1, "Short Answer": 2, "Long Answer": 5}
        
        generated_questions = []
        
        print(f"Generating {len(questions_plan)} questions with plan: {questions_plan}")
        
        for idx, plan in enumerate(questions_plan):
            current_params = kwargs.copy()
            current_params['bloom_level'] = plan['bloom']
            current_params['difficulty'] = plan['diff']
            current_params['prompt'] = f"Topic: {assignment_title}. Question Type: {plan['type']}. Bloom Level: {plan['bloom']}."
            if plan['type'] == "MCQ":
                 current_params['prompt'] += " Provide 4 options and the correct answer."
            
            prompt = self._build_ai_prompt(current_params)
            
            try:
                raw_result = self.ask_model(prompt)
                print(f"Question {idx+1} Raw: {raw_result}")
                
                 # CLEANUP LOGIC
                q_text = raw_result
                a_text = "See question text"
                explanation = "Generatd by AI"
                
                # 1. Handle <expected_output> (Standard for your model)
                parsed_json = None
                if "<expected_output>" in raw_result:
                    try:
                        inner_content = raw_result.split("<expected_output>")[1].split("</expected_output>")[0].strip()
                        parsed_json = json.loads(inner_content)
                    except Exception:
                        pass
                
                if parsed_json:
                    q_text = parsed_json.get("question", q_text)
                    a_text = parsed_json.get("answer", a_text)
                    explanation = parsed_json.get("explanation", parsed_json.get("explanation", "")) 
                    
                # 2. Fallback pattern
                elif "Answer:" in raw_result:
                    parts = raw_result.split("Answer:")
                    q_text = parts[0].replace("Question:", "").strip()
                    a_text = parts[1].strip()
                
                generated_questions.append({
                    "question_no": idx + 1,
                    "type": plan['type'],
                    "bloom_level": plan['bloom'],
                    "difficulty": plan['diff'],
                    "marks": marks_map.get(plan['type'], 2),
                    "question": q_text,
                    "correct_answer": a_text,
                    "explanation": explanation
                })
            except Exception as e:
                print(f"Error generating question {idx+1}: {e}")
                generated_questions.append({
                    "question_no": idx + 1,
                    "type": plan['type'],
                    "bloom_level": plan['bloom'],
                    "difficulty": plan['diff'],
                    "marks": plan['marks'],
                    "question": "Error generating question.",
                    "correct_answer": "N/A",
                })
            
        return {
            "mode": mode,
            "assignment_title": assignment_title,
            "class": str(kwargs.get('grade', '10')),
            "subject": kwargs.get('subject', 'General'),
            "questions": generated_questions
        }
    def _build_ai_prompt(self, params):
        # User's exact prompt format
        return """You are an educational AI trained on NCERT curriculum.
You generate questions based on Bloom's Taxonomy and difficulty level.

<instruction>
Generate a question and its correct answer.
Subject: {subject}
Grade: {grade}
Topic: {topic}
Difficulty: {difficulty}
Bloom Level: {bloom_level}

Context:
{context}

Rules:
- Generate ONE question.
- Always include the answer.
</instruction>
""".format(
            subject=params.get('subject', 'General'),
            grade=params.get('grade', '10'),
            topic=params.get('topic', 'General'),
            difficulty=params.get('difficulty', 'Medium'),
            bloom_level=params.get('bloom_level', 'Understand'),
            context=params.get('prompt', 'Generate a question.')
        )

    def _run_inference(self, prompt, max_tokens=128):
        # Keep legacy method for compatibility if needed, but ask_model is preferred
        pass

    def grade_answer(self, question, ideal_answer, student_answer):
        if not self.model:
            return "Error: Model not loaded."

        grading_prompt = f"""Instruction:
Evaluate the student's answer based on the ideal answer. Provide a score out of 10 and a brief explanation.

Question: {question}
Ideal Answer: {ideal_answer}
Student Answer: {student_answer}

Evaluation:
"""
        inputs = self.tokenizer(grading_prompt, return_tensors="pt").to(self.device)

        with torch.no_grad():
            outputs = self.model.generate(
                **inputs, 
                max_new_tokens=256,
            )
        return self.tokenizer.decode(outputs[0], skip_special_tokens=True).split("Evaluation:\n")[-1]

if __name__ == "__main__":
    service = AIInferenceService()
    print(
        service.generate_assessment(
            mode="MANUAL_CONFIGURATION",
            subject="Physics",
            grade=12,
            topic="Electric Charges",
            difficulty="easy",
            bloom_level="Remember",
            count=1,
        )
    )
