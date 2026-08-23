from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/api/v1/auth/login")
def login():
    return {"success": True, "token": "demo-token"}

@app.get("/api/v1/intelligence/macro")
def macro():
    return {"data": "demo data"}

