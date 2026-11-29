import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const rlcSchema = {
    id: "electrical-rlc-series",
    name: "Series RLC Circuit",
    fields: [
        { name: "e", label: "Input Voltage (e)", unit: "V", default: 5, min: -1000 },
        { name: "vc0", label: "Initial Voltage (Vc0)", unit: "V", default: 0, min: -1000 },
        { name: "iL0", label: "Initial Current (iL0)", unit: "A", default: 0, min: -1000 },
        { name: "R", label: "Resistance (R)", unit: "Ω", default: 10, min: 0.1 },
        { name: "L", label: "Inductance (L)", unit: "H", default: 0.5, min: 0.001 },
        { name: "C", label: "Capacitance (C)", unit: "F", default: 0.0005, min: 1e-9 }
    ]
};

export function createRLCSystem({ R, L, C, inputVoltage = 1, initialVoltage = 0, initialCurrent = 0 }) {
    R = validatePositive(R, "Resistance");
    L = validatePositive(L, "Inductance");
    C = validatePositive(C, "Capacitance");

    const omega_n = 1 / Math.sqrt(L * C);
    const zeta = (R / 2) * Math.sqrt(C / L);

    const a11 = 0, a12 = 1 / C;
    const a21 = -1 / L, a22 = -R / L;
    const b1 = 0, b2 = 1 / L;
    const c1 = 1, c2 = 0;

    return createSystemModel({
        id: "electrical-rlc-series",
        name: "Series RLC Circuit",
        domain: "electrical",
        order: 2,
        // تمت إضافة dy0 وهي مشتقة الجهد الابتدائية (التيار/السعة) (جديد)
        parameters: { R, L, C, inputVoltage, initialVoltage, initialCurrent, omega_n, zeta, dy0: initialCurrent / C },
        stateSpace: { A: [[a11, a12], [a21, a22]], B: [b1, b2], C: [c1, c2], D: [0] },
        transferFunction: { numerator: [1], denominator: [L * C, R * C, 1] },
        initialConditions: [initialVoltage, initialCurrent]
    });
}