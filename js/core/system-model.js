
import {
    validateFinite,
    validateArray
} from "./validators.js";

function deepFreeze(object) {

    if (
        object === null ||
        typeof object !== "object" ||
        Object.isFrozen(object)
    ) {
        return object;
    }

    Object.values(object).forEach(value => {
        deepFreeze(value);
    });

    return Object.freeze(object);
}

export function createSystemModel({
    id,
    name,
    domain,
    order,
    stateSpace,
    transferFunction,
    initialConditions = [],
    parameters = {}
}) {

    if (!id || !name || !domain) {
        throw new Error("System identity is incomplete.");
    }

    if (!Number.isInteger(order) || order < 1) {
        throw new Error("Invalid system order.");
    }

    if (!stateSpace && !transferFunction) {
        throw new Error("System mathematical model is missing.");
    }

    let normalizedStateSpace = null;

    if (stateSpace) {

        const { A, B, C, D } = stateSpace;

        if (
            !Array.isArray(A) ||
            A.length !== order ||
            A.some(row =>
                !Array.isArray(row) ||
                row.length !== order
            )
        ) {
            throw new Error("Invalid A matrix dimensions.");
        }

        if (
            !Array.isArray(B) ||
            B.length !== order ||
            !Array.isArray(C) ||
            C.length !== order ||
            !Array.isArray(D) ||
            D.length !== 1
        ) {
            throw new Error("Invalid state-space dimensions.");
        }

        normalizedStateSpace = {

            A: A.map((row, index) =>
                validateArray(row, `A[${index}]`)
            ),

            B: validateArray(B, "B"),

            C: validateArray(C, "C"),

            D: validateArray(D, "D")
        };
    }

    let normalizedTF = null;

    if (transferFunction) {

        const numerator = validateArray(
            transferFunction.numerator,
            "Numerator"
        );

        const denominator = validateArray(
            transferFunction.denominator,
            "Denominator"
        );

        if (denominator[0] === 0) {
            throw new Error(
                "Invalid denominator leading coefficient."
            );
        }

        normalizedTF = {
            numerator,
            denominator
        };
    }

    if (!Array.isArray(initialConditions)) {
        throw new Error("Initial conditions must be an array.");
    }

    const initial = validateArray(
        initialConditions.length
            ? initialConditions
            : [0],
        "Initial conditions"
    );

    if (initial.length !== order) {
        throw new Error(
            "Initial conditions must match system order."
        );
    }

    if (
        parameters === null ||
        typeof parameters !== "object" ||
        Array.isArray(parameters)
    ) {
        throw new Error("Invalid system parameters.");
    }

    return deepFreeze({

        id,
        name,
        domain,
        order,

        stateSpace: normalizedStateSpace,

        transferFunction: normalizedTF,

        initialConditions: initial,

        parameters: { ...parameters }

    });
}
