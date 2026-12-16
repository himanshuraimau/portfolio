---
title: H-VM
order: 3
summary: A 16-bit virtual machine with a register file, a stack and an instruction loop written in C.
stack: [C, Make]
poster: /work/h-vm.webp
alt: A grid of binary registers with illuminated bits
links:
  - label: GitHub
    href: https://github.com/himanshuraimau/h-vm
  - label: Instruction loop
    href: https://github.com/himanshuraimau/h-vm/blob/main/h-vm.c
---

## How far does the instruction pointer move?

A halt instruction takes one byte. An arithmetic instruction also needs operands. Advancing by a fixed amount would eventually send the machine into the middle of an instruction.

I wrote an interpreter in C that looks up the current opcode's size, dispatches the operation and uses that size to find the next instruction. A program can move values between registers, use a downward-growing stack and update flags.

## Trace the example

The example in `main` loads 5 into AX, adds 3, subtracts 2, multiplies by 2 and divides by 3. Tracing the instructions by hand gives **5 → 8 → 6 → 12 → 4**. The final increment and decrement cancel each other out before the halt.

## Build and run

```sh
git clone https://github.com/himanshuraimau/h-vm.git
cd h-vm
make
./h-vm
```

The program is embedded in the C source. Changing the example means rebuilding the executable.
