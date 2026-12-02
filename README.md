# Windowed Watchdog Timer

Service is legal on incoming ticks 3 through 6. A valid service returns elapsed to zero. Early service or missing tick 6 latches a fault until reset.

[Open the interactive demo](https://thinh-2149.github.io/windowed-watchdog/) · [GitHub Actions](https://github.com/Thinh-2149/windowed-watchdog/actions/workflows/verify.yml)

## Circuit

```mermaid
flowchart LR
    A["Clock and service pulse"] --> B["Elapsed counter"] --> C["Window comparator"] --> D["Latched fault"]
```

## Signal interface

| Signal | Direction | Width (bits) | Meaning |
| --- | --- | --- | --- |
| `clk` | in | 1 | Rising-edge clock. |
| `reset` | in | 1 | Active-high synchronous reset. |
| `service` | in | 1 | Service pulse evaluated on the incoming edge. |
| `elapsed` | out | 4 | Elapsed ticks in the current interval. |
| `fault` | out | 2 | 0 healthy, 1 early service, 2 timeout. |

Clock and reset are synchronous to the rising edge. Apply reset for at least one rising edge before driving a transaction.

## Experiments and checks

- **Early service.** Attempt service on tick 2. Early fault latched at tick 2.
- **Both legal edges.** Service on tick 3, then on tick 6. Both edge services accepted. Elapsed reset to 0.
- **Miss the deadline.** Clock past tick 6 without servicing. Timeout latched on tick 7 and held on tick 8.

The interactive controls run a JavaScript model. Open **Recorded RTL samples** to inspect captured simulator output for the deployed commit. No service command. Fault 2 latches on tick 7 and remains set.

## Reproduce

Install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000/` to explore the locally built page. The self-checking SystemVerilog testbench stops on an incorrect result. Yosys synthesizes the top module and runs `check -assert` on its netlist. The `rtl-verification` artifact includes the VCD waveform, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. The final Actions job opens the deployed revision at 390 px, runs all three browser scenarios and validates the source link and recorded samples.
