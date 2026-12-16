# Reading spread

Read how far apart the samples in the last reading were.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).readingSpread()
```

## Returns

* The largest minus the smallest of the nine samples in the last reading,
  0 to 1023. Returns 0 before the first reading.

## Usage notes

A steady sensor in still water usually has a small spread. More than 60
sets **last problem** to **reading unsteady**, which usually means a loose wire. This
block does not take a new reading.

## Example

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
basic.forever(function () {
    serial.writeValue("raw", turbiditySensor.reading())
    serial.writeValue("spread", turbiditySensor.readingSpread())
    basic.pause(200)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
