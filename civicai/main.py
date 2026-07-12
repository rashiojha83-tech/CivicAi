import os
import json
import requests
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

WATSONX_API_KEY = os.getenv("WATSONX_API_KEY")
WATSONX_PROJECT_ID = os.getenv("WATSONX_PROJECT_ID")
WATSONX_REGION = os.getenv("WATSONX_REGION", "eu-de")
WATSONX_MODEL_ID = "meta-llama/llama-3-3-70b-instruct"

WATSONX_URL = f"https://{WATSONX_REGION}.ml.cloud.ibm.com"

app = FastAPI(title="CivicAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_iam_token(api_key: str) -> str:
    resp = requests.post(
        "https://iam.cloud.ibm.com/identity/token",
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        data={
            "grant_type": "urn:ibm:params:oauth:grant-type:apikey",
            "apikey": api_key,
        },
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()["access_token"]


def build_prompt(issue_description: str) -> str:
    return f"""You are CivicAI. Analyze this civic issue: "{issue_description}"

Return ONLY one JSON object. No explanations, no examples, no extra text before or after. Output must start with {{ and end with }} and contain nothing else.

{{
  "issue_type": "Pothole",
  "severity": "High",
  "reason": "short reason here",
  "complaint_text": "short formal complaint here",
  "department": "Road Department"
}}"""


def extract_first_json(generated_text: str) -> dict:
    start = generated_text.find("{")
    if start == -1:
        raise ValueError("No JSON object found")

    depth = 0
    end = start
    for i in range(start, len(generated_text)):
        if generated_text[i] == "{":
            depth += 1
        elif generated_text[i] == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                break

    json_str = generated_text[start:end]
    return json.loads(json_str)


def call_watsonx(prompt: str) -> dict:
    if not WATSONX_API_KEY or not WATSONX_PROJECT_ID:
        raise HTTPException(status_code=500, detail="Missing watsonx credentials in .env")

    token = get_iam_token(WATSONX_API_KEY)

    url = f"{WATSONX_URL}/ml/v1/text/generation?version=2024-05-01"
    payload = {
        "input": prompt,
        "parameters": {
            "decoding_method": "greedy",
            "max_new_tokens": 200,
            "temperature": 0.2,
        },
        "model_id": WATSONX_MODEL_ID,
        "project_id": WATSONX_PROJECT_ID,
    }
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }

    resp = requests.post(url, headers=headers, json=payload, timeout=60)
    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail=f"watsonx error: {resp.text}")

    result = resp.json()
    generated_text = result["results"][0]["generated_text"].strip()

    try:
        return extract_first_json(generated_text)
    except (ValueError, json.JSONDecodeError):
        return {
            "issue_type": "Unknown",
            "severity": "Medium",
            "reason": "Could not parse AI response cleanly.",
            "complaint_text": generated_text[:300],
            "department": "Road Department",
        }


@app.get("/")
def root():
    return {"status": "CivicAI backend is running"}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    description = (
        f"An image named '{file.filename}' was uploaded showing a civic issue "
        f"on a public road or area. Analyze it as a typical pothole, garbage pile, "
        f"water leakage, or broken streetlight situation and produce the most "
        f"plausible structured report."
    )

    prompt = build_prompt(description)
    result = call_watsonx(prompt)
    return result


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)