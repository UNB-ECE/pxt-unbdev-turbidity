# Last problem

Read the problem noticed by the last reading or calibration.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).lastProblem()
```

## Returns

* **no problem**: the reading looks fine.
* **reading maxed out**: the reading was 1020 or more; the input is pinned at the
  top of its range. Fit the 10k/20k divider.
* **reading unsteady**: the nine samples spread by more than 60; a loose wire or
  electrical noise.
* **zero not saved**: the last **zero in clear water** read below
  300 and was ignored.

## Usage notes

A reading that is both maxed out and unsteady reports **reading maxed out**. Readings
still return a number when there is a problem; the problem is advice for the
program, not an error. Every reading replaces the previous problem.

## Example

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
basic.forever(function () {
    let cloudy = turbiditySensor.cloudiness()
    if (turbiditySensor.lastProblem() == UNBdevTurbidity.Problem.MaxedOut) {
        basic.showString("MAX")
    } else if (turbiditySensor.lastProblem() == UNBdevTurbidity.Problem.Unsteady) {
        basic.showString("NOISY")
    } else {
        led.plotBarGraph(cloudy, 100)
    }
    basic.pause(200)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
