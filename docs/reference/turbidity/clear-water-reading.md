# Clear-water reading

Read or set the raw reading used as 0 % cloudiness.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).clearWaterReading()
```

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).setClearWaterReading(1000)
```

## Parameters

* **value** (set): a raw reading from 1 to 1023. Values outside that range
  are ignored.

## Returns

* **clear-water reading**: the current calibration, 1000 by default.

## Usage notes

Use **clear-water reading** to show or log the result of **zero in clear water**. Use **set clear-water reading** when you already know the
number for a sensor, so the program does not need clear water at the start.
Unlike calibration, setting the value directly is not refused below 300.

## Example

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
turbiditySensor.setClearWaterReading(930)
input.onButtonPressed(Button.A, function () {
    basic.showNumber(turbiditySensor.clearWaterReading())
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
