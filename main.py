# backend/main.py

from fastapi import FastAPI, Form, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx
import os
from pathlib import Path

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for dev — in production narrow this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3"

# optional: directory to save uploads
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@app.post("/ask")
async def ask(
    question: str = Form(...),
    image: UploadFile = None,
    file: UploadFile = None
):
    # Validate question
    if question is None or question.strip() == "":
        raise HTTPException(status_code=400, detail="No question provided")

    # (Optional) Save uploaded image/file
    saved_files = {}
    if image:
        image_path = UPLOAD_DIR / image.filename
        with open(image_path, "wb") as f:
            content = await image.read()
            f.write(content)
        saved_files['image'] = str(image_path)

    if file:
        file_path = UPLOAD_DIR / file.filename
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        saved_files['file'] = str(file_path)

    # Call Ollama API (non-streaming version)
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                OLLAMA_URL,
                json={"model": MODEL_NAME, "prompt": question},
                timeout=60.0
            )
        except httpx.RequestError as e:
            raise HTTPException(status_code=500, detail=f"Ollama request failed: {str(e)}")

    if response.status_code != 200:
        raise HTTPException(status_code=500, detail=f"Ollama responded with status {response.status_code}")

    resp_json = response.json()
    answer = resp_json.get("response") or resp_json.get("answer") or ""
    # Return answer + info about saved files (if any)
    return {"answer": answer, **saved_files}
