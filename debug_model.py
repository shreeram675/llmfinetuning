import sys
import os
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import PeftModel

# Add current dir and parent to path for imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

def test_load():
    model_path = "ai_engine/lora_model"
    base_model_name = "microsoft/phi-2"
    
    print(f"Loading {base_model_name}...")
    try:
        tokenizer = AutoTokenizer.from_pretrained(base_model_name)
        model = AutoModelForCausalLM.from_pretrained(
            base_model_name,
            torch_dtype=torch.float32,
            trust_remote_code=True
        )
        print("Base model loaded.")
        
        print(f"Loading Peft adapters from {model_path}...")
        if os.path.exists(model_path):
            model = PeftModel.from_pretrained(model, model_path)
            print("Adapters loaded successfully.")
        else:
            print(f"Path not found: {model_path}")
            
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_load()
