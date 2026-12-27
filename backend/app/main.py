import io, os, time
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import func
from .db import Base, engine, SessionLocal
from .models import Event
from .services.he import ckks_sum, HEUnavailable
from .services.zk import circuit_status

Base.metadata.create_all(bind=engine)
app = FastAPI(title="PRIVACYFORGE AI", version="1.0.0",
              description="Privacy-preserving computation and proof research platform")
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"],
                   allow_headers=["*"])

class ValuesIn(BaseModel):
    values: list[float] = Field(min_length=1, max_length=4096)
class AssistantIn(BaseModel):
    question: str
    experiment: dict = {}
class RiskIn(BaseModel):
    checks: dict[str, bool]

def record(kind, status, duration=None, details=""):
    db=SessionLocal()
    try:
        db.add(Event(kind=kind,status=status,duration_ms=duration,details=details[:500]))
        db.commit()
    finally: db.close()

@app.get("/api/health")
def health(): return {"status":"ok","name":"PRIVACYFORGE AI"}

@app.get("/api/dashboard")
def dashboard():
    db=SessionLocal()
    try:
        rows=db.query(Event.kind, Event.status, func.count(Event.id)).group_by(Event.kind,Event.status).all()
        events=db.query(Event).order_by(Event.id.desc()).limit(8).all()
        metrics={"computations":0,"successful_computations":0,"proofs_generated":0,
                 "verified_proofs":0,"rejected_proofs":0}
        for kind,status,count in rows:
            if kind=="he": metrics["computations"]+=count
            if kind=="he" and status=="success": metrics["successful_computations"]+=count
            if kind=="zk": metrics["proofs_generated"]+=count
            if kind=="zk" and status=="verified": metrics["verified_proofs"]+=count
            if kind=="zk" and status=="rejected": metrics["rejected_proofs"]+=count
        durations=[e.duration_ms for e in events if e.duration_ms is not None]
        metrics["recent_events"]=[{"kind":e.kind,"status":e.status,"duration_ms":e.duration_ms,
                                   "created_at":e.created_at.isoformat()} for e in events]
        metrics["average_recent_duration_ms"]=sum(durations)/len(durations) if durations else None
        return metrics
    finally: db.close()

@app.post("/api/he/sum")
def he_sum(payload: ValuesIn):
    start=time.perf_counter()
    try: result=ckks_sum(payload.values)
    except HEUnavailable as e:
        record("he","unavailable",None,str(e)); raise HTTPException(503,str(e))
    except ValueError as e: raise HTTPException(422,str(e))
    record("he","success",result["total_ms"],"CKKS sum")
    return result

@app.get("/api/zk/status")
def zk_status(): return circuit_status()

@app.post("/api/dataset/preview")
async def dataset_preview(file: UploadFile=File(...)):
    if not file.filename.lower().endswith(".csv"): raise HTTPException(415,"Only CSV files are accepted.")
    raw=await file.read(5*1024*1024+1)
    if len(raw)>5*1024*1024: raise HTTPException(413,"CSV exceeds 5 MB limit.")
    try:
        import pandas as pd
        frame=pd.read_csv(io.BytesIO(raw)).select_dtypes(include="number")
        return {"numeric_columns":list(frame.columns),"rows":frame.head(10).replace({float("nan"):None}).to_dict(orient="records"),
                "row_count":int(len(frame))}
    except Exception as e: raise HTTPException(400,f"Unable to parse CSV: {e}")

@app.post("/api/assistant")
def assistant(payload: AssistantIn):
    q=payload.question.lower()
    if "ckks" in q or "homomorphic" in q:
        answer="CKKS supports approximate arithmetic on encrypted real/complex vectors. Results may contain numerical error; multiplication consumes noise budget and requires parameter planning."
    elif "zero" in q or "proof" in q:
        answer="A zero-knowledge proof demonstrates a statement about a private witness. The verifier should validate the proof against the exact public inputs; never treat a UI status or AI explanation as verification."
    elif "bgv" in q or "bfv" in q:
        answer="BFV/BGV target exact modular integer arithmetic. They are not drop-in replacements for CKKS approximate real-number workloads."
    else:
        answer="Use the experiment metrics supplied to interpret performance. Keep keys and witnesses server-side; verify cryptographic outputs with the cryptographic library, not this assistant."
    return {"answer":answer,"mode":"local-rule-based","used_experiment_data":bool(payload.experiment)}

@app.post("/api/risk")
def risk(payload: RiskIn):
    controls={"secret_keys_server_side":20,"private_witnesses_not_logged":20,
              "tls_enabled":15,"retention_limited":15,"rbac_enabled":15,
              "uploads_validated":15}
    score=sum(weight for key,weight in controls.items() if payload.checks.get(key,False))
    return {"score":score,"classification":"Lower checklist risk" if score>=80 else "Needs review" if score>=50 else "High checklist risk",
            "max_score":100,"disclaimer":"Educational checklist only; not a security certification.",
            "missing_controls":[k for k in controls if not payload.checks.get(k,False)]}

@app.get("/api/reports/events.csv")
def events_csv():
    from fastapi.responses import StreamingResponse
    import csv
    db=SessionLocal()
    try:
        out=io.StringIO(); w=csv.writer(out)
        w.writerow(["kind","status","duration_ms","created_at"])
        for e in db.query(Event).order_by(Event.id.desc()).all():
            w.writerow([e.kind,e.status,e.duration_ms,e.created_at.isoformat()])
        out.seek(0)
        return StreamingResponse(iter([out.getvalue()]),media_type="text/csv",
                                 headers={"Content-Disposition":"attachment; filename=privacyforge-events.csv"})
    finally: db.close()
