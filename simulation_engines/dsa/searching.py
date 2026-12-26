"""Deterministic binary search trace."""


def binary_search_trace(values: list[int], target: int) -> dict:
    a = sorted(values)
    steps: list[dict] = []
    comparisons = 0
    low, high = 0, len(a) - 1

    def add(action: str, key: str, mid: int | None = None):
        steps.append({
            "simulation_id": f"binary-search-{target}",
            "step_index": len(steps),
            "state": {"array": a, "low": low, "high": high},
            "action": action,
            "highlights": {"active": [] if mid is None else [mid]},
            "metrics": {"comparisons": comparisons},
            "explanation_key": key,
        })

    add("start", "start")
    while low <= high:
        mid = (low + high) // 2
        comparisons += 1
        add("compare", "check_middle", mid)
        if a[mid] == target:
            add("finish", "found", mid)
            return {"steps": steps}
        if a[mid] < target:
            low = mid + 1
            add("narrow", "go_right")
        else:
            high = mid - 1
            add("narrow", "go_left")
    add("finish", "not_found")
    return {"steps": steps}