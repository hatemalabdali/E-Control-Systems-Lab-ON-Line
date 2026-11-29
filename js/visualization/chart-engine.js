export function drawLineChart({
    elementId, title, x, y, xLabel = "Time (s)", yLabel = "Response",
    traceName = "System Response", markers = [],
    ts = null,
    settlingValue = null,
    finalValue = null,
    peak = null,
    mp = null,
    peakTime = null,
    vmaxValue = null
}) {
    const element = document.getElementById(elementId);
    if (!element) throw new Error(`Chart element not found: ${elementId}`);

    const traces = [{
        x, y, type: "scatter", mode: "lines", name: traceName,
        line: { width: 3, color: "#1769aa" }
    }];

    if (markers.length > 0) {
        traces.push({
            x: markers.map(m => m.x),
            y: markers.map(m => m.y),
            type: "scatter", mode: "markers+text", name: "Calculated Points",
            marker: { size: 10, color: "#e74c3c", symbol: "circle" },
            text: markers.map(m => m.label),
            textposition: "top right"
        });
    }

    if (peak && peak.x != null && peak.y != null) {
        traces.push({
            x: [peak.x],
            y: [peak.y],
            type: "scatter", mode: "markers+text", name: "Peak",
            marker: { size: 11, color: "#e74c3c", symbol: "diamond" },
            text: [`Vmax = ${peak.y.toFixed(12)} V`],
            textposition: "top right",
            textfont: { size: 12, color: "#c0392b" },
            hovertemplate: `tp = ${peak.x.toFixed(4)} s<br>Vmax = ${peak.y.toFixed(12)} V<extra></extra>`
        });
    }

    const shapes = [];

    if (ts != null) {
        shapes.push({
            type: "line",
            x0: ts, x1: ts,
            y0: 0, y1: 1,
            yref: "paper",
            line: { color: "#27ae60", width: 2, dash: "dash" }
        });
    }

    if (settlingValue != null) {
        shapes.push({
            type: "line",
            x0: 0, x1: 1,
            xref: "paper",
            y0: settlingValue, y1: settlingValue,
            line: { color: "#f39c12", width: 2, dash: "dot" }
        });
    }

    if (finalValue != null && settlingValue != null) {
        const upperBand = finalValue * 1.02;
        shapes.push({
            type: "rect",
            x0: 0, x1: 1, xref: "paper",
            y0: settlingValue, y1: upperBand,
            fillcolor: "rgba(39, 174, 96, 0.08)",
            line: { width: 0 }
        });
        shapes.push({
            type: "line",
            x0: 0, x1: 1, xref: "paper",
            y0: finalValue, y1: finalValue,
            line: { color: "#95a5a6", width: 1.5, dash: "solid" }
        });
    }

    // لا ترسم خط tp إذا كان أكبر من مدة المحاكاة، أو لا نهائياً
    const xMax = x.length > 0 ? x[x.length - 1] : Infinity;
    if (peakTime != null && isFinite(peakTime) && peakTime <= xMax) {
        shapes.push({
            type: "line",
            x0: peakTime, x1: peakTime,
            y0: 0, y1: 1, yref: "paper",
            line: { color: "#e74c3c", width: 1.5, dash: "dot" }
        });
    }

    if (mp != null && peakTime != null && vmaxValue != null && finalValue != null) {
        shapes.push({
            type: "line",
            x0: peakTime, x1: peakTime,
            y0: finalValue, y1: vmaxValue,
            line: { color: "#e74c3c", width: 2 }
        });
    }

    const layout = {
        title: { text: title, font: { size: 15 } },
        xaxis: { title: { text: xLabel, font: { size: 13 } }, fixedrange: false },
        yaxis: { title: { text: yLabel, font: { size: 13 } }, fixedrange: false },
        shapes: shapes,
        margin: { l: 50, r: 60, t: 50, b: 80 },
        paper_bgcolor: "#ffffff",
        plot_bgcolor: "#ffffff",
        font: { family: "Arial" },
        autosize: true,
        dragmode: "zoom",
        legend: {
            orientation: "h",
            x: 0.5,
            xanchor: "center",
            y: -0.35,
            font: { size: 12 }
        },
        showlegend: true
    };

    const annotations = [];

    if (ts != null) {
        annotations.push({
            x: ts, y: 1, yref: "paper",
            text: `ts = ${ts.toFixed(4)} s`,
            showarrow: false, yanchor: "bottom",
            xanchor: "center",
            font: { size: 11, color: "#27ae60" }
        });
    }

    if (settlingValue != null && finalValue != null) {
        annotations.push({
            x: 0.98, xref: "paper",
            y: finalValue * 1.02,
            text: `Band: ${settlingValue.toFixed(12)} - ${(finalValue * 1.02).toFixed(12)} V`,
            showarrow: false, xanchor: "right",
            font: { size: 11, color: "#27ae60" }
        });
    }

    if (mp != null && peakTime != null && vmaxValue != null && finalValue != null) {
        annotations.push({
            x: peakTime + 0.08,
            y: (finalValue + vmaxValue) / 2,
            text: `Mp = ${mp.toFixed(12)}%`,
            showarrow: false, xanchor: "left",
            bgcolor: "rgba(255,255,255,0.85)",
            bordercolor: "#e74c3c", borderwidth: 1,
            font: { size: 12, color: "#c0392b" }
        });
    }

    if (peakTime != null && isFinite(peakTime) && peakTime <= xMax) {
        annotations.push({
            x: peakTime, y: 0.08, yref: "paper",
            text: `tp = ${peakTime.toFixed(4)} s`,
            showarrow: false, yanchor: "bottom",
            xanchor: "left",
            font: { size: 11, color: "#e74c3c" }
        });
    }

    layout.annotations = annotations;

    const config = {
        responsive: true,
        displaylogo: false,
        scrollZoom: true,
        modeBarButtonsToRemove: ['select2d', 'lasso2d'],
        displayModeBar: true
    };

    Plotly.react(element, traces, layout, config);

    window.removeEventListener('resize', resizeChart);
    window.addEventListener('resize', resizeChart);

    function resizeChart() {
        Plotly.Plots.resize(element);
    }
}

export function drawPoleZeroChart(elementId, poles, zeros) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const poleLabels = poles.map((p, i) => {
        const re = p.re.toFixed(12);
        if (Math.abs(p.im) < 0.000001) {
            return `P${i + 1}: ${re}`;
        }
        const im = Math.abs(p.im).toFixed(12);
        const sign = p.im >= 0 ? "+" : "-";
        return `P${i + 1}: ${re} ${sign} j${im}`;
    });

    const zeroLabels = zeros.map((z, i) => {
        const re = z.re.toFixed(12);
        if (Math.abs(z.im) < 0.001) {
            return `Z${i + 1}: ${re}`;
        }
        const im = Math.abs(z.im).toFixed(12);
        const sign = z.im >= 0 ? "+" : "-";
        return `Z${i + 1}: ${re} ${sign} j${im}`;
    });

    const poleTextPositions = poles.map((p) => {
        if (Math.abs(p.im) < 0.001) {
            return p.re < -100 ? "top center" : "bottom center";
        }
        return p.im >= 0 ? "top center" : "bottom center";
    });

    // --- التعديل الوحيد هنا: فصل كل قطب في trace مستقل بشكل مختلف ---
    // P1 = X ، P2 = O دائرة مفتوحة ، P3 فأكثر = معين / مربع مفتوح
    // عندما يتطابق P1 و P2 في الحرج الحقيقي، يظهر X داخل O أي ⊗
    const poleConfigs = [
        { symbol: "x", size: 10, color: "#086931", textColor: "#086931" }, // P1: X صغير
        { symbol: "circle-open", size: 26, color: "#8e44ad", textColor: "#8e44ad" }, // P2: حلقة كبيرة
        { symbol: "diamond", size: 14, color: "#e67e22", textColor: "#d35400" },      // P3 إن وجد
        { symbol: "square-open", size: 18, color: "#c0392b", textColor: "#c0392b" }   // P4 إن وجد
    ];

    const poleTraces = poles.map((p, idx) => {
        const cfg = poleConfigs[idx % poleConfigs.length];
        return {
            x: [p.re],
            y: [p.im],
            mode: 'markers+text',
            type: 'scatter',
            name: `P${idx + 1}`,
            marker: {
                symbol: cfg.symbol,
                size: cfg.size,
                color: cfg.color,
                line: { width: cfg.symbol === "circle" ? 0 : 3, color: cfg.color }
            },
            text: [poleLabels[idx]],
            textposition: poleTextPositions[idx],
            textfont: { size: 12, color: cfg.textColor },
            hovertemplate: `P${idx + 1}: (%{x:.6f}, %{y:.6f})<extra></extra>`
        };
    });



    const zeroTrace = {
        x: zeros.map(z => z.re),
        y: zeros.map(z => z.im),
        mode: 'markers+text',
        type: 'scatter',
        name: 'Zeros',
        marker: { symbol: 'circle-open', size: 14, color: '#2980b9', line: { width: 3 } },
        text: zeroLabels,
        textposition: 'top center',
        textfont: { size: 12, color: '#2980b9' },
        hovertemplate: 'Zero: (%{x:.2f}, %{y:.2f})<extra></extra>'
    };

    const allRe = [...poles.map(p => p.re), ...zeros.map(z => z.re), 0];
    const allIm = [...poles.map(p => p.im), ...zeros.map(z => z.im), 0];

    let minRe = Math.min(...allRe);
    let maxRe = Math.max(...allRe);
    let minIm = Math.min(...allIm);
    let maxIm = Math.max(...allIm);

    if (minIm === 0 && maxIm === 0) {
        const spanRe = Math.abs(maxRe - minRe) || 10;
        minIm = -spanRe * 0.25;
        maxIm = spanRe * 0.25;
    }

    // --- هنا كان الخطأ: spanIm معرّف قبل استخدامه، ولا يوجد scaleanchor ---
    const spanRe = Math.abs(maxRe - minRe) || 10;
    const spanIm = Math.abs(maxIm - minIm) || 10;
    const padRe = Math.max(10, spanRe * 0.5, spanIm * 0.08);
    const padIm = Math.abs(maxIm - minIm) * 0.3 || 10;

    const layout = {
        title: { text: "Pole-Zero Map", font: { size: 16 } },
        xaxis: {
            title: { text: "Real Axis (σ) [rad/s]", font: { size: 12 } },
            zeroline: true, zerolinecolor: '#999', zerolinewidth: 2,
            fixedrange: false,
            autorange: false,
            range: [minRe - padRe, maxRe + padRe]
        },
        yaxis: {
            title: { text: "Imaginary Axis (jω) [rad/s]", font: { size: 12 } },
            zeroline: true, zerolinecolor: '#999', zerolinewidth: 2,
            fixedrange: false,
            autorange: false,
            range: [minIm - padIm, maxIm + padIm]
        },
        margin: { l: 60, r: 20, t: 50, b: 50 },
        paper_bgcolor: "#ffffff", plot_bgcolor: "#ffffff",
        showlegend: false,
        dragmode: "zoom"
    };

    const config = {
        responsive: true,
        displaylogo: false,
        displayModeBar: true,
        scrollZoom: true,
        modeBarButtonsToRemove: ['select2d', 'lasso2d']
    };

    Plotly.react(element, [...poleTraces, zeroTrace], layout, config);
}