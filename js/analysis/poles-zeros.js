export function getPolesZeros(system) {
    const { order, parameters } = system;
    
    if (order === 1) {
        const tau = parameters.timeConstant;
        const pole = -1 / tau;
        return { poles: [{ re: pole, im: 0 }], zeros: [] };
    } else if (order === 2) {
        const wn = parameters.omega_n;
        const zeta = parameters.zeta;
        const alpha = zeta * wn;
        
        if (zeta < 1) {
            // Underdamped: أقطاب مركبة
            const omega_d = wn * Math.sqrt(1 - zeta * zeta);
            return {
                poles: [
                    { re: -alpha, im: omega_d },
                    { re: -alpha, im: -omega_d }
                ],
                zeros: []
            };
        } else {
            // Critically Damped or Overdamped: أقطاب حقيقية
            const sqrtZeta2Minus1 = Math.sqrt(Math.max(0, zeta * zeta - 1));
            const s1 = -alpha + wn * sqrtZeta2Minus1;
            const s2 = -alpha - wn * sqrtZeta2Minus1;
            return {
                poles: [
                    { re: s1, im: 0 },
                    { re: s2, im: 0 }
                ],
                zeros: []
            };
        }
    }
    return { poles: [], zeros: [] };
}