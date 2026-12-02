module windowed_watchdog(
  input logic clk, reset, service,
  output logic [3:0] elapsed, output logic [1:0] fault
);
  // Service is valid at ticks 3 through 6, inclusive.
  // A fault latches until reset. Service is evaluated on the new tick.
  always_ff @(posedge clk) begin
    if(reset) begin elapsed<=0; fault<=0; end
    else if(fault==0) begin
      if(elapsed>=6) begin fault<=2; elapsed<=7; end
      else if(service && elapsed+1<3) begin fault<=1; elapsed<=elapsed+1; end
      else if(service) elapsed<=0;
      else elapsed<=elapsed+1;
    end
  end
endmodule
