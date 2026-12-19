# pxt-unbdev-turbidity

Independently importable Microsoft MakeCode extension for an analog turbidity
(water cloudiness) sensor on UNBdev.board. The sensor's 3-wire cable plugs
into the **Servo 2** header (signal on **P1**, power from **+5V**); it can
also be wired to the **P0** or **P2** terminal.

This is a sensor extension, separate from the base
[`pxt-unbdev-board`](https://github.com/UNB-ECE/pxt-unbdev-board) extension.
Like the other UNBdev.board sensor extensions it depends on the board
package, so importing it also installs that package and the project is
micro:bit V2 only. The sensor itself is read with the micro:bit's own analog
input, not the routed controller transport.

## Import

Add `https://github.com/UNB-ECE/pxt-unbdev-turbidity` in the MakeCode
Extensions dialog. The package declares:

```json
"unbdev-board": "github:unb-ece/pxt-unbdev-board#v0.5.2"
```

## Blocks

After import, the **UNBdev.board Turbidity** category provides:

* **UNBdev.board turbidity sensor on P0 / P1 / P2** — create an
  instance and its variable.
* **cloudiness (%)** — 0 % as clear as the calibration water, 100 % no light.
* **raw reading** — the raw median of nine samples, 0 to 1023.
* **voltage (mV)** — the sensor's output voltage.
* **zero in clear water** and **reset zero**.
* **last problem** — no problem, reading maxed out, reading unsteady, or zero not saved.
* **problem** — a problem value (such as **no problem**) to compare with **last problem**.
* **reading spread**, **clear-water reading**, **set clear-water reading**,
  and **set divider ratio** (advanced).

A typical program:

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
input.onButtonPressed(Button.B, function () {
    turbiditySensor.zeroInClearWater()
})
basic.forever(function () {
    led.plotBarGraph(turbiditySensor.cloudiness(), 100)
    basic.pause(200)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```

## Hardware

* An analog turbidity sensor module with an **A/D** switch, set to **A**
* Signal to **S**, VCC to **+5V**, GND to **GND** on the **Servo 2** header;
  leave the **P1** terminal empty
* The servo header's 5V comes from the **power adapter**, not USB
* **At 5V the signal can reach about 4.5 V, above the micro:bit pin's 3.3 V
  rating.** For anything beyond a quick check, fit a 10 kΩ / 20 kΩ divider
  on the signal wire and set the divider ratio to 1.5

## Context

The driver is a class whose calibration, divider ratio, and last problem
belong to one sensor. Each reading is the median of nine samples. The
defaults (clear reading `1000`, maxed out from `1020`, zero not saved
below `300`, unsteady above a spread of `60`) come from the ENGG 1102 turbidity
sensor bench test; calibrate each sensor in clear water before relying on
the cloudiness.

See [the turbidity guide](docs/turbidity.md) for wiring, the divider,
calibration, problems, the bench test program, troubleshooting, and the
physical verification list.

## Verification status

The extension and its routing, median, cloudiness, millivolt, and problem
tests compile with `pxt test`. That only type-checks `test.ts`, so
`npm run asserts` (also run in CI) executes its assertions in Node. Physical
behavior remains pending:

* clear, milky, and covered-slot readings, with and without the divider;
* the measured signal voltage at the pin;
* calibration accepted and refused;
* the maxed-out and unsteady problems, including an unplugged signal wire;
* readings on P0 and P2.

Treat the examples as API documentation, not a hardware validation claim.
