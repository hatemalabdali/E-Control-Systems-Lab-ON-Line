export function safeRun(fn, options = {}) {

    const {
        onError = null,
        onSuccess = null,
        context = "Application"
    } = options;

    try {
        const result = fn();
        if (onSuccess) onSuccess(result);
        return { ok: true, result };
    } catch (error) {
        console.error(`[${context}] Error:`, error);
        if (onError) onError(error);
        return { ok: false, error };
    }
}

export async function safeRunAsync(fn, options = {}) {

    const {
        onError = null,
        onSuccess = null,
        context = "Application"
    } = options;

    try {
        const result = await fn();
        if (onSuccess) onSuccess(result);
        return { ok: true, result };
    } catch (error) {
        console.error(`[${context}] Error:`, error);
        if (onError) onError(error);
        return { ok: false, error };
    }
}

export function displayError(error, elementId = "test-results") {

    const element = document.getElementById(elementId);
    if (!element) return;

    const message = error?.stack || error?.message || String(error);

    element.insertAdjacentHTML(
        "beforeend",
        `
        <div style="padding:12px;margin-top:16px;border:1px solid #c0392b;background:#fdecea;border-radius:8px;color:#a02c1f;direction:ltr;text-align:left;">
            <strong>Application Error</strong>
            <pre style="white-space:pre-wrap;margin:8px 0 0;font-size:12px;">${message}</pre>
        </div>
        `
    );
}