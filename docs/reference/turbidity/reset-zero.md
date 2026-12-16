# Reset zero

Go back to the default clear-water reading.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).resetZero()
```

## Usage notes

The default clear-water reading is **1000**, typical for a sensor on 5V
without a divider. Use this block to undo a bad calibration.

## Example

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
input.onButtonPressed(Button.AB, function () {
    turbiditySensor.resetZero()
    music.playTone(Note.G5, music.beat(BeatFraction.Eighth))
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
