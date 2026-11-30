# Sensor voltage

Read the turbidity sensor's output voltage in millivolts.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).voltage()
```

## Returns

* A whole number of millivolts: `reading × 3300 × divider ratio / 1023`.

## Usage notes

Without a divider (ratio 1) the result tops out at 3300 mV, the micro:bit
pin's limit, even if the sensor itself is putting out more. With the 10k/20k
divider and **set voltage divider ratio to 1.5**, it shows the sensor's real
voltage, up to about 4950 mV. Each call takes a new reading.

## Example

Turbidity sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
turbiditySensor.setDividerRatio(1.5)
basic.forever(function () {
    serial.writeValue("mV", turbiditySensor.voltage())
    basic.pause(200)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
