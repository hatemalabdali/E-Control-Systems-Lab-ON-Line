
import { validateArray } from "./validators.js";


export function normalizePolynomial(coefficients) {

    const result = validateArray(
        coefficients,
        "Polynomial"
    );

    while (result.length > 1 && result[0] === 0) {
        result.shift();
    }

    if (result.every(value => value === 0)) {
        return [0];
    }

    return result;
}


export function evaluatePolynomial(coefficients, x) {
    const values = normalizePolynomial(coefficients);

    return values.reduce(
        (result, coefficient) => result * x + coefficient,
        0
    );
}

export function getPolynomialOrder(coefficients) {
    const normalized = normalizePolynomial(coefficients);

    if (normalized.length === 1 && normalized[0] === 0) {
        throw new Error("Zero polynomial has no defined order.");
    }

    return normalized.length - 1;
}
