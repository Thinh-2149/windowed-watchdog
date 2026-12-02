`timescale 1ns/1ps
module testbench;
  logic clk=0, reset=1;
  logic service=0; wire [3:0] elapsed; wire [1:0] fault;
  windowed_watchdog dut(.*);
  task tick;
    begin #2; clk=1; #2; clk=0; #2; end
  endtask
  initial begin
    $dumpfile("build/trace.vcd");
    $dumpvars(0,testbench);
    tick;
    reset=0;
    for(integer i=1;i<=8;i++) begin tick;
 $display("ROW %0d %0d %0d",i,elapsed,fault);
 if(i<7 && fault!=0 || i>=7 && fault!=2) $fatal; end
reset=1; tick; reset=0; repeat(5) tick; service=1; tick; if(elapsed!=0 || fault!=0) $fatal;
    reset=1; service=0; tick; reset=0; tick; service=1; tick;
if(fault!==1 || elapsed!==2) $fatal(1,"Early service at tick 2");
reset=1;service=0;tick;reset=0;repeat(2) tick;service=1;tick;
if(fault!==0 || elapsed!==0) $fatal(1,"Service on first legal edge");
    $display("CHECK_OK");
    $finish;
  end
endmodule
