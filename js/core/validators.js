
function toFiniteNumber(value, name) {

    if (
        value === null ||
        value === undefined ||
        typeof value === "boolean" ||
        (typeof value === "string" && value.trim() === "")
    ) {
        throw new Error(`${name} must be a valid number.`);
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        throw new Error(`${name} must be a finite number.`);
    }

    return number;
}

export function validatePositive(value, name) {

    const number = toFiniteNumber(value, name);

    if (number <= 0) {
        throw new Error(`${name} must be a positive number.`);
    }

    return number;
}

export function validateFinite(value, name) {
    return toFiniteNumber(value, name);
}

export function validateArray(values, name) {

    if (!Array.isArray(values) || values.length === 0) {
        throw new Error(`${name} must be a non-empty array.`);
    }

    return values.map((value, index) =>
        validateFinite(value, `${name}[${index}]`)
    );
}
