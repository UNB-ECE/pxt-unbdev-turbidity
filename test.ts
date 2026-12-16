// Compile-time and pure tests for the turbidity sensor extension. Reading the
// sensor requires the physical module, so only the pin routing, median and
// spread, cloudiness, millivolt conversion, and problems are covered here.
// `pxt test` compiles this file but does not execute it;
// `node scripts/run-asserts.cjs` runs the assertions (CI does both).

control.assert(UNBdevTurbidity.pinFor(UNBdevTurbidity.Terminal.P0) == AnalogPin.P0,
    "Turbidity P0 route")
control.assert(UNBdevTurbidity.pinFor(UNBdevTurbidity.Terminal.P1) == AnalogPin.P1,
    "Turbidity P1 (Servo 2) route")
control.assert(UNBdevTurbidity.pinFor(UNBdevTurbidity.Terminal.P2) == AnalogPin.P2,
    "Turbidity P2 route")

// Median and spread: one outlier does not move the median.
control.assert(UNBdevTurbidity.medianOf([500, 10, 502, 499, 501, 1023, 498, 500, 503]) == 500,
    "Turbidity median ignores outliers")
control.assert(UNBdevTurbidity.medianOf([3, 1, 2]) == 2, "Turbidity median small")
control.assert(UNBdevTurbidity.medianOf([]) == 0, "Turbidity median empty")
control.assert(UNBdevTurbidity.spreadOf([500, 10, 502, 1023]) == 1013, "Turbidity spread")
control.assert(UNBdevTurbidity.spreadOf([7]) == 0, "Turbidity spread single")
control.assert(UNBdevTurbidity.spreadOf([]) == 0, "Turbidity spread empty")
// An even number of samples uses the upper of the two middle values.
control.assert(UNBdevTurbidity.medianOf([4, 1, 3, 2]) == 3, "Turbidity median even")
// The median sorts the samples in place.
const samples = [9, 3, 6]
UNBdevTurbidity.medianOf(samples)
control.assert(samples[0] == 3 && samples[1] == 6 && samples[2] == 9, "Turbidity median sorts in place")
// Nine identical samples have no spread and no problem.
control.assert(UNBdevTurbidity.spreadOf([700, 700, 700, 700, 700, 700, 700, 700, 700]) == 0,
    "Turbidity steady spread")

// Cloudiness: 0 % at the clear-water reading, 100 % at 0 V, clamped.
const CLEAR = UNBdevTurbidity.DEFAULT_CLEAR_READING
control.assert(UNBdevTurbidity.cloudinessFromReading(CLEAR, CLEAR) == 0, "Turbidity clear")
control.assert(UNBdevTurbidity.cloudinessFromReading(500, CLEAR) == 50, "Turbidity half")
control.assert(UNBdevTurbidity.cloudinessFromReading(0, CLEAR) == 100, "Turbidity dark")
control.assert(UNBdevTurbidity.cloudinessFromReading(1023, CLEAR) == 0, "Turbidity above clear")
control.assert(UNBdevTurbidity.cloudinessFromReading(500, 0) == 0, "Turbidity zero calibration")
control.assert(UNBdevTurbidity.cloudinessFromReading(994, CLEAR) == 1, "Turbidity rounds up")
control.assert(UNBdevTurbidity.cloudinessFromReading(996, CLEAR) == 0, "Turbidity rounds down")
// A lower calibration (after fitting a divider) still maps it to 0 %.
control.assert(UNBdevTurbidity.cloudinessFromReading(650, 650) == 0, "Turbidity divider calibration")
control.assert(UNBdevTurbidity.cloudinessFromReading(325, 650) == 50, "Turbidity divider half")

// Millivolts: full scale is the 3.3 V reference, scaled by the divider.
control.assert(UNBdevTurbidity.toMillivolts(1023, 1) == 3300, "Turbidity full scale mV")
control.assert(UNBdevTurbidity.toMillivolts(0, 1) == 0, "Turbidity zero mV")
control.assert(UNBdevTurbidity.toMillivolts(1023, 1.5) == 4950, "Turbidity divider mV")
control.assert(UNBdevTurbidity.toMillivolts(840, 1) == 2710, "Turbidity bench example mV")
control.assert(UNBdevTurbidity.toMillivolts(512, 1.5) == 2477, "Turbidity mid-scale divider mV")

// Problems: at maximum takes priority over noisy.
const SAT = UNBdevTurbidity.SATURATED_READING
const NOISY = UNBdevTurbidity.NOISY_SPREAD
control.assert(UNBdevTurbidity.problemFor(500, 0) == UNBdevTurbidity.Problem.None,
    "Turbidity no problem")
control.assert(UNBdevTurbidity.problemFor(SAT, 0) == UNBdevTurbidity.Problem.MaxedOut,
    "Turbidity at maximum")
control.assert(UNBdevTurbidity.problemFor(SAT - 1, 0) == UNBdevTurbidity.Problem.None,
    "Turbidity just below maximum")
control.assert(UNBdevTurbidity.problemFor(500, NOISY) == UNBdevTurbidity.Problem.None,
    "Turbidity spread at limit")
control.assert(UNBdevTurbidity.problemFor(500, NOISY + 1) == UNBdevTurbidity.Problem.Unsteady,
    "Turbidity noisy")
control.assert(UNBdevTurbidity.problemFor(SAT, NOISY + 1) == UNBdevTurbidity.Problem.MaxedOut,
    "Turbidity maximum before noisy")

// Compile the public API without performing hardware I/O.
if (false) {
    const turbiditySensor = UNBdevTurbidity.createTurbiditySensor(UNBdevTurbidity.Terminal.P1)
    turbiditySensor.setDividerRatio(1.5)
    turbiditySensor.setClearWaterReading(930)
    turbiditySensor.zeroInClearWater()
    if (turbiditySensor.lastProblem() == UNBdevTurbidity.Problem.ZeroNotSaved) {
        turbiditySensor.resetZero()
    }
    const cloudy = turbiditySensor.cloudiness()
    const raw = turbiditySensor.reading()
    const mv = turbiditySensor.voltage()
    basic.showNumber(cloudy + raw + mv + turbiditySensor.readingSpread()
        + turbiditySensor.clearWaterReading())
}
