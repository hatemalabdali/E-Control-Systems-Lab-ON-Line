export function calculatePerformance(system, response) {
    const { id, order, parameters } = system;

    let inputSignal = 0;
    if (id.includes('electrical')) inputSignal = parameters.inputVoltage;
    else if (id.includes('mechanical')) inputSignal = parameters.inputForce;
    else if (id.includes('hydraulic')) inputSignal = parameters.inputFlow;
    else if (id === 'math-equation-input' || id === 'math-first-order-equation') inputSignal = parameters.inputVoltage;

    let vcss = 0;
    let Vmax = inputSignal;
    let tp = Infinity;
    let overshoot = 0;
    let vcTs = inputSignal;

    let alpha = null, omega_0 = null, zeta = null, omega_d = null, phi_deg = null;
    let p1 = "N/A", p2 = "N/A", tau = null, ts = Infinity, vcTau = null;
    let timeEquationExpanded = "";
    let timeEquationPhase = null;
    let dampingType = "N/A";

    if (id === 'electrical-rc-series') {
        tau = parameters.timeConstant;
        vcss = parameters.inputVoltage;
        ts = 4 * tau;
        vcTau = vcss + (parameters.initialVoltage - vcss) * Math.exp(-1);
        dampingType = "First Order (الدرجة الأولى)";
        const term1 = parameters.initialVoltage !== 0 ? `${parameters.initialVoltage.toFixed(2)}e^{-\\frac{t}{${tau.toFixed(3)}}}` : "0";
        const term2 = (vcss - parameters.initialVoltage) !== 0 ? `${(vcss - parameters.initialVoltage).toFixed(2)}(1 - e^{-\\frac{t}{${tau.toFixed(3)}}})` : "0";
        timeEquationExpanded = `${term1} + ${term2}`;
        
    } else if (id === 'electrical-rl-series') {
        tau = parameters.timeConstant;
        vcss = parameters.inputVoltage / parameters.R;
        ts = 4 * tau;
        vcTau = vcss + (parameters.initialCurrent - vcss) * Math.exp(-1);
        dampingType = "First Order (الدرجة الأولى)";
        const term1 = parameters.initialCurrent !== 0 ? `${parameters.initialCurrent.toFixed(2)}e^{-\\frac{t}{${tau.toFixed(3)}}}` : "0";
        const term2 = (vcss - parameters.initialCurrent) !== 0 ? `${(vcss - parameters.initialCurrent).toFixed(2)}(1 - e^{-\\frac{t}{${tau.toFixed(3)}}})` : "0";
        timeEquationExpanded = `${term1} + ${term2}`;

    } else if (id === 'mechanical-mass-damper') {
        tau = parameters.timeConstant;
        vcss = parameters.inputForce / parameters.c;
        ts = 4 * tau;
        vcTau = vcss + (parameters.initialV - vcss) * Math.exp(-1);
        dampingType = "First Order (الدرجة الأولى)";
        const term1 = parameters.initialV !== 0 ? `${parameters.initialV.toFixed(2)}e^{-\\frac{t}{${tau.toFixed(3)}}}` : "0";
        const term2 = (vcss - parameters.initialV) !== 0 ? `${(vcss - parameters.initialV).toFixed(2)}(1 - e^{-\\frac{t}{${tau.toFixed(3)}}})` : "0";
        timeEquationExpanded = `${term1} + ${term2}`;

    } else if (id === 'hydraulic-single-tank') {
        tau = parameters.timeConstant;
        vcss = parameters.inputFlow * parameters.R;
        ts = 4 * tau;
        vcTau = vcss + (parameters.initialLevel - vcss) * Math.exp(-1);
        dampingType = "First Order (الدرجة الأولى)";
        const term1 = parameters.initialLevel !== 0 ? `${parameters.initialLevel.toFixed(2)}e^{-\\frac{t}{${tau.toFixed(3)}}}` : "0";
        const term2 = (vcss - parameters.initialLevel) !== 0 ? `${(vcss - parameters.initialLevel).toFixed(2)}(1 - e^{-\\frac{t}{${tau.toFixed(3)}}})` : "0";
        timeEquationExpanded = `${term1} + ${term2}`;

    } else if (id === 'math-first-order-equation') {
        const { A, B, C, inputVoltage: F, y0 } = parameters;
        tau = A / B;
        vcss = (C * F) / B;
        ts = 4 * tau;
        vcTau = vcss + (y0 - vcss) * Math.exp(-1);
        dampingType = "First Order (الدرجة الأولى)";
        const term1 = y0 !== 0 ? `${y0.toFixed(2)}e^{-\\frac{t}{${tau.toFixed(3)}}}` : "0";
        const term2 = (vcss - y0) !== 0 ? `${(vcss - y0).toFixed(2)}(1 - e^{-\\frac{t}{${tau.toFixed(3)}}})` : "0";
        timeEquationExpanded = `${term1} + ${term2}`;

    } else if (id === 'electrical-rlc-series') {
        console.log('electrical-rlc-series')
        const { R, L, C, initialVoltage: vc0, initialCurrent: iL0, inputVoltage: e } = parameters;
        console.log('R = ',R);
        console.log('L = ',L);
        console.log('C = ',C);
        vcss = e;
        alpha = R / (2 * L);
        omega_0 = 1 / Math.sqrt(L * C);
        zeta = alpha / omega_0;
        omega_d = zeta < 1 ? omega_0 * Math.sqrt(1 - zeta * zeta) : 0;
        
        if (zeta < 1) {
            dampingType = "Underdamped (أخماد ناقص)";
            p1 = `${(-alpha).toFixed(6)} + j${omega_d.toFixed(6)}`;
            p2 = `${(-alpha).toFixed(6)} - j${omega_d.toFixed(6)}`;
            ts = 4 / alpha;
            const C1 = vc0 - e;
            const C2 = (iL0 + C1 * alpha) / omega_d;
            const signC1 = C1 >= 0 ? "" : "-";
            const absC1 = Math.abs(C1).toFixed(2);
            const signC2 = C2 >= 0 ? "+" : "-";
            const absC2 = Math.abs(C2).toFixed(2);
            timeEquationExpanded = `${e.toFixed(2)} + e^{-${alpha.toFixed(1)}t} \\left[ ${signC1}${absC1}\\cos(${omega_d.toFixed(1)}t) ${signC2} ${absC2}\\sin(${omega_d.toFixed(1)}t) \\right]`;
            const Amp = Math.sqrt(C1 * C1 + C2 * C2);
            let phi = Math.atan2(C1, C2) * (180 / Math.PI); 
            const signPhi = phi >= 0 ? "+" : "-";
            timeEquationPhase = `${e.toFixed(2)} + ${Amp.toFixed(2)}e^{-${alpha.toFixed(1)}t} \\sin(${omega_d.toFixed(1)}t ${signPhi} ${Math.abs(phi).toFixed(1)}^\\circ)`;
            phi_deg = Math.acos(zeta) * (180 / Math.PI);
            console.log('Amp = ', Amp);
        } else if (Math.abs(zeta - 1) < 1e-30) {
            dampingType = "Critically Damped (أخماد حرج)";
            p1 = (-alpha).toFixed(2);
            p2 = p1;
            ts = 5.8 / omega_0;
            const C1 = vc0 - e;
            const C2 = iL0 + alpha * C1;
            timeEquationExpanded = `${e.toFixed(2)} + [${C1.toFixed(2)} + (${C2.toFixed(2)})t] e^{-${alpha.toFixed(1)}t}`;
        } else {
            dampingType = "Overdamped (أخماد زائد)";
            const s1 = -alpha + omega_0 * Math.sqrt(zeta * zeta - 1);
            const s2 = -alpha - omega_0 * Math.sqrt(zeta * zeta - 1);
            p1 = s1.toFixed(2);
            p2 = s2.toFixed(2);
            ts = 4 / Math.abs(s1);
            const A = (s2 * (vc0 - e) - iL0) / (s2 - s1);
            const B = (iL0 - s1 * (vc0 - e)) / (s2 - s1);
            const signA = A >= 0 ? "+" : "-";
            const signB = B >= 0 ? "+" : "-";
            timeEquationExpanded = `${e.toFixed(2)} ${signA} ${Math.abs(A).toFixed(2)}e^{${s1.toFixed(1)}t} ${signB} ${Math.abs(B).toFixed(2)}e^{${s2.toFixed(1)}t}`;
        }
        console.log('alpha = ', alpha);
        console.log('omega_0 = ', omega_0);
        console.log('zeta = ', zeta);
        console.log('الحالة = ', dampingType);
        console.log("____________________________________");
        console.log('omega_d = ', omega_d);
        console.log('phi_deg = ', phi_deg);
        console.log("____________________________________");
        console.log('ts = ', ts);
       // console.log('s1 = ', s1);
        
        console.log('p1 = ', p1);
        console.log('p2 = ', p2);
    } else if (id === 'mechanical-msd') {
        const { m, c, k, initialX: x0, initialV: v0, inputForce: f } = parameters;
        vcss = f / k;
        alpha = c / (2 * m);
        omega_0 = Math.sqrt(k / m);
        zeta = alpha / omega_0;
        omega_d = zeta < 1 ? omega_0 * Math.sqrt(1 - zeta * zeta) : 0;
        
        if (zeta < 1) {
            dampingType = "Underdamped (أخماد ناقص)";
            p1 = `${(-alpha).toFixed(2)} + j${omega_d.toFixed(2)}`;
            p2 = `${(-alpha).toFixed(2)} - j${omega_d.toFixed(2)}`;
            ts = 4 / alpha;
            const C1 = x0 - vcss;
            const C2 = (v0 + C1 * alpha) / omega_d;
            const signC1 = C1 >= 0 ? "" : "-";
            const absC1 = Math.abs(C1).toFixed(2);
            const signC2 = C2 >= 0 ? "+" : "-";
            const absC2 = Math.abs(C2).toFixed(2);
            timeEquationExpanded = `${vcss.toFixed(2)} + e^{-${alpha.toFixed(1)}t} \\left[ ${signC1}${absC1}\\cos(${omega_d.toFixed(1)}t) ${signC2} ${absC2}\\sin(${omega_d.toFixed(1)}t) \\right]`;
            const Amp = Math.sqrt(C1 * C1 + C2 * C2);
            let phi = Math.atan2(C1, C2) * (180 / Math.PI); 
            const signPhi = phi >= 0 ? "+" : "-";
            timeEquationPhase = `${vcss.toFixed(2)} + ${Amp.toFixed(2)}e^{-${alpha.toFixed(1)}t} \\sin(${omega_d.toFixed(1)}t ${signPhi} ${Math.abs(phi).toFixed(1)}^\\circ)`;
            phi_deg = Math.acos(zeta) * (180 / Math.PI);
        } else if (Math.abs(zeta - 1) < 1e-30) {
            dampingType = "Critically Damped (أخماد حرج)";
            p1 = (-alpha).toFixed(2);
            p2 = p1;
            ts = 5.8 / omega_0;
            const C1 = x0 - vcss;
            const C2 = v0 + alpha * C1;
            timeEquationExpanded = `${vcss.toFixed(2)} + [${C1.toFixed(2)} + (${C2.toFixed(2)})t] e^{-${alpha.toFixed(1)}t}`;
        } else {
            dampingType = "Overdamped (أخماد زائد)";
            const s1 = -alpha + omega_0 * Math.sqrt(zeta * zeta - 1);
            const s2 = -alpha - omega_0 * Math.sqrt(zeta * zeta - 1);
            p1 = s1.toFixed(2);
            p2 = s2.toFixed(2);
            ts = 4 / Math.abs(s1);
            const A = (s2 * (x0 - vcss) - v0) / (s2 - s1);
            const B = (v0 - s1 * (x0 - vcss)) / (s2 - s1);
            const signA = A >= 0 ? "+" : "-";
            const signB = B >= 0 ? "+" : "-";
            timeEquationExpanded = `${vcss.toFixed(2)} ${signA} ${Math.abs(A).toFixed(2)}e^{${s1.toFixed(1)}t} ${signB} ${Math.abs(B).toFixed(2)}e^{${s2.toFixed(1)}t}`;
        }
    } else if (id === 'hydraulic-double-tank') {
        const { A1, A2, R1, R2, initialH1: h1_0, initialH2: h2_0, inputFlow: qin } = parameters;
        vcss = qin * R2;
        alpha = parameters.zeta * parameters.omega_n;
        omega_0 = parameters.omega_n;
        zeta = parameters.zeta;
        omega_d = zeta < 1 ? omega_0 * Math.sqrt(1 - zeta * zeta) : 0;
        
        const h2_dot_0 = ((h1_0 - h2_0) / (A2 * R1)) - (h2_0 / (A2 * R2));
        
        if (zeta < 1) {
            dampingType = "Underdamped (أخماد ناقص)";
            p1 = `${(-alpha).toFixed(2)} + j${omega_d.toFixed(2)}`;
            p2 = `${(-alpha).toFixed(2)} - j${omega_d.toFixed(2)}`;
            ts = 4 / alpha;
            
            const C1 = h2_0 - vcss;
            const C2 = (h2_dot_0 + C1 * alpha) / omega_d;
            const signC1 = C1 >= 0 ? "" : "-";
            const absC1 = Math.abs(C1).toFixed(2);
            const signC2 = C2 >= 0 ? "+" : "-";
            const absC2 = Math.abs(C2).toFixed(2);
            timeEquationExpanded = `${vcss.toFixed(2)} + e^{-${alpha.toFixed(1)}t} \\left[ ${signC1}${absC1}\\cos(${omega_d.toFixed(1)}t) ${signC2} ${absC2}\\sin(${omega_d.toFixed(1)}t) \\right]`;
            
            const Amp = Math.sqrt(C1 * C1 + C2 * C2);
            let phi = Math.atan2(C1, C2) * (180 / Math.PI); 
            const signPhi = phi >= 0 ? "+" : "-";
            timeEquationPhase = `${vcss.toFixed(2)} + ${Amp.toFixed(2)}e^{-${alpha.toFixed(1)}t} \\sin(${omega_d.toFixed(1)}t ${signPhi} ${Math.abs(phi).toFixed(1)}^\\circ)`;
            phi_deg = Math.acos(zeta) * (180 / Math.PI);

        } else if (Math.abs(zeta - 1) < 1e-30) {
            dampingType = "Critically Damped (أخماد حرج)";
            p1 = (-alpha).toFixed(2);
            p2 = p1;
            ts = 5.8 / omega_0;
            const C1 = h2_0 - vcss;
            const C2 = h2_dot_0 + alpha * C1;
            timeEquationExpanded = `${vcss.toFixed(2)} + [${C1.toFixed(2)} + (${C2.toFixed(2)})t] e^{-${alpha.toFixed(1)}t}`;
        } else {
            dampingType = "Overdamped (أخماد زائد)";
            const s1 = -alpha + omega_0 * Math.sqrt(zeta * zeta - 1);
            const s2 = -alpha - omega_0 * Math.sqrt(zeta * zeta - 1);
            p1 = s1.toFixed(2);
            p2 = s2.toFixed(2);
            ts = 4 / Math.abs(s1);
            
            const C1 = (h2_dot_0 - s2 * (h2_0 - vcss)) / (s1 - s2);
            const C2 = h2_0 - vcss - C1;
            
            const signA = C1 >= 0 ? "+" : "-";
            const signB = C2 >= 0 ? "+" : "-";
            timeEquationExpanded = `${vcss.toFixed(2)} ${signA} ${Math.abs(C1).toFixed(2)}e^{${s1.toFixed(1)}t} ${signB} ${Math.abs(C2).toFixed(2)}e^{${s2.toFixed(1)}t}`;
        }
    } else if (id === 'math-equation-input') {
        const { A, B, C, D, inputVoltage: F, y0, dy0 } = parameters;
        vcss = (D * F) / C;
        alpha = B / (2 * A);
        omega_0 = Math.sqrt(C / A);
        zeta = alpha / omega_0;
        omega_d = zeta < 1 ? omega_0 * Math.sqrt(1 - zeta * zeta) : 0;
        
        if (zeta < 1) {
            dampingType = "Underdamped (أخماد ناقص)";
            p1 = `${(-alpha).toFixed(2)} + j${omega_d.toFixed(2)}`;
            p2 = `${(-alpha).toFixed(2)} - j${omega_d.toFixed(2)}`;
            ts = 4 / alpha;
            const C1 = y0 - vcss;
            const C2 = (dy0 + C1 * alpha) / omega_d;
            const signC1 = C1 >= 0 ? "" : "-";
            const absC1 = Math.abs(C1).toFixed(2);
            const signC2 = C2 >= 0 ? "+" : "-";
            const absC2 = Math.abs(C2).toFixed(2);
            timeEquationExpanded = `${vcss.toFixed(2)} + e^{-${alpha.toFixed(1)}t} \\left[ ${signC1}${absC1}\\cos(${omega_d.toFixed(1)}t) ${signC2} ${absC2}\\sin(${omega_d.toFixed(1)}t) \\right]`;
            
            const Amp = Math.sqrt(C1 * C1 + C2 * C2);
            let phi = Math.atan2(C1, C2) * (180 / Math.PI); 
            const signPhi = phi >= 0 ? "+" : "-";
            timeEquationPhase = `${vcss.toFixed(2)} + ${Amp.toFixed(2)}e^{-${alpha.toFixed(1)}t} \\sin(${omega_d.toFixed(1)}t ${signPhi} ${Math.abs(phi).toFixed(1)}^\\circ)`;
            phi_deg = Math.acos(zeta) * (180 / Math.PI);
        } else if (Math.abs(zeta - 1) < 1e-30) {
            dampingType = "Critically Damped (أخماد حرج)";
            p1 = (-alpha).toFixed(2);
            p2 = p1;
            ts = 5.8 / omega_0;
            const C1 = y0 - vcss;
            const C2 = dy0 + alpha * C1;
            timeEquationExpanded = `${vcss.toFixed(2)} + [${C1.toFixed(2)} + (${C2.toFixed(2)})t] e^{-${alpha.toFixed(1)}t}`;
        } else {
            dampingType = "Overdamped (أخماد زائد)";
            const s1 = -alpha + omega_0 * Math.sqrt(zeta * zeta - 1);
            const s2 = -alpha - omega_0 * Math.sqrt(zeta * zeta - 1);
            p1 = s1.toFixed(2);
            p2 = s2.toFixed(2);
            ts = 4 / Math.abs(s1);
            const C1 = (dy0 - s2 * (y0 - vcss)) / (s1 - s2);
            const C2 = y0 - vcss - C1;
            const signA = C1 >= 0 ? "+" : "-";
            const signB = C2 >= 0 ? "+" : "-";
            timeEquationExpanded = `${vcss.toFixed(2)} ${signA} ${Math.abs(C1).toFixed(2)}e^{${s1.toFixed(1)}t} ${signB} ${Math.abs(C2).toFixed(2)}e^{${s2.toFixed(1)}t}`;
        }
    }

    // --- التعديل الجديد: الفصل بين الحالات ---
    // if (response && response.response && response.time) {
        
    //     // إذا كان النظام تحت التخميد (Underdamped)، نبحث عن القمة
    //     if (zeta !== null && zeta < 1 - 1e-5) {
    //         let maxVal = -Infinity;
    //         let maxIdx = 0;
    //         for(let i=0; i<response.response.length; i++) {
    //             if(response.response[i] > maxVal) {
    //                 maxVal = response.response[i];
    //                 maxIdx = i;
    //             }
    //         }
    //         Vmax = maxVal;
    //         tp = response.time[maxIdx];
            
    //         if (Math.abs(vcss) > 1e-9 && Vmax > vcss) {
    //             overshoot = ((Vmax - vcss) / Math.abs(vcss)) * 100;
    //         }
    //     } 
    //     // إذا كان النظام حرج أو زائد التخميد، لا توجد قمة (tp = N/A) وأقصى خرج هو قيمة الاستقرار
    //     else if (zeta !== null && zeta >= 1 - 1e-5) {
    //         Vmax = vcss;
    //         tp = Infinity; // سيتم عرضها N/A
    //         overshoot = 0;
    //     }

    //     // حساب ts الفعلي (2% Criterion) لجميع الحالات
    //     let actualTsIdx = 0;
    //     const tolerance = 0.02 * Math.abs(vcss); 
        
    //     for (let i = response.response.length - 1; i >= 0; i--) {
    //         if (Math.abs(response.response[i] - vcss) > tolerance) {
    //             actualTsIdx = i + 1; 
    //             break;
    //         }
    //     }
        
    //     if (actualTsIdx >= response.samples) actualTsIdx = response.samples - 1;
        
    //     ts = response.time[actualTsIdx]; 
    //     vcTs = response.response[actualTsIdx];
    // }
        // --- التعديل الجديد: القيم النظرية بالمعادلات، وليس من العينات ---
    // لا نبحث عن القمة في العينات، لأن العينات قد تفوت القمة الحقيقية
    if (zeta !== null && zeta < 1) {
    const Mp_frac = Math.exp(-Math.PI * zeta / Math.sqrt(1 - zeta * zeta));
    // إذا انهار Mp_frac إلى 0 بسبب Underflow، فالقمة في اللانهاية فعلاً
    // لا نرسم tp = 2.3 مليون ثانية، بل نعامله كلا قمة، مثل الحرج والزائد
    if (Mp_frac === 0 || !isFinite(Mp_frac) || omega_d < 1e-9 * omega_0) {
        overshoot = 0;
        tp = Infinity; // سيظهر N/A، ولن يمدد المحور
        Vmax = vcss;
    } else {
        overshoot = Mp_frac * 100;
        tp = Math.PI / omega_d;
        Vmax = vcss + Math.abs(vcss) * Mp_frac;
    }
        // ts يبقى كما حسبناه في الأعلى: 4 / alpha، لا نستبدله بالعينات
        console.log('Mp_frac_part1 = ',-Math.PI * zeta);
        console.log('Mp_frac_part2 = ',Math.sqrt(1 - zeta * zeta));
        console.log('Mp_frac = ',Mp_frac);
        console.log('tp = ',tp);
        console.log('Vmax = ',Vmax);
        console.log('overshoot = ',overshoot);
        console.log("#############################################");
    } else if (zeta !== null && zeta >= 1) {
        console.log('222222222222222222222 ');
        // Critically / Overdamped: لا يوجد تجاوز
        Vmax = vcss;
        tp = Infinity;
        overshoot = 0;
        // ts يبقى كما حسبناه في الأعلى
    }

    // vcTs فقط نحسبها من العينات، لأنها قيمة عند زمن معين، وليست قمة
    // ونأخذ أقرب عينة للـ ts النظري، لأن العينات الآن كثيرة ودقيقة
    if (response && response.response && response.time) {
        let bestIdx = 0;
        let bestDiff = Infinity;
        for (let i = 0; i < response.time.length; i++) {
            const diff = Math.abs(response.time[i] - ts);
            if (diff < bestDiff) {
                bestDiff = diff;
                bestIdx = i;
            }
        }
        vcTs = response.response[bestIdx];
    }

    return {
        order, vcss, tau, vcTau, ts, vcTs, 
        Vmax: Number(Vmax.toFixed(6)),
        alpha, omega_0, zeta, omega_d, phi_deg, dampingType, 
        p1, p2, 
        overshoot: Number(overshoot.toFixed(6)), 
        peak_time: tp,
        timeEquationExpanded, timeEquationPhase
    };
}