import os
import json
import logging
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

# Pydantic Schemas for Google GenAI Structured Output Enforcement
class ChoiceSchema(BaseModel):
    text: str = Field(description="Option text")
    is_correct: bool = Field(description="Boolean flag indicating if this is the correct answer. Exactly one choice per question must be true.")

class QuestionSchema(BaseModel):
    text: str = Field(description="Quiz question statement testing concepts from the code snippet")
    choices: list[ChoiceSchema] = Field(description="List of exactly 4 choices for the question")

class AnalysisQuizSchema(BaseModel):
    explanation: str = Field(description="Comprehensive markdown explanation detailing functionality, key steps, and time/space complexity")
    questions: list[QuestionSchema] = Field(description="List of exactly 10 multiple choice questions")


def generate_ai_explanation_and_quiz(language: str, code_content: str):
    """
    Sends code snippet to Google Gemini API using official Google GenAI SDK,
    enforcing structured JSON output containing an explanation and exactly 10 quiz questions.
    Raises ValueError if GEMINI_API_KEY is not configured or if fewer than 10 questions are returned.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or not api_key.strip() or api_key.strip() == "your_gemini_api_key_here":
        raise ValueError("GEMINI_API_KEY environment variable is not configured. Please set a valid GEMINI_API_KEY in couiz-backend/.env")

    client = genai.Client(api_key=api_key.strip())
    
    prompt = (
        f"You are an expert computer science instructor and code analyst.\n"
        f"Analyze the following {language} code snippet:\n\n"
        f"```{language}\n{code_content}\n```\n\n"
        "Provide:\n"
        "1. A comprehensive markdown explanation detailing core functionality, key algorithmic steps, and time/space complexity.\n"
        "2. Exactly 10 multiple-choice quiz questions testing concepts from this snippet. Each question must have 4 choice options with exactly 1 marked correct."
    )
    
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=AnalysisQuizSchema,
            temperature=0.2,
        )
    )
    
    raw_text = response.text.strip()
    if raw_text.startswith("```"):
        lines = raw_text.splitlines()
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].startswith("```"):
            lines = lines[:-1]
        raw_text = "\n".join(lines).strip()

    data = json.loads(raw_text)
    explanation = data.get("explanation", "")
    questions = data.get("questions", [])
    
    if not explanation or len(questions) != 10:
        raise ValueError(f"Gemini API returned {len(questions)} questions. Expected exactly 10 questions.")
        
    return explanation, questions
