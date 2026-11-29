
import {
    normalizePolynomial,
    getPolynomialOrder
} from "../core/polynomial.js";

export function getTransferFunction(model) {

    if (!model.transferFunction) {
        throw new Error("Transfer function is unavailable.");
    }

    const numerator = normalizePolynomial(
        model.transferFunction.numerator
    );

    const denominator = normalizePolynomial(
        model.transferFunction.denominator
    );

    const leading = denominator[0];

    return {
        numerator: numerator.map(value => value / leading),
        denominator: denominator.map(value => value / leading),

        numeratorOrder: getPolynomialOrder(numerator),
        denominatorOrder: getPolynomialOrder(denominator),

        systemOrder: getPolynomialOrder(denominator)
    };
}
