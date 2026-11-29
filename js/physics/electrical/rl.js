import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const rlSchema = {
    id: "electrical-rl-series",
    name: "Series RL Circuit",
    fields: [
        { name: "e", label: "Input Voltage (e)", unit: "V", default: 5, min: -1000 },
        { name: "i0", label: "Initial Current (i0)", unit: "A", default: 0, min: -1000 },
        { name: "R", label: "Resistance (R)", unit: "Ω", default: 10, min: 0.1 },
        { name: "L", label: "Inductance (L)", unit: "H", default: 0.5, min: 0.001 }
    ]
};

export function createRLSystem({ R, L, inputVoltage = 1, initialCurrent = 0 }) {
    R = validatePositive(R, "Resistance");
    L = validatePositive(L, "Inductance");
    inputVoltage = Number(inputVoltage);
    initialCurrent = Number(initialCurrent);

    const tau = L / R; // ثابت الزمن للدائرة RL
    const a = -R / L;
    const b = 1 / L;

    return createSystemModel({
        id: "electrical-rl-series",
        name: "Series RL Circuit",
        domain: "electrical",
        order: 1,
        parameters: { R, L, inputVoltage, initialCurrent, timeConstant: tau },
        stateSpace: { A: [[a]], B: [b], C: [1], D: [0] }, // الخرج هنا هو التيار i(t)
        transferFunction: { numerator: [1/L], denominator: [1, R/L] },
        initialConditions: [initialCurrent]
    });
}