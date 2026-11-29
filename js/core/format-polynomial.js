import { normalizePolynomial } from "./polynomial.js";
import { formatSci } from "./formatters.js";

export function formatPolynomial(coefficients, variable = "s") {
    const coeffs = normalizePolynomial(coefficients);
    if (coeffs.length === 1 && coeffs[0] === 0) return "0";

    const n = coeffs.length;
    let result = "";

    coeffs.forEach((coeff, index) => {
        if (coeff === 0) return;

        const power = n - 1 - index;
        const isFirst = result === "";
        const abs = Math.abs(coeff);
        const sign = coeff < 0 ? " - " : (isFirst ? "" : " + ");
        
        // استخدام دالة التنسيق العلمي
        const coeffStr = formatSci(abs);

        let term;
        if (power === 0) {
            term = coeffStr;
        } else if (power === 1) {
            term = coeffStr === "1" ? variable : `${coeffStr}${variable}`;
        } else {
            term = coeffStr === "1" ? `${variable}^{${power}}` : `${coeffStr}${variable}^{${power}}`;
        }

        result += sign + term;
    });

    return result;
}