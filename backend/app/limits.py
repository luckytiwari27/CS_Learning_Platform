import time

from fastapi import HTTPException, Request

hits: dict[str, list[float]] = {}


def limiter(name: str, per_minute: int):
    def check(request: Request):
        ip = request.headers.get("x-forwarded-for", "local").split(",")[0]
        key, now = f"{name}:{ip}", time.time()
        recent = [t for t in hits.get(key, []) if now - t < 60]
        if len(recent) >= per_minute:
            raise HTTPException(429, "Too many requests. Wait a minute.")
        hits[key] = recent + [now]
    return check