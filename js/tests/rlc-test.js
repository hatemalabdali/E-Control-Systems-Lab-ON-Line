import { createRLCSystem } from "../physics/electrical/rlc-series.js";
import { calculateSecondOrderPerformance } from "../analysis/performance.js";

export function runRLCTests() {
    const R = 10, L = 0.5, C = 0.0005;
    const system = createRLCSystem({ R, L, C });
    const perf = calculateSecondOrderPerformance({ R, L, C });

    const tests = [
        {
            name: "System order",
            passed: system.order === 2,
            actual: system.order, expected: 2
        },
        {
            name: "Natural frequency",
            passed: Math.abs(perf.omega_n - 63.245) < 0.01,
            actual: perf.omega_n, expected: 63.245
        },
        {
            name: "Damping ratio",
            passed: Math.abs(perf.zeta - 0.1581) < 0.001,
            actual: perf.zeta, expected: 0.1581
        },
        {
            name: "Damping Type",
            passed: perf.dampingType === "Underdamped",
            actual: perf.dampingType, expected: "Underdamped"
        },
        {
            name: "Overshoot",
            passed: Math.abs(perf.overshoot - 60.43) < 0.5,
            actual: perf.overshoot, expected: "~60.43%"
        }
    ];

    const failed = tests.filter(t => !t.passed);
    console.table(tests);
    return { tests, passed: failed.length === 0, failedCount: failed.length };
}