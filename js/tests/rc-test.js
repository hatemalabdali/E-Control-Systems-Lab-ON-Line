
import { createRCSystem } from "../physics/electrical/rc.js";

import {
    simulateFirstOrderStep
} from "../analysis/time-response.js";

import {
    getTransferFunction
} from "../analysis/transfer-function.js";

import {
    deriveRCSystem
} from "../derivation/electrical-derivation.js";

export function runRCTests() {

    const R = 1000;
    const C = 0.0001;

    const system = createRCSystem({
        R,
        C,
        inputVoltage: 5,
        initialVoltage: 0
    });

    const tf = getTransferFunction(system);

    const result = simulateFirstOrderStep(system, {
        amplitude: 5,
        duration: 2,
        samples: 101
    });

    const derivation = deriveRCSystem({ R, C });

    const tests = [
        {
            name: "System order",
            actual: system.order,
            expected: 1,
            passed: system.order === 1
        },
        {
            name: "Time constant",
            actual: system.parameters.timeConstant,
            expected: 0.1,
            passed: Math.abs(system.parameters.timeConstant - 0.1) < 1e-10
        },
        {
            name: "Transfer function denominator",
            actual: tf.denominator,
            expected: [1, 10],
            passed:
                Math.abs(tf.denominator[0] - 1) < 1e-10 &&
                Math.abs(tf.denominator[1] - 10) < 1e-10
        },
        {
            name: "Initial response",
            actual: result.response[0],
            expected: 0,
            passed: Math.abs(result.response[0]) < 1e-10
        },
        {
            name: "Final response",
            actual: result.response[result.response.length - 1],
            expected: 5,
            passed: Math.abs(
                result.response[result.response.length - 1] - 5
            ) < 1e-5
        },
        {
            name: "Derivation steps",
            actual: derivation.length,
            expected: ">= 5",
            passed: derivation.length >= 5
        }
    ];

    const failed = tests.filter(test => !test.passed);

    console.table(tests);

    return {
        tests,
        passed: failed.length === 0,
        failedCount: failed.length,
        failedTests: failed
    };
}
