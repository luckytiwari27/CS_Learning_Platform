import pytest

from simulation_engines.dsa.searching import binary_search_trace


@pytest.mark.parametrize("values,target,result", [
    ([], 1, "not_found"),
    ([5], 5, "found"),
    ([9, 1, 5], 9, "found"),
    ([1, 3, 5], 4, "not_found"),
])
def test_binary_search(values, target, result):
    assert binary_search_trace(values, target)["steps"][-1]["explanation_key"] == result