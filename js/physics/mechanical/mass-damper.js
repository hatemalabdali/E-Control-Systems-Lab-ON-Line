import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const massDamperSchema = {
    id: "mechanical-mass-damper",
    name: "Mass-Damper System",
    fields: [
        { name: "f", label: "Input Force (F)", unit: "N", default: 10, min: -1000 },
        { name: "v0", label: "Initial Velocity (v0)", unit: "m/s", default: 0, min: -100 },
        { name: "m", label: "Mass (m)", unit: "kg", default: 2, min: 0.01 },
        { name: "c", label: "Damping (c)", unit: "Ns/m", default: 4, min: 0.1 }
    ]
};

export function createMassDamperSystem({ m, c, inputForce = 1, initialV = 0 }) {
    m = validatePositive(m, "Mass");
    c = validatePositive(c, "Damping");

    const tau = m / c;
    const a = -c / m;
    const b = 1 / m;

    return createSystemModel({
        id: "mechanical-mass-damper",
        name: "Mass-Damper System",
        domain: "mechanical",
        order: 1,
        parameters: { m, c, inputForce, initialV, timeConstant: tau },
        stateSpace: { A: [[a]], B: [b], C: [1], D: [0] }, // الخرج هو السرعة v(t)
        transferFunction: { numerator: [1], denominator: [m, c] },
        initialConditions: [initialV]
    });
}