import os
from typing import Annotated, Literal

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.app.accounts import router as accounts_router
from backend.app.limits import limiter
from backend.app.tutor import router as tutor_router
from simulation_engines.architecture import cpu
from simulation_engines.digital_logic.circuits import CIRCUITS, simulate
from simulation_engines.dsa.searching import binary_search_trace
from simulation_engines.dsa.sorting import SORTS

app = FastAPI(title="CS Learning Platform API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", os.getenv("FRONTEND_URL", "")],
    allow_methods=["GET", "POST", "PUT"],
    allow_headers=["Content-Type", "Authorization"],
)
app.include_router(accounts_router, dependencies=[Depends(limiter("accounts", 60))])
app.include_router(tutor_router)

Value = Annotated[int, Field(ge=-999, le=999)]


class SortRequest(BaseModel):
    values: list[Value] = Field(max_length=30)
    algorithm: Literal["bubble", "selection", "insertion"] = "bubble"


class SearchRequest(BaseModel):
    values: list[Value] = Field(max_length=30)
    target: Value


class CircuitRequest(BaseModel):
    circuit: str
    inputs: dict[str, Literal[0, 1]] = {}


class CpuRequest(BaseModel):
    source: str = Field(max_length=2000)


@app.post("/api/v1/simulations/dsa/sort")
def sort(req: SortRequest):
    return SORTS[req.algorithm](req.values)


@app.post("/api/v1/simulations/dsa/search")
def search(req: SearchRequest):
    return binary_search_trace(req.values, req.target)


@app.post("/api/v1/simulations/digital/circuit")
def circuit(req: CircuitRequest):
    if req.circuit not in CIRCUITS:
        return {"error": "Unknown circuit"}
    return simulate(req.circuit, req.inputs)


@app.post("/api/v1/simulations/architecture/cpu")
def run_cpu(req: CpuRequest):
    try:
        return cpu.simulate(req.source)
    except ValueError as e:
        return {"error": str(e)}


@app.api_route("/", methods=["GET", "HEAD"])
def health():
    return {"status": "ok"}