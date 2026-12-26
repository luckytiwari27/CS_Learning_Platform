import pytest

from simulation_engines.architecture.cpu import simulate


def test_add_and_store():
    steps = simulate("LOADI R0 7\nLOADI R1 8\nADD R0 R1\nSTORE R0 2\nHALT")["steps"]
    assert steps[-1]["memory"][2] == 15


def test_endless_loop_is_stopped():
    with pytest.raises(ValueError):
        simulate("LOADI R0 1\nJNZ R0 1")