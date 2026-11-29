
export const UNITS = {
    resistance: "ohm",
    capacitance: "F",
    inductance: "H",
    voltage: "V",
    current: "A",
    time: "s",
    frequency: "rad/s",
    mass: "kg",
    force: "N",
    displacement: "m"
};

export function convertCapacitance(value, from, to) {
    const factors = {
        F: 1,
        mF: 1e-3,
        uF: 1e-6,
        nF: 1e-9,
        pF: 1e-12
    };

    if (!(from in factors) || !(to in factors)) {
        throw new Error("Unsupported capacitance unit.");
    }

    return value * factors[from] / factors[to];
}

export function convertResistance(value, from, to) {
    const factors = {
        ohm: 1,
        kohm: 1e3,
        Mohm: 1e6
    };

    if (!(from in factors) || !(to in factors)) {
        throw new Error("Unsupported resistance unit.");
    }

    return value * factors[from] / factors[to];
}
