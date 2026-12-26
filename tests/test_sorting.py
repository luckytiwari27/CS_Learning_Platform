import pytest

from simulation_engines.dsa.sorting import SORTS

CASES = [[], [1], [3, 3, 1], [1, 2, 3], [5, 4, 3, 2, 1], [0, -5, 9]]


@pytest.mark.parametrize("sort", SORTS.values())
@pytest.mark.parametrize("values", CASES)
def test_sorts_edge_cases(sort, values):
    steps = sort(values)["steps"]
    assert steps[-1]["state"]["array"] == sorted(values)
    assert [s["step_index"] for s in steps] == list(range(len(steps)))


@pytest.mark.parametrize("sort", SORTS.values())
def test_deterministic_and_does_not_mutate_input(sort):
    values = [4, 2, 1]
    assert sort(values) == sort(values)
    assert values == [4, 2, 1]