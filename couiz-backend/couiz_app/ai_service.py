import os
import json
import logging
import requests

logger = logging.getLogger(__name__)

def get_quota_fallback_data(language: str):
    """
    Returns a clean offline explanation and 2 quiz questions when Gemini REST API HTTP 429 Rate Quota limit is hit.
    """
    explanation = (
        f"### [Offline Breakdown: Rate Quota Limited]\n\n"
        f"AI generation is temporarily limited by rate quota (HTTP 429). Enjoy this offline breakdown!\n\n"
        f"### Key Snippet Analysis ({language}):\n"
        f"1. **Language Structure**: Written in `{language}` focusing on control flow, data transformations, and algorithm execution.\n"
        f"2. **Complexity Analysis**: Time complexity is baseline O(1) / O(N) depending on input length.\n\n"
        f"*Note: You can click 'Refresh AI ↻' anytime to retry live Gemini API analysis once your quota resets.*"
    )
    questions = [
        {
            "text": f"Which programming language is this code snippet written in?",
            "choices": [
                {"text": language, "is_correct": True},
                {"text": "Assembly", "is_correct": False},
                {"text": "COBOL", "is_correct": False},
                {"text": "Fortran", "is_correct": False},
            ]
        },
        {
            "text": "Why is this offline explanation displayed?",
            "choices": [
                {"text": "Live Gemini API rate limit (HTTP 429) was reached, displaying offline breakdown.", "is_correct": True},
                {"text": "The database was deleted.", "is_correct": False},
                {"text": "The server has no power.", "is_correct": False},
                {"text": "No code snippet was submitted.", "is_correct": False},
            ]
        }
    ]
    return explanation, questions


def generate_ai_explanation_and_quiz(language: str, code_content: str):
    """
    Sends code snippet directly to Google Gemini REST API synchronously using requests.post().
    Enforces a 60-second timeout ('timeout=60').
    Catches HTTP 429 (Quota Exceeded) responses explicitly and returns valid fallback data gracefully without crashing.
    """
    if not code_content or not code_content.strip():
        logger.error("[AI SERVICE VALIDATION]: Code snippet content is empty or missing.")
        raise ValueError("Code snippet content is empty or missing.")

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or not api_key.strip() or api_key.strip() == "your_gemini_api_key_here":
        logger.error("[AI SERVICE CONFIG]: GEMINI_API_KEY environment variable is missing or invalid.")
        raise ValueError("GEMINI_API_KEY environment variable is not configured in couiz-backend/.env")

    logger.info(f"[AI SERVICE START]: Initializing Gemini REST API POST request for {language} snippet (len: {len(code_content)} chars)...")

    prompt = (
        f"You are an expert computer science instructor and code analyst.\n"
        f"Analyze the following {language} code snippet and return ONLY a valid raw JSON object matching the requested schema.\n"
        f"DO NOT include markdown code blocks, backticks, or ```json formatting in your response.\n\n"
        f"Language: {language}\n"
        f"Code Snippet:\n{code_content.strip()}\n\n"
        f"JSON Schema Format:\n"
        f"{{\n"
        f'  "explanation": "Comprehensive markdown string detailing core functionality, key algorithmic steps, and time/space complexity.",\n'
        f'  "questions": [\n'
        f'    {{\n'
        f'      "text": "Question statement testing concepts from this code snippet",\n'
        f'      "choices": [\n'
        f'        {{ "text": "Choice 1 text", "is_correct": true }},\n'
        f'        {{ "text": "Choice 2 text", "is_correct": false }},\n'
        f'        {{ "text": "Choice 3 text", "is_correct": false }},\n'
        f'        {{ "text": "Choice 4 text", "is_correct": false }}\n'
        f'      ]\n'
        f'    }}\n'
        f'  ]\n'
        f'}}\n'
        f"Provide exactly 10 questions with 4 choices each."
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key.strip()}"
    headers = {
        "Content-Type": "application/json"
    }
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json"
        }
    }

    try:
        logger.info("[AI SERVICE REST CALL]: Executing synchronous requests.post with timeout=60...")
        res = requests.post(url, headers=headers, json=payload, timeout=60)
        logger.info(f"[AI SERVICE REST RESPONSE]: Received HTTP status {res.status_code} from Gemini REST API.")

        # Requirement 2: Handle HTTP 429 Quota Limits gracefully
        if res.status_code == 429 or "429" in res.text or "RESOURCE_EXHAUSTED" in res.text or "Quota" in res.text:
            logger.warning("[AI SERVICE 429]: Gemini API rate quota limit hit (HTTP 429). Returning clean offline breakdown.")
            return get_quota_fallback_data(language)

        if res.status_code != 200:
            error_body = res.text[:300]
            logger.error(f"[AI SERVICE FAILURE]: Gemini REST API returned HTTP {res.status_code}: {error_body}")
            raise RuntimeError(f"Gemini REST API returned HTTP status {res.status_code}: {error_body}")

        response_json = res.json()
        candidates = response_json.get("candidates", [])
        if not candidates:
            logger.error(f"[AI SERVICE FAILURE]: No candidates returned in Gemini REST API response: {response_json}")
            raise RuntimeError("Gemini REST API returned no candidates.")

        raw_text = candidates[0]["content"]["parts"][0]["text"].strip()

    except requests.exceptions.Timeout as t_err:
        logger.error("[AI SERVICE TIMEOUT]: Direct requests.post call timed out after 60 seconds.", exc_info=True)
        raise TimeoutError("Gemini REST API request timed out after 60 seconds.")
    except requests.exceptions.RequestException as r_err:
        logger.error(f"[AI SERVICE REQUEST ERROR]: requests.post network error: {r_err}", exc_info=True)
        raise RuntimeError(f"Gemini REST API Network Error: {str(r_err)}")
    except Exception as err:
        logger.error(f"[AI SERVICE ERROR]: Unexpected failure during Gemini REST API call: {err}", exc_info=True)
        raise RuntimeError(f"Gemini REST API Error: {str(err)}")

    # Clean markdown block formatting (```json and ```) if present
    if raw_text.startswith("```"):
        first_newline = raw_text.find("\n")
        if first_newline != -1:
            raw_text = raw_text[first_newline + 1:]
    if raw_text.endswith("```"):
        raw_text = raw_text[:-3]
    raw_text = raw_text.strip()

    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as j_err:
        logger.error(f"[AI SERVICE PARSE ERROR]: JSONDecodeError: {j_err}. Raw text preview: {raw_text[:200]}")
        raise ValueError(f"Failed to parse Gemini REST API JSON output: {str(j_err)}")

    explanation = data.get("explanation", "")
    questions = data.get("questions", [])

    if not explanation:
        logger.error("[AI SERVICE PARSE ERROR]: Explanation string is empty in JSON response.")
        raise ValueError("Gemini REST API returned empty explanation text.")

    if not questions or len(questions) < 1:
        logger.error("[AI SERVICE PARSE ERROR]: Questions list is empty in JSON response.")
        raise ValueError("Gemini REST API failed to return quiz questions for this snippet.")

    logger.info(f"[AI SERVICE COMPLETE]: Successfully extracted live explanation and {len(questions)} quiz questions via REST API.")
    return explanation, questions
