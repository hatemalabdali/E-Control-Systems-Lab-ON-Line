export function deriveRCSystem({ R, C, e = 1 }) {
    if (R <= 0 || C <= 0) throw new Error("R and C must be positive.");
    const tau = R * C;
    return [
        { title: "Kirchhoff Voltage Law", explanation: "Apply KVL.", equation: String.raw`V_{in}=V_R+V_C` },
        { title: "Component Equations", explanation: "Ohm's law and capacitor equation.", equation: String.raw`V_R=Ri, \quad i=C\frac{dV_C}{dt}` },
        { title: "Differential Equation", explanation: "Substitute components.", equation: String.raw`RC\frac{dV_C}{dt}+V_C=e(t)` },
        { title: "Transfer Function", explanation: "Apply Laplace (zero ICs).", equation: String.raw`G(s)=\frac{1}{RCs+1}` },
        { title: "Numerical Parameters", explanation: "Time constant.", equation: String.raw`\tau=RC=${tau}\ \mathrm{s}` }
    ];
}

export function deriveRLCSystem({ R, L, C, e = 1 }) {
    if (R <= 0 || L <= 0 || C <= 0) throw new Error("R, L, and C must be positive.");
    const omega_n = 1 / Math.sqrt(L * C);
    const alpha = R / (2 * L);
    const zeta = alpha / omega_n;

    return [
        { title: "Kirchhoff Voltage Law", explanation: "Apply KVL.", equation: String.raw`V_{in}=V_R+V_L+V_C` },
        { title: "Component Equations", explanation: "Laws for R, L, and C.", equation: String.raw`V_R=Ri, \quad V_L=L\frac{di}{dt}, \quad i=C\frac{dV_C}{dt}` },
        { title: "Differential Equation", explanation: "Substitute and arrange.", equation: String.raw`LC\frac{d^2V_C}{dt^2}+RC\frac{dV_C}{dt}+V_C=e(t)` },
        { title: "Transfer Function", explanation: "Apply Laplace.", equation: String.raw`G(s)=\frac{1}{LCs^2+RCs+1}` },
        { title: "Characteristic Equation", explanation: "Denominator roots.", equation: String.raw`s^2 + \frac{R}{L}s + \frac{1}{LC} = 0` },
        { title: "Parameters", explanation: "Calculate alpha and omega_n.", equation: String.raw`\alpha=\frac{R}{2L}=${alpha.toFixed(12)}, \quad \omega_0=\frac{1}{\sqrt{LC}}=${omega_n.toFixed(12)}` }
    ];
}

export function deriveRLSystem({ R, L }) {
    const tau = L / R;
    return [
        { title: "Kirchhoff Voltage Law", explanation: "Apply KVL.", equation: String.raw`V_{in}=V_R+V_L` },
        { title: "Component Equations", explanation: "Ohm's law and inductor voltage.", equation: String.raw`V_R=Ri, \quad V_L=L\frac{di}{dt}` },
        { title: "Differential Equation", explanation: "Substitute components.", equation: String.raw`L\frac{di}{dt}+Ri=e(t)` },
        { title: "Transfer Function", explanation: "Apply Laplace.", equation: String.raw`G(s)=\frac{I(s)}{E(s)}=\frac{1/L}{s+R/L}` },
        { title: "Numerical Parameters", explanation: "Time constant.", equation: String.raw`\tau=\frac{L}{R}=${tau.toFixed(4)}\ \mathrm{s}` }
    ];
}

export function deriveMSDSystem({ m, c, k }) {
    const wn = Math.sqrt(k/m);
    const zeta = c / (2*Math.sqrt(m*k));
    return [
        { title: "Newton's Second Law", explanation: "Sum of forces on the mass.", equation: String.raw`F(t) = m\ddot{x} + c\dot{x} + kx` },
        { title: "Transfer Function", explanation: "Apply Laplace (zero ICs).", equation: String.raw`G(s)=\frac{X(s)}{F(s)}=\frac{1}{ms^2+cs+k}` },
        { title: "Natural Frequency", explanation: "Extract omega_n.", equation: String.raw`\omega_n=\sqrt{\frac{k}{m}}=${wn.toFixed(12)}\ \mathrm{rad/s}` },
        { title: "Damping Ratio", explanation: "Extract zeta.", equation: String.raw`\zeta=\frac{c}{2\sqrt{km}}=${zeta.toFixed(12)}` }
    ];
}

export function deriveTankSystem({ A, R }) {
    const tau = A * R;
    return [
        { title: "Mass Balance", explanation: "Rate of change of volume.", equation: String.raw`A\frac{dh}{dt} = q_{in} - q_{out}` },
        { title: "Valve Flow", explanation: "Torricelli's law (linearized).", equation: String.raw`q_{out} = \frac{h}{R}` },
        { title: "Differential Equation", explanation: "Substitute flow.", equation: String.raw`A\frac{dh}{dt} + \frac{h}{R} = q_{in}(t)` },
        { title: "Transfer Function", explanation: "Apply Laplace.", equation: String.raw`G(s)=\frac{H(s)}{Q_{in}(s)}=\frac{R}{ARs+1}` },
        { title: "Time Constant", explanation: "Calculate tau.", equation: String.raw`\tau = AR = ${tau.toFixed(12)}\ \mathrm{s}` }
    ];
}

export function deriveMassDamper({ m, c }) {
    const tau = m / c;
    return [
        { title: "Newton's Second Law", explanation: "Sum of forces (no spring).", equation: String.raw`F(t) = m\dot{v} + cv` },
        { title: "Differential Equation", explanation: "Rearrange.", equation: String.raw`\frac{dv}{dt} + \frac{c}{m}v = \frac{F(t)}{m}` },
        { title: "Transfer Function", explanation: "Apply Laplace.", equation: String.raw`G(s)=\frac{V(s)}{F(s)}=\frac{1}{ms+c}` },
        { title: "Time Constant", explanation: "Calculate tau.", equation: String.raw`\tau=\frac{m}{c}=${tau.toFixed(4)}\ \mathrm{s}` }
    ];
}

export function deriveDoubleTank({ A1, A2, R1, R2 }) {
    return [
        { title: "Mass Balance Tank 1", explanation: "Rate of change of volume.", equation: String.raw`A_1\frac{dh_1}{dt} = q_{in} - \frac{h_1 - h_2}{R_1}` },
        { title: "Mass Balance Tank 2", explanation: "Rate of change of volume.", equation: String.raw`A_2\frac{dh_2}{dt} = \frac{h_1 - h_2}{R_1} - \frac{h_2}{R_2}` },
        { title: "Transfer Function", explanation: "Apply Laplace and eliminate h1.", equation: String.raw`G(s)=\frac{H_2(s)}{Q_{in}(s)}=\frac{R_2}{A_1 A_2 R_1 R_2 s^2 + (A_1 R_1 + A_2 R_1 + A_2 R_2)s + 1}` }
    ];
}