from fastapi import FastAPI

app = FastAPI(title="Lumora AI Service")


@app.get("/")
def root():
    return {
        "message": "Lumora AI Service"
    }


@app.get("/health")
def health():
    return {
        "status": "ok"
    }