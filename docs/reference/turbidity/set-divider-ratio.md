# Voltage divider ratio

Tell the extension about a voltage divider on the signal wire.

```sig
UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1).setDividerRatio(1.5)
```

## Parameters

* **ratio**: the sensor voltage divided by the pin voltage, 1 to 10. **1**
  means no divider (the default). The 10 kΩ / 20 kΩ divider is **1.5**.
  Values outside that range are ignored.

## Usage notes

At 5V the sensor's signal can reach about 4.5 V, above the micro:bit pin's
3.3 V rating. A divider with 10 kΩ from the sensor to **S** and 20 kΩ from
**S** to **GND** brings it down by 1.5. The ratio only changes **sensor
voltage (mV)**; cloudiness is relative to the clear-water reading, so
calibrate again after fitting the divider.

## Example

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
