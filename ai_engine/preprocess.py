import pandas as pd
from datasets import Dataset

def format_instruction(row):
    """
    Converts a dataset row into the instruction format.
    """
    return f"""Instruction:
Generate a question and answer for the given inputs.

Inputs:
Subject: {row['subject']}
Grade: {row['grade']}
Topic: {row['topic']}
Difficulty: {row['difficulty']}
Bloom Level: {row['bloom_level']}

Output:
Question: {row['question']}
Answer: {row['answer']}"""

def load_and_preprocess_data(file_path):
    """
    Loads the CSV dataset and converts it to a Hugging Face Dataset with an 'text' column.
    """
    df = pd.read_csv(file_path)
    
    # Ensure all required columns exist
    required_cols = ['subject', 'grade', 'topic', 'difficulty', 'bloom_level', 'question', 'answer']
    if not all(col in df.columns for col in required_cols):
        raise ValueError(f"Dataset missing one of the required columns: {required_cols}")

    # Create the instruction text column
    df['text'] = df.apply(format_instruction, axis=1)
    
    # Convert to Hugging Face Dataset
    dataset = Dataset.from_pandas(df)
    return dataset

if __name__ == "__main__":
    # Test the preprocessing
    dataset_path = "../datasets/ncert_cleaned_with_bloom.csv"
    try:
        dataset = load_and_preprocess_data(dataset_path)
        print(f"Successfully loaded dataset with {len(dataset)} examples.")
        print("Sample Entry:")
        print(dataset[0]['text'])
    except Exception as e:
        print(f"Error processing data: {e}")
