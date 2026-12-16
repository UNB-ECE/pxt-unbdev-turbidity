/**
 * Analog turbidity sensor on an UNBdev.board pin terminal or servo header.
 *
 * The sensor shines light through a slot in the probe. Clear water lets the
 * light through and gives a HIGH voltage; cloudy water blocks it and gives a
 * LOWER voltage. The module's 3-wire cable has the same plug as a servo, so it
 * normally goes in the Servo 2 header (signal on P1, power from +5V), and is
 * read with the micro:bit's own analog input. No Click socket or routed
 * controller transport is involved.
 *
 * At 5V the signal can reach about 4.5 V in clear water, above the 3.3 V a
 * micro:bit pin is rated for. A 10k/20k voltage divider on the signal wire
 * keeps it in range; set the divider ratio to 1.5 when it is fitted.
 *
 * The reading method (median of 9 samples), the default calibration, and the
 * problem limits come from the ENGG 1102 turbidity sensor bench test.
 * Physical behavior remains pending verification against the board; see
 * docs/turbidity.md for the acceptance gate.
 */
//% color=#8D6E63 icon="" block="UNBdev.board Turbidity"
//% weight=360
//% groups='["Read", "Setup", "Check"]'
namespace UNBdevTurbidity {
    /** UNBdev.board pins that can read an analog voltage. */
    export enum Terminal {
        //% block="P0"
        P0 = 0,
        //% block="P1"
        P1 = 1,
        //% block="P2"
        P2 = 2
    }

    /** Problem noticed by the last reading or calibration. */
    export enum Problem {
        //% block="no problem"
        //% blockIdentity=UNBdevTurbidity.problem
        None = 0,
        //% block="reading maxed out"
        //% blockIdentity=UNBdevTurbidity.problem
        MaxedOut = 1,
        //% block="reading unsteady"
        //% blockIdentity=UNBdevTurbidity.problem
        Unsteady = 2,
        //% block="zero not saved"
        //% blockIdentity=UNBdevTurbidity.problem
        ZeroNotSaved = 3
    }

    /**
     * A problem, to compare with last problem.
     * @param value the problem, eg: UNBdevTurbidity.Problem.None
     */
    //% blockId=unbdev_turbidity_problem
    //% block="$value"
    //% shim=TD_ID
    //% group="Check"
    //% weight=29
    //% help=github:unbdev-turbidity/docs/reference/turbidity/problem
    export function problem(value: Problem): Problem {
        return value
    }

    /** Typical clear-water reading on 5V without a divider. */
    export const DEFAULT_CLEAR_READING = 1000
    /** At or above this the input is pinned at the top of its range. */
    export const SATURATED_READING = 1020
    /** A clear-water calibration below this is refused. */
    export const MIN_CLEAR_READING = 300
    /** A spread between samples above this means noise or a loose wire. */
    export const NOISY_SPREAD = 60
    /** Samples per reading; the median is used. */
    export const SAMPLES = 9
    /** The micro:bit analog reference, in millivolts. */
    export const SUPPLY_MV = 3300

    const MAX_READING = 1023
    const MAX_DIVIDER_RATIO = 10
    const SAMPLE_GAP_MS = 2

    /** Map a terminal to the micro:bit analog pin. */
    //% blockHidden=true
    export function pinFor(terminal: Terminal): AnalogPin {
        if (terminal == Terminal.P0) return AnalogPin.P0
        if (terminal == Terminal.P2) return AnalogPin.P2
        return AnalogPin.P1
    }

    /** Sort the samples in place and return the middle one. */
    //% blockHidden=true
    export function medianOf(values: number[]): number {
        if (values.length == 0) return 0
        values.sort((a, b) => a - b)
        return values[Math.idiv(values.length, 2)]
    }

    /** Largest sample minus smallest sample. */
    //% blockHidden=true
    export function spreadOf(values: number[]): number {
        if (values.length == 0) return 0
        let low = values[0]
        let high = values[0]
        for (const v of values) {
            if (v < low) low = v
            if (v > high) high = v
        }
        return high - low
    }

    /**
     * Cloudiness in percent: 0 % is as clear as the calibration water, 100 %
     * is no light at all (0 V). Readings above the clear-water reading give 0 %.
     */
    //% blockHidden=true
    export function cloudinessFromReading(reading: number, clearWaterReading: number): number {
        if (clearWaterReading <= 0) return 0
        const percent = Math.round((clearWaterReading - reading) * 100 / clearWaterReading)
        return Math.constrain(percent, 0, 100)
    }

    /**
     * Convert a raw reading to millivolts at the sensor. With a divider fitted,
     * the ratio scales the pin voltage back up to the sensor's real voltage.
     */
    //% blockHidden=true
    export function toMillivolts(reading: number, dividerRatio: number): number {
        return Math.round(reading * SUPPLY_MV * dividerRatio / MAX_READING)
    }

    /** The problem for a reading: at maximum first, then noisy. */
    //% blockHidden=true
    export function problemFor(reading: number, spread: number): Problem {
        if (reading >= SATURATED_READING) return Problem.MaxedOut
        if (spread > NOISY_SPREAD) return Problem.Unsteady
        return Problem.None
    }

    /**
     * One turbidity sensor on a selected UNBdev.board pin.
     *
     * Create it with `createTurbiditySensor`. Each reading takes the median
     * of nine samples; the calibration, divider ratio, and last problem belong
     * to this instance.
     */
    export class TurbiditySensor {
        private pin: AnalogPin
        private clear = DEFAULT_CLEAR_READING
        private dividerRatio = 1
        private spread = 0
        private problem = Problem.None

        constructor(terminal: Terminal) {
            this.pin = pinFor(terminal)
        }

        /** Read the cloudiness of the water, 0 % (clear) to 100 % (no light). */
        //% blockId=unbdev_turbidity_cloudiness
        //% block="$this cloudiness (\\%)"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% group="Read"
        //% weight=90
        //% help=github:unbdev-turbidity/docs/reference/turbidity/cloudiness
        cloudiness(): number {
            return cloudinessFromReading(this.reading(), this.clear)
        }

        /** Read the raw sensor value: the median of nine samples, 0 to 1023. */
        //% blockId=unbdev_turbidity_reading
        //% block="$this raw reading"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% group="Read"
        //% weight=85
        //% help=github:unbdev-turbidity/docs/reference/turbidity/reading
        reading(): number {
            const values: number[] = []
            for (let i = 0; i < SAMPLES; i++) {
                if (i > 0) basic.pause(SAMPLE_GAP_MS)
                values.push(pins.analogReadPin(this.pin))
            }
            this.spread = spreadOf(values)
            const value = medianOf(values)
            this.problem = problemFor(value, this.spread)
            return value
        }

        /** Read the sensor's output voltage in millivolts. */
        //% blockId=unbdev_turbidity_voltage
        //% block="$this voltage (mV)"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% group="Read"
        //% weight=80
        //% help=github:unbdev-turbidity/docs/reference/turbidity/voltage
        voltage(): number {
            return toMillivolts(this.reading(), this.dividerRatio)
        }

        /** Take a reading in clear water and use it as 0 % cloudiness. */
        //% blockId=unbdev_turbidity_zero_in_clear_water
        //% block="zero $this in clear water"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% group="Setup"
        //% weight=50
        //% help=github:unbdev-turbidity/docs/reference/turbidity/zero-in-clear-water
        zeroInClearWater(): void {
            const value = this.reading()
            if (value < MIN_CLEAR_READING) {
                this.problem = Problem.ZeroNotSaved
                return
            }
            this.clear = value
        }

        /** Go back to the default clear-water reading. */
        //% blockId=unbdev_turbidity_reset_zero
        //% block="reset $this zero"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% group="Setup"
        //% weight=45
        //% help=github:unbdev-turbidity/docs/reference/turbidity/reset-zero
        resetZero(): void {
            this.clear = DEFAULT_CLEAR_READING
        }

        /** The problem noticed by the last reading or calibration. */
        //% blockId=unbdev_turbidity_last_problem
        //% block="$this last problem"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% group="Check"
        //% weight=30
        //% help=github:unbdev-turbidity/docs/reference/turbidity/last-problem
        lastProblem(): Problem {
            return this.problem
        }

        /** Largest minus smallest of the samples in the last reading. */
        //% blockId=unbdev_turbidity_reading_spread
        //% block="$this reading spread"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% advanced=true
        //% weight=25
        //% help=github:unbdev-turbidity/docs/reference/turbidity/reading-spread
        readingSpread(): number {
            return this.spread
        }

        /** The raw reading currently used as 0 % cloudiness. */
        //% blockId=unbdev_turbidity_clear_water_reading
        //% block="$this clear-water reading"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% advanced=true
        //% weight=22
        //% help=github:unbdev-turbidity/docs/reference/turbidity/clear-water-reading
        clearWaterReading(): number {
            return this.clear
        }

        /** Set the clear-water reading directly, for a known calibration. */
        //% blockId=unbdev_turbidity_set_clear_water_reading
        //% block="set $this clear-water reading to $value"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% value.min=1 value.max=1023 value.defl=1000
        //% advanced=true
        //% weight=20
        //% help=github:unbdev-turbidity/docs/reference/turbidity/clear-water-reading
        setClearWaterReading(value: number): void {
            if (value < 1 || value > MAX_READING) return
            this.clear = value
        }

        /** Set the voltage divider ratio on the signal wire; 1 means none. */
        //% blockId=unbdev_turbidity_set_divider
        //% block="set $this divider ratio to $ratio"
        //% this.shadow=variables_get this.defl=turbiditySensor
        //% ratio.min=1 ratio.max=10 ratio.defl=1.5
        //% advanced=true
        //% weight=10
        //% help=github:unbdev-turbidity/docs/reference/turbidity/set-divider-ratio
        setDividerRatio(ratio: number): void {
            if (ratio < 1 || ratio > MAX_DIVIDER_RATIO) return
            this.dividerRatio = ratio
        }
    }

    /** Create a turbidity sensor on a UNBdev.board pin. */
    //% blockId=unbdev_turbidity_create
    //% block="UNBdev.board turbidity sensor on $terminal"
    //% terminal.defl=UNBdevTurbidity.Terminal.P1
    //% blockSetVariable="turbiditySensor"
    //% group="Read"
    //% weight=100
    //% help=github:unbdev-turbidity/docs/reference/turbidity/create
    export function createTurbiditySensor(terminal: Terminal): TurbiditySensor {
        return new TurbiditySensor(terminal)
    }
}
