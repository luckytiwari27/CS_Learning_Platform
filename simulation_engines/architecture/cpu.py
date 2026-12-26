"""A tiny 8-bit teaching CPU: four registers and eight memory cells."""

FORMATS = {"LOADI": "rn", "LOAD": "rm", "STORE": "rm", "ADD": "rr",
           "SUB": "rr", "JNZ": "ra", "HALT": ""}


def parse(source: str) -> list[tuple]:
    program = []
    for number, line in enumerate(source.splitlines(), 1):
        parts = line.split("#")[0].upper().split()
        if not parts:
            continue
        op, args = parts[0], parts[1:]
        if op not in FORMATS or len(args) != len(FORMATS[op]):
            raise ValueError(f"Line {number}: invalid instruction")
        values = []
        for kind, arg in zip(FORMATS[op], args):
            text = arg.removeprefix("R") if kind == "r" else arg
            limit = {"r": 4, "m": 8, "n": 256, "a": 100}[kind]
            if (kind == "r" and not arg.startswith("R")) or not text.isdecimal() or int(text) >= limit:
                raise ValueError(f"Line {number}: invalid value {arg}")
            values.append(int(text))
        program.append((op, values, " ".join(parts)))
    return program


def simulate(source: str) -> dict:
    program = parse(source)
    regs, memory, pc, steps = [0] * 4, [0] * 8, 0, []

    def add(text: str, explanation: str):
        steps.append({"pc": pc, "instruction": text, "explanation": explanation,
                      "registers": list(regs), "memory": list(memory)})

    add("", "The CPU is ready.")
    while pc < len(program):
        if len(steps) > 200:
            raise ValueError("Stopped after 200 instructions. Check for an endless loop.")
        op, args, text = program[pc]
        pc += 1
        if op == "HALT":
            add(text, "The CPU stops.")
            break
        a, b = args
        if op == "LOADI":
            regs[a], note = b, f"Put {b} in R{a}."
        elif op == "LOAD":
            regs[a], note = memory[b], f"Copy memory cell {b} into R{a}."
        elif op == "STORE":
            memory[b], note = regs[a], f"Copy R{a} into memory cell {b}."
        elif op == "JNZ":
            if regs[a]:
                pc, note = b, f"R{a} is not zero, so jump to instruction {b}."
            else:
                note = f"R{a} is zero, so continue."
        else:
            result = regs[a] + regs[b] if op == "ADD" else regs[a] - regs[b]
            regs[a] = result % 256
            note = f"{op} R{b} and R{a}; the result goes in R{a}."
        add(text, note)
    return {"steps": steps}