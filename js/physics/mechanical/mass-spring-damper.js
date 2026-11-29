import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const msdSchema = {
    id: "mechanical-msd",
    name: "Mass-Spring-Damper System",
    fields: [
        { name: "f", label: "Input Force (F)", unit: "N", default: 10, min: -1000 },
        { name: "x0", label: "Initial Displacement (x0)", unit: "m", default: 0, min: -100 },
        { name: "v0", label: "Initial Velocity (v0)", unit: "m/s", default: 0, min: -100 },
        { name: "m", label: "Mass (m)", unit: "kg", default: 1, min: 0.01 },
        { name: "c", label: "Damping (c)", unit: "Ns/m", default: 2, min: 0 },
        { name: "k", label: "Spring Constant (k)", unit: "N/m", default: 10, min: 0.1 }
    ]
};

export function createMSDSystem({ m, c, k, inputForce = 1, initialX = 0, initialV = 0 }) {
    m = validatePositive(m, "Mass");
    k = validatePositive(k, "Spring Constant");
    c = Number(c) >= 0 ? Number(c) : 0; // التخميد يمكن أن يكون صفراً

    const omega_n = Math.sqrt(k / m);
    const zeta = c / (2 * Math.sqrt(m * k));

    // State space: x1 = position (x), x2 = velocity (v)
    const a11 = 0, a12 = 1;
    const a21 = -k / m, a22 = -c / m;
    const b1 = 0, b2 = 1 / m;
    const c1 = 1, c2 = 0; // الخرج هو الإزاحة

    return createSystemModel({
        id: "mechanical-msd",
        name: "Mass-Spring-Damper",
        domain: "mechanical",
        order: 2,
        // تمت إضافة dy0 (جديد)
        parameters: { m, c, k, inputForce, initialX, initialV, omega_n, zeta, dy0: initialV }, 
        stateSpace: { A: [[a11, a12], [a21, a22]], B: [b1, b2], C: [c1, c2], D: [0] },
        transferFunction: { numerator: [1], denominator: [m, c, k] },
        initialConditions: [initialX, initialV]
    });
}