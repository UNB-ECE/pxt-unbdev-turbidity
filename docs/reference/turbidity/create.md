# Create a turbidity sensor

Create an analog turbidity sensor on a UNBdev.board pin.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
```

## Parameters

* **terminal**: The pin the sensor's signal wire is on: **P1** (the Servo 2 header),
  the default, or **P0** / **P2** for a sensor wired to the screw terminals.

## Usage notes

The block creates a variable that holds the sensor. Plug the sensor's cable
into the **Servo 2** header (signal on **S**, red on **+5V**, black on
**GND**) and leave the **P1** terminal empty. The header's 5V comes from the
power adapter. Set the module's **A/D** switch to **A**.

At 5V the signal can exceed the pin's 3.3 V rating; fit a 10k/20k divider
for anything beyond a quick check. **P8** cannot read an analog voltage and
is not offered.

## Example

Turbidity sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
basic.forever(function () {
    basic.showNumber(turbiditySensor.cloudiness())
    basic.pause(500)
})
```

```package
unbdev-turbidity=github:UNB-ECE/pxt-unbdev-turbidity
```
