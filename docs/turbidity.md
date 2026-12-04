# Turbidity sensor

The turbidity sensor measures how cloudy water is. The probe shines light
across a slot: **clear** water lets the light through and gives a **high**
voltage, **cloudy** water blocks it and gives a **lower** voltage. Out of the
water (in air) it usually reads about the same as clear water.

The sensor is the common analog module with a separate probe and a small
board with an **A/D** switch. It is read with the micro:bit's own analog
input; it does not use a Click socket or the board controller.

Importing the extension does not affect a program that does not use the
turbidity blocks.

## Connect the sensor

The sensor's 3-wire cable has the same plug as a servo, so it goes straight
into the **Servo 2** (middle) header:

| Sensor wire | Servo 2 header pin | Pin |
|---|---|---|
| Signal (**A** / **OUT**) | **S** | P1 |
| VCC (**+**, red) | **+5V** | |
| GND (**-**, black) | **GND** | |

* **Leave the P1 terminal empty.** The Servo 2 header and the P1 terminal are
  the same wire.
* The servo header's 5V comes from the **power adapter**, not USB. Plug the
  adapter in and switch it on, or the sensor gets no power.
* Set the module's **A/D** switch to **A** (analog).

### Protect the pin with a voltage divider

At 5V the signal can reach about **4.5 V** in clear water. A micro:bit pin is
rated for **3.3 V**. For anything beyond a quick check, put a voltage divider
on the signal wire:

* **10 kΩ** from the sensor's signal to **S**, and
* **20 kΩ** from **S** to **GND**.

Then add **set divider ratio to 1.5** so **voltage (mV)**
shows the sensor's real voltage, and calibrate again in clear water.

Without a divider, clear water reads at the top of the scale (1023) and the
**last problem** is **reading maxed out**.

### Other pins

The board has three servo headers, one each for **P0**, **P1** and **P2**
(UNB Dev Board Student Guide, Rev 5.2). Each has GND (pin 1), +5V (pin 2)
and signal (pin 3), so the sensor works in any of them: choose the matching
pin in the create block and leave that pin's screw terminal empty. The three
headers share **1 A** of 5V.

**P0** also carries the micro:bit's sound output, so tones and music disturb
the reading; prefer **P1** or **P2**. **P8** is not offered: it cannot read an
analog voltage. The same 3.3 V limit applies on every pin.

## Blocks

Open the **UNBdev.board Turbidity** category and place the create block:

* **UNBdev.board turbidity sensor on P0 / P1 (Servo 2) / P2** — creates an
  instance and its variable. **P1 (Servo 2)** is the default.
* **cloudiness (%)** — 0 % as clear as the calibration water, 100 % no light
  at all.
* **raw reading** — the raw reading, 0 to 1023: the median of nine
  samples.
* **voltage (mV)** — the sensor's output voltage, scaled by the
  divider ratio.
* **zero in clear water** — the current reading becomes 0 % cloudiness.
* **reset zero** — back to the default clear-water reading.
* **last problem** (advanced) — **no problem**, **reading maxed out**, **reading unsteady**, or
  **zero not saved**.
* **reading spread** (advanced) — how far apart the nine samples were.
* **clear-water reading** and **set clear-water reading** (advanced) — read
  or set the calibration directly.
* **set divider ratio** (advanced) — 1 for no divider, 1.5 for the
  10k/20k divider.

A typical program shows cloudiness as a bar graph and calibrates when a
button is pressed:

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
input.onButtonPressed(Button.B, function () {
    turbiditySensor.calibrateClearWater()
})
basic.forever(function () {
    led.plotBarGraph(turbiditySensor.cloudiness(), 100)
    basic.pause(200)
})
```

## Readings

Each reading takes nine samples 2 ms apart and uses the **median** (the
middle value once sorted), so one bad sample does not move the result. A
reading takes about 20 ms.

| Setting | Value | Meaning |
|---|---|---|
| Default clear-water reading | `1000` | Typical clear-water reading on 5V without a divider. |
| At maximum | `1020` or more | The input is pinned at the top of its range. |
| Zero not saved | below `300` | Too low to be clear water. |
| Noisy | spread above `60` | The samples disagree: noise or a loose wire. |
| Samples | `9` | Median is used. |

These values come from the ENGG 1102 turbidity sensor bench test.

**cloudiness**, **raw reading**, and **voltage** each take a new
reading. To show several values from the *same* reading, read it once and
convert it yourself, or accept that they are a few milliseconds apart.

## Calibration

Cloudiness is measured against a clear-water reading:

```
cloudiness % = (clear reading - reading) × 100 / clear reading
```

clamped to 0 to 100. The default clear reading (1000) suits a sensor on 5V
without a divider. Calibrate each sensor, and calibrate again after adding a
divider:

1. Hold the probe in clear tap water.
2. Run **zero in clear water**. That reading becomes 0 %.
3. If the reading is below 300, the calibration is **refused**: the previous
   clear reading is kept and **last problem** is **zero not saved**.
   Check the wiring, the power adapter, and the **A/D** switch.

**reset zero** goes back to 1000.

## Warnings

**last problem** reports what the last reading or calibration noticed:

| Warning | Meaning |
|---|---|
| **no problem** | The reading looks fine. |
| **reading maxed out** | The reading is 1020 or more: the input is pinned at the top. Fit the divider. |
| **reading unsteady** | The nine samples spread by more than 60: a loose wire or electrical noise. |
| **zero not saved** | The last **zero in clear water** read below 300 and was ignored. |

A reading that is both maxed out and unsteady reports **reading maxed out**. The
readings still return a number when there is a warning; the warning is
advice for the program, not an error.

## Example: bench test

This is the ENGG 1102 turbidity bench test written with the extension
blocks. The LED grid shows a bar graph of cloudiness; the readings go to the
Data Viewer every 200 ms.

On the black **Rev 5.2** board the A and B buttons are labelled correctly.
On the older green **Rev 4.1** board the labels are swapped: `Button.A` in
code is the button printed **B**, and `Button.B` is printed **A**.

```typescript
const turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
let busy = false

// Button A: scroll the current reading
input.onButtonPressed(Button.A, function () {
    if (busy) return
    busy = true
    const raw = turbiditySensor.reading()
    let text = "" + UNBdevTurbidity.toMillivolts(raw, 1) + "mV "
        + UNBdevTurbidity.cloudinessFromReading(raw, turbiditySensor.clearReading()) + "%"
    const warning = turbiditySensor.lastWarning()
    if (warning == UNBdevTurbidity.Warning.Saturated) text += " MAX"
    if (warning == UNBdevTurbidity.Warning.Noisy) text += " NOISY"
    basic.showString(text)
    busy = false
})

// Button B: calibrate on clear water
input.onButtonPressed(Button.B, function () {
    if (busy) return
    busy = true
    basic.showString("C")
    turbiditySensor.calibrateClearWater()
    if (turbiditySensor.lastWarning() == UNBdevTurbidity.Warning.CalibrationRefused) {
        music.playTone(Note.C, music.beat(BeatFraction.Whole))
        basic.showString("LOW")
    } else {
        music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
        music.playTone(Note.G5, music.beat(BeatFraction.Quarter))
        basic.showString("OK " + turbiditySensor.clearReading())
    }
    busy = false
})

// Both buttons: back to the default calibration
input.onButtonPressed(Button.AB, function () {
    if (busy) return
    turbiditySensor.resetCalibration()
    music.playTone(Note.G5, music.beat(BeatFraction.Eighth))
})

music.setVolume(120)
basic.showString("T")
basic.forever(function () {
    const raw = turbiditySensor.reading()
    const cloudy = UNBdevTurbidity.cloudinessFromReading(raw, turbiditySensor.clearReading())
    serial.writeValue("raw", raw)
    serial.writeValue("mV", UNBdevTurbidity.toMillivolts(raw, 1))
    serial.writeValue("cloudy", cloudy)
    serial.writeValue("spread", turbiditySensor.sampleSpread())
    if (!busy) led.plotBarGraph(cloudy, 100)
    basic.pause(200)
})
```

The forever loop reads once and converts with `cloudinessFromReading` and
`toMillivolts`, so all four values come from the same nine samples. With a
divider fitted, use `1.5` in place of `1` in `toMillivolts`.

## Quick test procedure

1. Probe in clear tap water. Calibrate. The grid goes (nearly) blank.
2. Stir in a few drops of milk. The bars rise and the mV drops.
3. Cover the probe slot with a finger or tape. The reading drops sharply.
4. Unplug the signal wire. The reading jumps around or sits near 0, and
   **last problem** may be **reading unsteady**: that is what a loose wire looks like.

## Troubleshooting

| Symptom | Check |
|---|---|
| Reading near 0 in clear water | The power adapter is on, the cable is in the servo header for the pin chosen in the create block, the right way round (black on GND), and the **A/D** switch is on **A**. |
| Zero not saved | Same as above; the clear-water reading must be at least 300. |
| Always **reading maxed out** | Normal without a divider in clear water. Fit the 10k/20k divider. |
| **reading unsteady** | A loose wire or a poor connection; reseat the cable. Keep music off **P0** if you use it. |
| Cloudiness above 0 % in clear water | Calibrate in clear water; the default 1000 is only typical. |

## Provenance

Written for UNB-ECE. The wiring, the divider recommendation, the median of
nine samples, the default calibration, the warning limits, the bench test,
and the troubleshooting list come from the ENGG 1102 turbidity sensor bench
test in `unb-tutorials`. The extension adds:

* a class whose calibration, divider ratio, and last warning belong to one
  sensor;
* a pin choice limited to the analog-capable UNBdev.board pins;
* explicit warning values in place of text on the LED display;
* a guard against a zero clear-water reading;
* block, namespace, documentation, and test names that use UNBdev.board
  terminology.

## Verification status

The block and TypeScript APIs compile against the micro:bit MakeCode target
with `unbdev-board` v0.3.0, which limits projects to micro:bit V2. `pxt test`
compiles the pure routing, median, cloudiness, millivolt, and warning tests in
`test.ts`, and `scripts/run-asserts.cjs` executes their assertions in Node; CI
runs both. Physical behavior remains **pending**
and must be recorded before this module is described as a supported sensor:

* clear-water, milky-water, and covered-slot readings on the P1 and P2 servo headers,
  with and without the 10k/20k divider;
* the measured signal voltage at the pin in clear water, with and without
  the divider;
* calibration accepted and refused;
* the **reading maxed out** and **reading unsteady** warnings, including an unplugged signal
  wire;
* readings on P0 and P2 through the screw terminals;
* the board revision, power adapter, and micro:bit version used.

Until that record exists, treat the examples as API documentation, not a
hardware validation claim.
