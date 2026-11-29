import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const rcSchema = {
    id: "electrical-rc-series",
    name: "Series RC Circuit",
    fields: [
        { name: "e", label: "Input Voltage (e)", unit: "V", default: 5, min: -1000 },
        { name: "vc0", label: "Initial Voltage (Vc0)", unit: "V", default: 0, min: -1000 },
        { name: "R", label: "Resistance (R)", unit: "Ω", default: 1000, min: 1 },
        { name: "C", label: "Capacitance (C)", unit: "F", default: 0.0001, min: 1e-9 }
    ]
};

export function createRCSystem({ R, C, inputVoltage = 1, initialVoltage = 0 }) {
    R = validatePositive(R, "Resistance");
    C = validatePositive(C, "Capacitance");

    inputVoltage = Number(inputVoltage);
    initialVoltage = Number(initialVoltage);

    const tau = R * C;
    const a = -1 / tau;
    const b = 1 / tau;

    return createSystemModel({
        id: "electrical-rc-series",
        name: "Series RC Circuit",
        domain: "electrical",
        order: 1,
        parameters: { R, C, inputVoltage, initialVoltage, timeConstant: tau },
        stateSpace: { A: [[a]], B: [b], C: [1], D: [0] },
        transferFunction: { numerator: [1], denominator: [tau, 1] },
        initialConditions: [initialVoltage]
    });
}