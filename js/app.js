import { createRCSystem, rcSchema } from "./physics/electrical/rc.js";
import { createRLSystem, rlSchema } from "./physics/electrical/rl.js";
import { createRLCSystem, rlcSchema } from "./physics/electrical/rlc-series.js";
import { createMSDSystem, msdSchema } from "./physics/mechanical/mass-spring-damper.js";
import { createMassDamperSystem, massDamperSchema } from "./physics/mechanical/mass-damper.js";
import { createTankSystem, tankSchema } from "./physics/hydraulic/single-tank.js";
import { createDoubleTankSystem, doubleTankSchema } from "./physics/hydraulic/double-tank.js";
import { createEquationSystem, equationSchema } from "./physics/math/equation-input.js";
import { createFirstOrderEquationSystem, eq1Schema } from "./physics/math/first-order-equation.js";

import { simulateFirstOrderStep, simulateSecondOrderStep } from "./analysis/time-response.js";
import { getTransferFunction } from "./analysis/transfer-function.js";
import { calculatePerformance } from "./analysis/performance.js";
import { getPolesZeros } from "./analysis/poles-zeros.js";
import { deriveRCSystem, deriveRLSystem, deriveRLCSystem, deriveMSDSystem, deriveMassDamper, deriveTankSystem, deriveDoubleTank } from "./derivation/electrical-derivation.js";

import { drawLineChart, drawPoleZeroChart } from "./visualization/chart-engine.js";
import { formatPolynomial } from "./core/format-polynomial.js";
import { buildForm, getFormValues } from "./ui/form-builder.js";
import { safeRunAsync, displayError } from "./core/safe-runner.js";

const systemSelector = document.getElementById("system-selector");
const analyzeBtn = document.getElementById("analyze-btn");
const statusEl = document.getElementById("system-status");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const chartCard = document.getElementById("chart-card");

const schemas = { 
    rc: rcSchema, rl: rlSchema, rlc: rlcSchema, 
    msd: msdSchema, md: massDamperSchema, 
    tank: tankSchema, dtank: doubleTankSchema,
    eq2: equationSchema, // تم تغيير الاسم من eq إلى eq2
    eq1: eq1Schema 
};

const systemImages = {
    rc: { title: "RC Series Circuit", img: "assets/images/rc.png" },
    rl: { title: "RL Series Circuit", img: "assets/images/rl.png" },
    rlc: { title: "RLC Series Circuit", img: "assets/images/rlc.png" },
    msd: { title: "Mass-Spring-Damper System", img: "assets/images/msd.png" },
    md: { title: "Mass-Damper System", img: "assets/images/md.png" },
    tank: { title: "Single Tank System", img: "assets/images/tank.png" },
    dtank: { title: "Two Coupled Tanks", img: "assets/images/dtank.png" },
    eq2: { title: "Second Order Equation", img: "assets/images/eq.png" },
    eq1: { title: "First Order Equation", img: "assets/images/eq1.png" } // يفضل وضع صورة جديدة هنا
};

function initializeUI() {
    if (!systemSelector) throw new Error("عنصر القائمة المنسدلة غير موجود.");
    
    updateFormBasedOnSelection();
    systemSelector.addEventListener("change", updateFormBasedOnSelection);
    analyzeBtn.addEventListener("click", runSimulation);

    if(fullscreenBtn) {
        fullscreenBtn.addEventListener("click", () => {
            if (!document.fullscreenElement) chartCard.requestFullscreen().catch(() => chartCard.webkitRequestFullscreen());
            else document.exitFullscreen();
        });
    }

    function handleFullscreenResize() {
        setTimeout(() => { if (window.Plotly) Plotly.Plots.resize(document.getElementById('response-chart')); }, 300); 
    }
    document.addEventListener('fullscreenchange', handleFullscreenResize);
    document.addEventListener('webkitfullscreenchange', handleFullscreenResize);

    statusEl.textContent = "جاهز للتحليل...";
}

function updateFormBasedOnSelection() {
    const type = systemSelector.value;
    const schema = schemas[type];
    const visualInfo = systemImages[type];
    
    if (!schema) {
        statusEl.textContent = `خطأ: لا يوجد تعريف (Schema) للنظام: ${type}`;
        return;
    }

    const visualHeader = document.getElementById("system-visual-header");
    const displayTitle = document.getElementById("system-display-title");
    const displayImage = document.getElementById("system-display-image");

    if (visualInfo && displayTitle && displayImage) {
        displayTitle.textContent = visualInfo.title;
        displayImage.src = visualInfo.img;
        displayImage.style.display = "block";
        visualHeader.style.display = "block";
        displayImage.onerror = () => { displayImage.style.display = "none"; };
    } else if (visualHeader) {
        visualHeader.style.display = "none";
    }

    buildForm("dynamic-form-container", schema);
    document.getElementById("test-results").innerHTML = "";
    if (window.Plotly) Plotly.purge("response-chart");
    if (window.Plotly) Plotly.purge("pole-zero-chart");
    const pzPanel = document.getElementById("pz-panel");
    if(pzPanel) pzPanel.style.display = "none";
}

async function runSimulation() {
    statusEl.textContent = "جاري التحليل...";
    statusEl.style.color = "var(--text)";
    const type = systemSelector.value;
    
    await safeRunAsync(async () => {
        const v = getFormValues(schemas[type]);
        let system, response, derivation, chartMarkers = [];

        if (type === "rc") {
            system = createRCSystem({ R: v.R, C: v.C, inputVoltage: v.e, initialVoltage: v.vc0 });
            response = simulateFirstOrderStep(system, { amplitude: v.e, duration: 5 * v.R * v.C, samples: 300 });
            derivation = deriveRCSystem({ R: v.R, C: v.C, e: v.e });
        } else if (type === "rl") {
            system = createRLSystem({ R: v.R, L: v.L, inputVoltage: v.e, initialCurrent: v.i0 });
            response = simulateFirstOrderStep(system, { amplitude: v.e, duration: 5 * (v.L/v.R), samples: 300 });
            derivation = deriveRLSystem({ R: v.R, L: v.L });
        } else if (type === "rlc") {
            system = createRLCSystem({ R: v.R, L: v.L, C: v.C, inputVoltage: v.e, initialVoltage: v.vc0, initialCurrent: v.iL0 });
            response = simulateSecondOrderStep(system, { amplitude: v.e, samples: 500 });
            derivation = deriveRLCSystem({ R: v.R, L: v.L, C: v.C, e: v.e });
        } else if (type === "msd") {
            system = createMSDSystem({ m: v.m, c: v.c, k: v.k, inputForce: v.f, initialX: v.x0, initialV: v.v0 });
            response = simulateSecondOrderStep(system, { amplitude: v.f, samples: 500 });
            derivation = deriveMSDSystem({ m: v.m, c: v.c, k: v.k });
        } else if (type === "md") {
            system = createMassDamperSystem({ m: v.m, c: v.c, inputForce: v.f, initialV: v.v0 });
            response = simulateFirstOrderStep(system, { amplitude: v.f, duration: 5 * (v.m/v.c), samples: 300 });
            derivation = deriveMassDamper({ m: v.m, c: v.c });
        } else if (type === "tank") {
            system = createTankSystem({ A: v.A, R: v.R, inputFlow: v.qin, initialLevel: v.h0 });
            response = simulateFirstOrderStep(system, { amplitude: v.qin, duration: 5 * (v.A * v.R), samples: 300 });
            derivation = deriveTankSystem({ A: v.A, R: v.R });
        } else if (type === "dtank") {
            system = createDoubleTankSystem({ A1: v.A1, A2: v.A2, R1: v.R1, R2: v.R2, inputFlow: v.qin, initialH1: v.h1_0, initialH2: v.h2_0 });
            response = simulateSecondOrderStep(system, { amplitude: v.qin, samples: 500 });
            derivation = deriveDoubleTank({ A1: v.A1, A2: v.A2, R1: v.R1, R2: v.R2 });
        } else if (type === "eq2") {
            system = createEquationSystem({ A: v.A, B: v.B, C: v.C, D: v.D, y0: v.y0, dy0: v.dy0, inputVal: v.inputVal });
            response = simulateSecondOrderStep(system, { amplitude: v.inputVal, steadyStateValue: v.inputVal * (v.D / v.C), samples: 500 });
            derivation = [
                { title: "System Definition", explanation: "Given differential equation.", equation: String.raw`${v.A}\ddot{y} + ${v.B}\dot{y} + ${v.C}y = ${v.D}x` },
                { title: "Transfer Function", explanation: "Apply Laplace transform.", equation: String.raw`G(s)=\frac{Y(s)}{X(s)}=\frac{${v.D}}{${v.A}s^2+${v.B}s+${v.C}}` }
            ];
        } else if (type === "eq1") {
            system = createFirstOrderEquationSystem({ A: v.A, B: v.B, C: v.C, y0: v.y0, inputVal: v.inputVal });
            response = simulateFirstOrderStep(system, { amplitude: v.inputVal, duration: 5 * (v.A / v.B), samples: 300 });
            derivation = [
                { title: "System Definition", explanation: "Given 1st order differential equation.", equation: String.raw`${v.A}\dot{y} + ${v.B}y = ${v.C}x` },
                { title: "Transfer Function", explanation: "Apply Laplace transform.", equation: String.raw`G(s)=\frac{Y(s)}{X(s)}=\frac{${v.C}}{${v.A}s+${v.B}}` }
            ];
        }

        const perf = calculatePerformance(system, response);
        
        if (perf.peak_time !== Infinity && perf.peak_time > 0) {
            chartMarkers.push({ x: perf.peak_time, y: perf.Vmax, label: "tp (Peak)" });
        } else if (perf.order === 1) {
            chartMarkers.push({ x: perf.ts, y: perf.vcTs, label: "ts" });
        }

        const tf = getTransferFunction(system);
        displayResults(system, tf, derivation, perf, type);
        
        await drawLineChart({
    elementId: "response-chart",
    title: `Step Response - ${system.name}`,
    x: response.time, y: response.response,
    xLabel: "Time (s)", yLabel: "Output Amplitude",
    markers: chartMarkers,
    ts: perf.ts,
    settlingValue: perf.vcss * 0.98,
    finalValue: perf.vcss,
    peak: null,
    mp: perf.overshoot,
    peakTime: perf.peak_time !== Infinity ? perf.peak_time : null,
    vmaxValue: perf.Vmax
});

        const pzData = getPolesZeros(system);
        const pzPanel = document.getElementById("pz-panel");
        
        if (pzData.poles.length > 0 && pzPanel) {
            pzPanel.style.display = "block";
            drawPoleZeroChart("pole-zero-chart", pzData.poles, pzData.zeros);
        } else if(pzPanel) {
            pzPanel.style.display = "none";
        }

        statusEl.textContent = "تم التحليل بنجاح ✅";
    }, {
        onError: (error) => {
            statusEl.textContent = "خطأ: " + error.message;
            statusEl.style.color = "red";
            displayError(error, "test-results");
        }
    });
}

function displayResults(system, tf, derivation, perf, type) {
    const output = document.getElementById("test-results");
    const numStr = formatPolynomial(system.transferFunction.numerator);
    const denStr = formatPolynomial(system.transferFunction.denominator);

    let detailsHTML = `<table class="details-table">`;
    
    if (type === "eq2") {
        detailsHTML += `<tr><td>معاملات المعادلة</td><td>A=${system.parameters.A}, B=${system.parameters.B}, C=${system.parameters.C}, D=${system.parameters.D}</td></tr>`;
    } else if (type === "eq1") {
        detailsHTML += `<tr><td>معاملات المعادلة</td><td>A=${system.parameters.A}, B=${system.parameters.B}, C=${system.parameters.C}</td></tr>`;
    } else if (type === "msd" || type === "md") {
        detailsHTML += `<tr><td>الكتلة (m)</td><td>${system.parameters.m} kg</td></tr>`;
        detailsHTML += `<tr><td>التخميد (c)</td><td>${system.parameters.c} Ns/m</td></tr>`;
        if(type === "msd") detailsHTML += `<tr><td>ثابت النابض (k)</td><td>${system.parameters.k} N/m</td></tr>`;
    } else if (type === "tank" || type === "dtank") {
        if(type === "tank") {
            detailsHTML += `<tr><td>مساحة الخزان (A)</td><td>${system.parameters.A} m²</td></tr>`;
            detailsHTML += `<tr><td>مقاومة الصمام (R)</td><td>${system.parameters.R} s/m²</td></tr>`;
        } else {
            detailsHTML += `<tr><td>مساحة الخزان 1 (A1)</td><td>${system.parameters.A1} m²</td></tr>`;
            detailsHTML += `<tr><td>مساحة الخزان 2 (A2)</td><td>${system.parameters.A2} m²</td></tr>`;
            detailsHTML += `<tr><td>صمام 1 (R1)</td><td>${system.parameters.R1} s/m²</td></tr>`;
            detailsHTML += `<tr><td>صمام 2 (R2)</td><td>${system.parameters.R2} s/m²</td></tr>`;
        }
    }
    
    detailsHTML += `<tr><td>قيمة الاستقرار (Vcss)</td><td>${perf.vcss.toFixed(3)} V</td></tr>`;

    if (perf.order === 1) {
        detailsHTML += `<tr><td>الثابت الزمني (τ)</td><td>${perf.tau.toFixed(4)} Sec</td></tr>`;
        detailsHTML += `<tr><td>قيمة الخرج عند τ</td><td>${perf.vcTau.toFixed(3)}</td></tr>`;
        detailsHTML += `<tr><td>زمن الاستقرار (ts)</td><td>${perf.ts.toFixed(4)} Sec</td></tr>`;
        detailsHTML += `<tr><td>القيمة عند ts</td><td>${perf.vcTs.toFixed(3)}</td></tr>`;
    } else {
        detailsHTML += `<tr><td>معامل الأخماد (α)</td><td>${perf.alpha !== null ? perf.alpha.toFixed(2) : "N/A"} 1/s</td></tr>`;
        detailsHTML += `<tr><td>التردد الطبيعي (ω0)</td><td>${perf.omega_0 !== null ? perf.omega_0.toFixed(2) : "N/A"} rad/s</td></tr>`;
        if (perf.zeta < 1) {
            detailsHTML += `<tr><td>التردد المخمد (ωd)</td><td>${perf.omega_d !== null ? perf.omega_d.toFixed(2) : "N/A"} rad/s</td></tr>`;
            if (perf.phi_deg) detailsHTML += `<tr><td>زاوية الطور (φ)</td><td>${perf.phi_deg.toFixed(2)}°</td></tr>`;
        }
        detailsHTML += `<tr><td>نسبة الأخماد (ζ)</td><td>${perf.zeta !== null ? perf.zeta.toFixed(30) : "N/A"}</td></tr>`;
        detailsHTML += `<tr><td>نوع الأخماد</td><td style="color: #c0392b;">${perf.dampingType}</td></tr>`;
        detailsHTML += `<tr><td>القطب الأول (P1)</td><td>${perf.p1} rad/s</td></tr>`;
detailsHTML += `<tr><td>القطب الثاني (P2)</td><td>${perf.p2} rad/s</td></tr>`;
        detailsHTML += `<tr><td>زمن الاستقرار (ts)</td><td>${perf.ts.toFixed(4)} Sec</td></tr>`;
        detailsHTML += `<tr><td>القيمة عند ts</td><td>${perf.vcTs.toFixed(3)} V</td></tr>`;
        detailsHTML += `<tr><td>زمن الذروة (tp)</td><td>${perf.peak_time !== Infinity && perf.peak_time !== 0 ? perf.peak_time.toFixed(4) + " Sec" : "N/A"}</td></tr>`;
        detailsHTML += `<tr><td>أقصى خرج (Vmax)</td><td>${perf.Vmax.toFixed(4)} V</td></tr>`;
        detailsHTML += `<tr><td>نسبة التجاوز (Mp)</td><td>${perf.overshoot.toFixed(10)} %</td></tr>`;
    }
    detailsHTML += `</table>`;

    let eqResponse = `<div class="equation-box">\\[ y(t) = ${perf.timeEquationExpanded} \\]</div>`;
    if (perf.timeEquationPhase) {
        eqResponse += `<div class="equation-box" style="background:#eef7ff; border-color:#bce0ff; margin-top:10px;">\\[ y(t) = ${perf.timeEquationPhase} \\]</div>`;
        eqResponse += `<p style="font-size:0.8em; text-align:center; color:#555; margin-top:5px;">* الصيغة الموسعة (أعلى)، وصيغة الجيب مع زاوية الطور (أسفل)</p>`;
    }

    let equationsHTML = `
        <h4 style="color: #8e44ad; margin-top: 20px;">الاستجابة الزمنية للنظام y(t)</h4>
        ${eqResponse}
        <h4 style="color: #8e44ad;">دالة نقل النظام G(s)</h4>
        <div class="equation-box">\\[ G(s) = \\frac{${numStr}}{${denStr}} \\]</div>
    `;

    let derivationHTML = `<h4 style="color: #2980b9; margin-top: 20px;">خطوات الاشتقاق (Derivation)</h4>`;
    derivation.forEach((step, index) => {
        derivationHTML += `
            <div style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                <strong style="color: var(--text);">${index + 1}. ${step.title}</strong>
                <p style="margin: 5px 0; font-size: 0.9em; color: var(--muted);">${step.explanation}</p>
                <div class="equation-box" style="padding: 10px; margin-bottom: 0;">\\[${step.equation}\\]</div>
            </div>
        `;
    });

    output.innerHTML = detailsHTML + equationsHTML + derivationHTML;
    if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([output]);
}

try { 
    initializeUI(); 
} catch (error) {
    statusEl.textContent = "خطأ في التهيئة: " + error.message;
    statusEl.style.color = "red";
    console.error(error);
}