# Raw reading

Read the raw value from the turbidity sensor.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).reading()
```

## Returns

* A number from **0** to **1023**: the median of nine analog samples. Clear
  water gives a high number, cloudy water a lower one.

## Usage notes

The nine samples are 2 ms apart. The median ignores a single bad sample.
Each call also records the **reading spread** and updates **last problem**:
**reading maxed out** from 1020, **reading unsteady** when the samples spread by more than 60.

## Example

Turbidity sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
basic.forever(function () {
    serial.writeValue("raw", turbiditySensor.reading())
    basic.pause(200)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
