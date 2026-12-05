from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import time
import random
import os
from google import genai

app = FastAPI(title="AgentSphere Model Gateway")

# API Key environment variable se load hogi
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

class ChatRequest(BaseModel):
    provider: str = "gemini" 
    model: str = "gemini-3.5-flash-lite" # <-- Yahan naya model daala hai
    prompt: str
    max_tokens: Optional[int] = 100

class ChatResponse(BaseModel):
    id: str
    provider: str
    model: str
    content: str
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    latency_ms: int

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "model-gateway"}

@app.post("/v1/chat", response_model=ChatResponse)
async def chat_completion(req: ChatRequest):
    start_time = time.time()
    
    try:
        if req.provider == "gemini":
            # Asli Gemini API Call
            response = client.models.generate_content(
                model=req.model,
                contents=req.prompt,
            )
            content = response.text
            prompt_tokens = len(req.prompt.split()) * 1.5
            completion_tokens = len(content.split()) * 1.5
        else:
            # Mock Response
            content = f"This is a mock response from the {req.model} model. You asked: '{req.prompt}'."
            prompt_tokens = len(req.prompt.split()) * 1.5
            completion_tokens = len(content.split()) * 1.5
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API Error: {str(e)}")
    
    latency = int((time.time() - start_time) * 1000)
    
    return ChatResponse(
        id=f"chatcmpl-{random.randint(1000, 9999)}",
        provider=req.provider,
        model=req.model,
        content=content,
        prompt_tokens=int(prompt_tokens),
        completion_tokens=int(completion_tokens),
        total_tokens=int(prompt_tokens + completion_tokens),
        latency_ms=latency
    )