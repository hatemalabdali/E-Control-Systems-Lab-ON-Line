export function buildForm(containerId, schema) {
    const container = document.getElementById(containerId);
    container.innerHTML = ""; // مسح الحقول القديمة

    // إضافة عرض المعادلة التوضيحية إذا كانت موجودة (جديد)
    if (schema.headerHtml) {
        const header = document.createElement("div");
        header.innerHTML = schema.headerHtml;
        container.appendChild(header);
        if (window.MathJax?.typesetPromise) {
            window.MathJax.typesetPromise([header]);
        }
    }

    schema.fields.forEach(field => {
        const group = document.createElement("div");
        group.className = "form-group";

        const label = document.createElement("label");
        label.textContent = `${field.label} (${field.unit})`;
        if (field.color) label.style.color = field.color; // إضافة اللون (جديد)

        const input = document.createElement("input");
        input.type = "number";
        input.id = `input-${field.name}`;
        input.value = field.default;
        input.step = "any";
        input.min = field.min || 0;
        input.className = "input-field";

        // --- الإضافة الجديدة: تحديد النص عند التركيز ---
        input.addEventListener("focus", function() {
            // تحديد النص بالكامل، لكي يبدأ المستخدم الكتابة ويحل محل القيمة القديمة فوراً
            this.select();
        });

        group.appendChild(label);
        group.appendChild(input);
        container.appendChild(group);
    });
}

export function getFormValues(schema) {
    const values = {};
    schema.fields.forEach(field => {
        const input = document.getElementById(`input-${field.name}`);
        // إذا كان الحقل فارغاً، نرجع القيمة الافتراضية لكي لا ينهار الحساب
        values[field.name] = input.value === "" ? field.default : Number(input.value);
    });
    return values;
}