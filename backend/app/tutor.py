import os

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.app.limits import limiter

router = APIRouter()


class Question(BaseModel):
    topic: str = Field(max_length=100)
    question: str = Field(min_length=3, max_length=500)


@router.post("/api/v1/tutor", dependencies=[Depends(limiter("tutor", 5))])
def ask(body: Question):
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        raise HTTPException(503, "The tutor is not configured")
    model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    rules = ("You are a computer science tutor. Answer in under 120 words, in plain language. "
             "Only answer computer science questions. Say when you are unsure. "
             f"The student is on this page: {body.topic}")
    try:
        res = httpx.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            headers={"x-goog-api-key": key},
            json={"systemInstruction": {"parts": [{"text": rules}]},
                  "contents": [{"parts": [{"text": body.question}]}]},
            timeout=30,
        )
        res.raise_for_status()
        parts = res.json()["candidates"][0]["content"]["parts"]
    except (httpx.HTTPError, KeyError, IndexError):
        raise HTTPException(502, "The tutor could not answer. Try again.")
    return {"answer": "".join(p.get("text", "") for p in parts)}