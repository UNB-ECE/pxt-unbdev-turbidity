# Problem

A problem value, to compare with **last problem**.

```sig
UNBdevTurbidity.problem(UNBdevTurbidity.Problem.None)
```

## Parameters

* **value**: one of **no problem**, **reading maxed out**, **reading unsteady**, **zero not saved**.

## Returns

* The chosen problem. Put it in a **=** compare block with **last problem**
  to check whether the sensor had that problem.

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

## See also

**last problem**

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
