#!/usr/bin/env bash
set -euo pipefail
mkdir -p build
iverilog -g2012 -Wall -s testbench -o build/test.vvp rtl/windowed_watchdog.sv tb/testbench.sv
vvp build/test.vvp | tee build/simulation.log
yosys -p 'read_verilog -sv rtl/windowed_watchdog.sv; synth -top windowed_watchdog; check -assert; stat; write_json build/netlist.json' | tee build/synthesis.log
node scripts/build-site.cjs
