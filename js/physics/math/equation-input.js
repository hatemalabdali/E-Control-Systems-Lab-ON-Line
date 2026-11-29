import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const equationSchema = {
    id: "math-equation-input",
    name: "Differential Equation Input",
    // المعادلة التوضيحية بالألوان (جديد)
    headerHtml: `
        <div style="text-align: center; margin-bottom: 20px; background: #f7f9fc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; direction: ltr;">
            <div style="font-size: 1.1em; margin-bottom: 10px;">\\[ \\color{#c0392b}{A}\\ddot{y} + \\color{#d35400}{B}\\dot{y} + \\color{#27ae60}{C}y = \\color{#2980b9}{D}x \\]</div>
            <div style="font-size: 0.9em; color: #555;">\\[ y(0) = \\color{#27ae60}{E}, \\quad x(t) = \\color{#2980b9}{F} \\text{ for } t \\ge 0 \\]</div>
        </div>
    `,
    fields: [
        { name: "A", label: "A (Coeff of y'')", unit: "", default: 5, min: 0.0001, color: "#c0392b" },
        { name: "B", label: "B (Coeff of y')", unit: "", default: 6, min: 0, color: "#d35400" },
        { name: "C", label: "C (Coeff of y)", unit: "", default: 1, min: 0, color: "#27ae60" },
        { name: "D", label: "D (Input Coeff)", unit: "", default: 1, min: 0, color: "#2980b9" },
        { name: "y0", label: "E (Initial y(0))", unit: "", default: 0, color: "#27ae60" },
        { name: "dy0", label: "Initial y'(0)", unit: "", default: 0 },
        { name: "inputVal", label: "F (Input Step Value)", unit: "", default: 1, color: "#2980b9" }
    ]
};

export function createEquationSystem({ A, B, C, D, y0, dy0, inputVal }) {
    A = validatePositive(A, "Coefficient A");
    B = Number(B);
    C = Number(C);
    D = Number(D);

    if (B < 0 || C < 0) throw new Error("Coefficients B and C must be non-negative for a stable standard system.");

    // الحسابات الرياضية المفقودة (جديد)
    const omega_n = Math.sqrt(C / A);
    const zeta = B / (2 * Math.sqrt(A * C));

    const a11 = 0, a12 = 1;
    const a21 = -C / A, a22 = -B / A;
    const b1 = 0, b2 = D / A;
    const c1 = 1, c2 = 0; 

    return createSystemModel({
        id: "math-equation-input",
        name: "Equation Model (A y'' + B y' + C y = D x)",
        domain: "math",
        order: 2,
        // تمت إضافة omega_n, zeta, dy0 (جديد)
        parameters: { A, B, C, D, inputVoltage: inputVal, y0, dy0, omega_n, zeta, inputForce: inputVal },
        stateSpace: { A: [[a11, a12], [a21, a22]], B: [b1, b2], C: [c1, c2], D: [0] },
        transferFunction: { numerator: [D], denominator: [A, B, C] },
        initialConditions: [y0, dy0]
    });
}