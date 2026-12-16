# Cloudiness

Read how cloudy the water is, as a percentage.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).cloudiness()
```

## Returns

* A whole number from **0** to **100**: 0 % is as clear as the calibration
  water, 100 % is no light at all (0 V).

## Usage notes

Cloudiness is `(clear-water reading - reading) × 100 / clear-water reading`, clamped to
0 to 100. Water clearer than the calibration water reads 0 %. The default
clear-water reading (1000) is only typical, so run **zero in clear water**
first. Each call takes a new reading and updates **last problem**.

## Example

Turbidity sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
basic.forever(function () {
    led.plotBarGraph(turbiditySensor.cloudiness(), 100)
    basic.pause(200)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
