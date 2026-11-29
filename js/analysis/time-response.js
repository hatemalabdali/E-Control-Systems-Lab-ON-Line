export function simulateFirstOrderStep(
    model,
    {
        amplitude = 1,
        duration = null,
        samples = 300
    } = {}
) {
    if (model.order !== 1 || !model.stateSpace) {
        throw new Error("This solver requires a first-order state-space model.");
    }
    if (!Number.isInteger(samples) || samples < 2) {
        throw new Error("Samples must be an integer >= 2.");
    }
    const { A, B, C, D } = model.stateSpace;
    const a = A[0][0];
    const b = B[0];
    const c = C[0];
    const d = D[0];
    const x0 = model.initialConditions[0] ?? 0;

    if (a === 0) throw new Error("Zero state coefficient is not supported by this solver.");
    if (duration === null) duration = 5 / Math.abs(a);
    if (!Number.isFinite(duration) || duration <= 0) throw new Error("Duration must be positive.");
    if (!Number.isFinite(amplitude)) throw new Error("Invalid step amplitude.");

    const steadyState = -b * amplitude / a;
    const time = [];
    const response = [];

    for (let i = 0; i < samples; i++) {
        const t = duration * i / (samples - 1);
        const state = steadyState + (x0 - steadyState) * Math.exp(a * t);
        const output = c * state + d * amplitude;
        time.push(t);
        response.push(output);
    }

    return {
        time,
        response,
        steadyState: c * steadyState + d * amplitude,
        initialOutput: c * x0 + d * amplitude,
        duration,
        samples
    };
}

export function simulateSecondOrderStep(
    model,
    {
        amplitude = 1,
        duration = null,
        samples = 400,
        steadyStateValue = null
    } = {}
) {
    if (model.order !== 2 || !model.parameters.omega_n) {
        throw new Error("This solver requires a second-order model with omega_n.");
    }
    if (!Number.isInteger(samples) || samples < 2) {
        throw new Error("Samples must be an integer >= 2.");
    }

    const { omega_n, zeta, dy0 = 0 } = model.parameters;
    const y0 = model.initialConditions[0] ?? 0;

    // if (duration === null) {
    //     // حساب زمن الرسم: نضمن تغطية زمن الاستقرار الأبطأ
    //     // في حالة Overdamped، القطب المهيمن (الأبطأ) هو s1 = -alpha + wn*sqrt(zeta^2-1)
    //     const alpha = zeta * omega_n;
    //     const sqrtZ = Math.sqrt(Math.max(0, zeta * zeta - 1));
    //     const s1 = zeta >= 1 ? Math.abs(-alpha + omega_n * sqrtZ) : alpha;
    //     const tp = zeta < 1 ? Math.PI / (omega_n * Math.sqrt(1 - zeta * zeta)) : 0;
        
    //     // زمن استقرار تقديري بناءً على القطب المهيمن + 30% هامش
    //     const estimatedTs = 5 / s1; 
    //     duration = Math.max(tp * 1.5, estimatedTs * 1.3, 10 / alpha);
    // }

        if (duration === null) {
        // زمن الاستقرار النظري
        const alpha = zeta * omega_n;
        const sqrtZ = Math.sqrt(Math.max(0, zeta * zeta - 1));
        const s1 = zeta >= 1 ? Math.abs(-alpha + omega_n * sqrtZ) : alpha;
        const estimatedTs = zeta >= 1 ? 4 / s1 : 4 / alpha;
        // المدة = زمن الاستقرار + 20% هامش فقط، وليس 1 Sec ثابتة
        duration = estimatedTs * 1.2;
        if (duration < 0.01) duration = 0.01;
    }

    // --- التعديل الجديد: عدد العينات يتكيف مع التردد ---
    // نحتاج 20 نقطة على الأقل في كل دورة تذبذب واحدة
    if (zeta < 1) {
        const omega_d = omega_n * Math.sqrt(1 - zeta * zeta);
        const Td = (2 * Math.PI) / omega_d; // زمن الدورة الواحدة
        const neededSamples = Math.ceil((duration / Td) * 20);
        // نأخذ الأكبر: القيمة المرسلة من app.jsx أو القيمة المطلوبة
        // ونضع سقف 20000 حتى لا يتجمد الهاتف
        samples = Math.min(20000, Math.max(samples, neededSamples));
    }

    if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error("Duration must be positive.");
    }

    const time = [];
    const response = [];
    const steadyState = steadyStateValue !== null ? steadyStateValue : amplitude;
    const alpha = zeta * omega_n;
    const omega_d = zeta < 1 ? omega_n * Math.sqrt(1 - zeta * zeta) : 0;

    for (let i = 0; i < samples; i++) {
        const t = duration * i / (samples - 1);
        let y = 0;

        if (zeta < 1) {
            const C1 = y0 - steadyState;
            const C2 = (dy0 + C1 * alpha) / omega_d;
            y = steadyState + Math.exp(-alpha * t) * (C1 * Math.cos(omega_d * t) + C2 * Math.sin(omega_d * t));
        } else if (Math.abs(zeta - 1) < 1e-5) {
            const C1 = y0 - steadyState;
            const C2 = dy0 + alpha * C1;
            y = steadyState + Math.exp(-alpha * t) * (C1 + C2 * t);
        } else {
            const s1 = -alpha + omega_n * Math.sqrt(zeta * zeta - 1);
            const s2 = -alpha - omega_n * Math.sqrt(zeta * zeta - 1);
            const C1 = (dy0 - s2 * (y0 - steadyState)) / (s1 - s2);
            const C2 = y0 - steadyState - C1;
            y = steadyState + C1 * Math.exp(s1 * t) + C2 * Math.exp(s2 * t);
        }
        time.push(t);
        response.push(y);
    }

    return {
        time,
        response,
        steadyState,
        initialOutput: y0,
        duration,
        samples
    };
}