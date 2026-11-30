# Calibrate in clear water

Take a reading in clear water and use it as 0 % cloudiness.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).calibrateClearWater()
```

## Usage notes

Hold the probe in clear tap water, then run this block. If the reading is at
least 300 it becomes the new clear-water reading. Below 300 it is too low to
be clear water: the calibration is **refused**, the previous clear reading is
kept, and **last warning** becomes **calibration refused**. Check the power
adapter, the cable direction, and the **A/D** switch.

Calibrate again after fitting or removing a voltage divider.

## Example

Turbidity sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
input.onButtonPressed(Button.B, function () {
    turbiditySensor.calibrateClearWater()
    if (turbiditySensor.lastWarning() == UNBdevTurbidity.Warning.CalibrationRefused) {
        basic.showIcon(IconNames.No)
    } else {
        basic.showIcon(IconNames.Yes)
    }
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
