import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const doubleTankSchema = {
    id: "hydraulic-double-tank",
    name: "Two Coupled Tanks",
    fields: [
        { name: "qin", label: "Inflow (q_in)", unit: "m³/s", default: 1, min: 0 },
        { name: "h1_0", label: "Tank 1 Initial Level", unit: "m", default: 0, min: 0 },
        { name: "h2_0", label: "Tank 2 Initial Level", unit: "m", default: 0, min: 0 },
        { name: "A1", label: "Tank 1 Area", unit: "m²", default: 1, min: 0.1 },
        { name: "A2", label: "Tank 2 Area", unit: "m²", default: 1, min: 0.1 },
        { name: "R1", label: "Connecting Valve R1", unit: "s/m²", default: 1, min: 0.1 },
        { name: "R2", label: "Output Valve R2", unit: "s/m²", default: 1, min: 0.1 }
    ]
};

export function createDoubleTankSystem({ A1, A2, R1, R2, inputFlow = 1, initialH1 = 0, initialH2 = 0 }) {
    A1 = validatePositive(A1, "Tank 1 Area");
    A2 = validatePositive(A2, "Tank 2 Area");
    R1 = validatePositive(R1, "Valve R1");
    R2 = validatePositive(R2, "Valve R2");

    // حساب معاملات الدرجة الثانية
    const a2 = A1 * A2 * R1 * R2;
    const a1 = A1 * R1 + A2 * R1 + A2 * R2;
    const omega_n = 1 / Math.sqrt(a2);
    const zeta = a1 / (2 * Math.sqrt(a2));

    // حساب معدل تغير المستوى الابتدائي للخزان الثاني (جديد)
    const dy0 = ((initialH1 - initialH2) / (A2 * R1)) - (initialH2 / (A2 * R2));

    const a11 = -1 / (A1 * R1), a12 = 1 / (A1 * R1);
    const a21 = 1 / (A2 * R1), a22 = -1 / (A2 * R1) - 1 / (A2 * R2);
    const b1 = 1 / A1, b2 = 0;
    const c1 = 0, c2 = 1; // الخرج هو مستوى الخزان الثاني

    return createSystemModel({
        id: "hydraulic-double-tank",
        name: "Two Coupled Tanks",
        domain: "hydraulic",
        order: 2,
        // تمت إضافة dy0 (جديد)
        parameters: { A1, A2, R1, R2, inputFlow, initialH1, initialH2, omega_n, zeta, dy0 },
        stateSpace: { A: [[a11, a12], [a21, a22]], B: [b1, b2], C: [c1, c2], D: [0] },
        transferFunction: { numerator: [1 / (A1 * A2 * R1)], denominator: [a2, a1, 1] },
        initialConditions: [initialH1, initialH2]
    });
}