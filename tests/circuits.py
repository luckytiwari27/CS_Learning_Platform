from simulation_engines.digital_logic.circuits import simulate


def test_full_adder_adds_all_inputs():
    for r in simulate("full-adder", {})["table"]:
        assert r["A"] + r["B"] + r["Cin"] == 2 * r["Carry"] + r["Sum"]


def test_not_gate():
    assert [r["Y"] for r in simulate("not", {})["table"]] == [1, 0]