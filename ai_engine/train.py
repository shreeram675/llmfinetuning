import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, TrainingArguments, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training, TaskType, PeftModel
from trl import SFTTrainer
from preprocess import load_and_preprocess_data
import os

def train():
    # 1. Configuration
    # Switching to Phi-2 (2.7B) which fits better on Mac and doesn't force CUDA quantization
    model_name = "microsoft/phi-2" 
    output_dir = "lora_model"
    
    print(f"Loading model: {model_name}...")
    
    # Determine device
    if torch.backends.mps.is_available():
        device = "mps"
        print("Using MPS (Metal Performance Shaders) acceleration for macOS.")
    elif torch.cuda.is_available():
        device = "cuda"
        print("Using CUDA.")
    else:
        device = "cpu"
        print("Using CPU.")

    tokenizer = AutoTokenizer.from_pretrained(model_name)
    tokenizer.pad_token = tokenizer.eos_token
    
    # Load Model (No bitsandbytes 4-bit on Mac)
    model = AutoModelForCausalLM.from_pretrained(
        model_name,
        device_map="auto", 
        torch_dtype=torch.float16 if device == "mps" else torch.float32,
        trust_remote_code=True
    )
    
    # Prepare for LoRA
    # model = prepare_model_for_kbit_training(model) # Not needed if not using int8/4
    
    lora_config = LoraConfig(
        r=16,
        lora_alpha=16,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj"], # Phi-2 compatible modules (heuristic) or let peft handle it
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )
    
    model = get_peft_model(model, lora_config)
    model.print_trainable_parameters()

    # 3. Load Data
    print("Loading dataset...")
    dataset_path = "../datasets/ncert_cleaned_with_bloom.csv" 
    dataset = load_and_preprocess_data(dataset_path)

    # 4. Training Arguments
    print("Starting training...")
    from trl import SFTConfig

    # 4. Training Arguments
    print("Starting training...")
    
    # Use SFTConfig instead of TrainingArguments used for TRL
    training_args = SFTConfig(
        output_dir=output_dir,
        dataset_text_field="text", # Correctly placed in Config
        max_length=1024,       # Renamed from max_seq_length per error suggestion
        per_device_train_batch_size=2,
        gradient_accumulation_steps=4,
        max_steps=150, 
        learning_rate=2e-4,
        fp16=False,
        bf16=False, 
        logging_steps=5,
        optim="adamw_torch",
        save_strategy="no",
        packing=False
    )
    
    trainer = SFTTrainer(
        model=model,
        train_dataset=dataset,
        processing_class=tokenizer, # 'tokenizer' arg is deprecated in favor of 'processing_class'
        args=training_args,
        peft_config=lora_config,
    )

    trainer.train()
    print("Training complete!")

    # 5. Save Model
    print("Saving model adapters...")
    trainer.model.save_pretrained(output_dir)
    tokenizer.save_pretrained(output_dir)

if __name__ == "__main__":
    train()
