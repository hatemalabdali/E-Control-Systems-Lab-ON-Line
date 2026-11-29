import { createSystemModel } from "../../core/system-model.js";
import { validatePositive } from "../../core/validators.js";

export const eq1Schema = {
    id: "math-first-order-equation",
    name: "First Order Differential Equation",
    headerHtml: `
        <div style="text-align: center; margin-bottom: 20px; background: #f7f9fc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; direction: ltr;">
            <div style="font-size: 1.1em; margin-bottom: 10px;">\\[ \\color{#c0392b}{A}\\dot{y} + \\color{#27ae60}{B}y = \\color{#2980b9}{C}x \\]</div>
            <div style="font-size: 0.9em; color: #555;">\\[ y(0) = \\color{#27ae60}{E}, \\quad x(t) = \\color{#2980b9}{F} \\text{ for } t \\ge 0 \\]</div>
        </div>
    `,
    fields: [
        { name: "A", label: "A (Coeff of y')", unit: "", default: 1, min: 0.0001, color: "#c0392b" },
        { name: "B", label: "B (Coeff of y)", unit: "", default: 2, min: 0, color: "#27ae60" },
        { name: "C", label: "C (Input Coeff)", unit: "", default: 5, min: 0, color: "#2980b9" },
        { name: "y0", label: "E (Initial y(0))", unit: "", default: 0, color: "#27ae60" },
        { name: "inputVal", label: "F (Input Step Value)", unit: "", default: 1, color: "#2980b9" }
    ]
};

export function createFirstOrderEquationSystem({ A, B, C, y0, inputVal }) {
    A = validatePositive(A, "Coefficient A");
    B = validatePositive(B, "Coefficient B");
    C = Number(C);
    
    const tau = A / B;
    const a = -B / A;
    const b = C / A;

    return createSystemModel({
        id: "math-first-order-equation",
        name: "First Order Equation",
        domain: "math",
        order: 1,
        parameters: { A, B, C, inputVoltage: inputVal, y0, timeConstant: tau },
        stateSpace: { A: [[a]], B: [b], C: [1], D: [0] },
        transferFunction: { numerator: [C], denominator: [A, B] },
        initialConditions: [y0]
    });
}