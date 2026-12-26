"""Deterministic sorting traces. No web or UI code here."""
import hashlib


class Trace:
    def __init__(self, name: str, values: list[int]):
        self.a = list(values)
        self.id = f"{name}-" + hashlib.sha1(repr(self.a).encode()).hexdigest()[:10]
        self.metrics = {"comparisons": 0, "swaps": 0}
        self.steps: list[dict] = []
        self.done: list[int] = []
        self.add("start", "start")

    def add(self, action: str, key: str, active: tuple = ()):
        self.steps.append({
            "simulation_id": self.id,
            "step_index": len(self.steps),
            "state": {"array": list(self.a)},
            "action": action,
            "highlights": {"active": list(active), "sorted": list(self.done)},
            "metrics": dict(self.metrics),
            "explanation_key": key,
        })

    def compare(self, i: int, j: int, key: str):
        self.metrics["comparisons"] += 1
        self.add("compare", key, (i, j))

    def swap(self, i: int, j: int, key: str):
        self.a[i], self.a[j] = self.a[j], self.a[i]
        self.metrics["swaps"] += 1
        self.add("swap", key, (i, j))

    def finish(self) -> dict:
        self.done = list(range(len(self.a)))
        self.add("finish", "finished")
        return {"simulation_id": self.id, "steps": self.steps}


def bubble_sort_trace(values: list[int]) -> dict:
    t = Trace("bubble", values)
    for end in range(len(t.a) - 1, 0, -1):
        swapped = False
        for i in range(end):
            t.compare(i, i + 1, "compare_adjacent")
            if t.a[i] > t.a[i + 1]:
                t.swap(i, i + 1, "swap_adjacent_out_of_order")
                swapped = True
        t.done.append(end)
        t.add("mark_sorted", "largest_in_place")
        if not swapped:
            break
    return t.finish()


def selection_sort_trace(values: list[int]) -> dict:
    t = Trace("selection", values)
    for start in range(len(t.a) - 1):
        low = start
        for j in range(start + 1, len(t.a)):
            t.compare(low, j, "compare_with_minimum")
            if t.a[j] < t.a[low]:
                low = j
        if low != start:
            t.swap(start, low, "swap_minimum_to_front")
        t.done.append(start)
        t.add("mark_sorted", "smallest_in_place")
    return t.finish()


def insertion_sort_trace(values: list[int]) -> dict:
    t = Trace("insertion", values)
    for i in range(1, len(t.a)):
        j = i
        while j > 0:
            t.compare(j - 1, j, "compare_with_left")
            if t.a[j - 1] <= t.a[j]:
                break
            t.swap(j - 1, j, "move_left")
            j -= 1
        t.done = list(range(i + 1))
        t.add("mark_sorted", "prefix_sorted")
    return t.finish()


SORTS = {
    "bubble": bubble_sort_trace,
    "selection": selection_sort_trace,
    "insertion": insertion_sort_trace,
}