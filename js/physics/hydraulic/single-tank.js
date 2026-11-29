import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const tankSchema = {
    id: "hydraulic-single-tank",
    name: "Single Tank System",
    fields: [
        { name: "qin", label: "Inflow (q_in)", unit: "m³/s", default: 1, min: 0 },
        { name: "h0", label: "Initial Level (h0)", unit: "m", default: 0, min: 0 },
        { name: "A", label: "Tank Area (A)", unit: "m²", default: 2, min: 0.1 },
        { name: "R", label: "Valve Resistance (R)", unit: "s/m²", default: 1.5, min: 0.1 }
    ]
};

export function createTankSystem({ A, R, inputFlow = 1, initialLevel = 0 }) {
    A = validatePositive(A, "Tank Area");
    R = validatePositive(R, "Valve Resistance");

    const tau = A * R;
    const a = -1 / tau;
    const b = R / tau; // معادلة الخزان: dh/dt = -h/(AR) + q_in/A

    return createSystemModel({
        id: "hydraulic-single-tank",
        name: "Single Tank",
        domain: "hydraulic",
        order: 1,
        parameters: { A, R, inputFlow, initialLevel, timeConstant: tau },
        stateSpace: { A: [[a]], B: [b], C: [R], D: [0] }, // الخرج هو المستوى h(t)
        transferFunction: { numerator: [R], denominator: [A * R, 1] },
        initialConditions: [initialLevel]
    });
}