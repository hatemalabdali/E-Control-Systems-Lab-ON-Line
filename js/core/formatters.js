export function formatSci(value) {
    if (value === 0) return "0";
    const absVal = Math.abs(value);
    
    // إذا كان الرقم صغيراً جداً أو كبيراً جداً، نستخدم الصيغة العلمية
    if (absVal < 0.01 || absVal >= 10000) {
        const expStr = value.toExponential(2); // مثلاً 2.50e-4
        const [baseStr, expStrNum] = expStr.split('e');
        const base = parseFloat(baseStr);
        const exp = parseInt(expStrNum, 10);
        
        if (base === 1) return `10^{${exp}}`;
        if (base === -1) return `-10^{${exp}}`;
        return `${base} \\times 10^{${exp}}`;
    }
    
    // للأرقام العادية
    return Number(value.toFixed(4)).toString();
}