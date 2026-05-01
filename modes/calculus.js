/**
 * Calculus & Equation Solver Mode
 */
class CalculusCalc {
    constructor(app) {
        this.app = app;
        this.initSubTabs();
        this.initEqTypeTabs();
        this.initActions();
    }

    initSubTabs() {
        const tabs = document.getElementById('calc-subtabs');
        tabs.addEventListener('click', (e) => {
            const tab = e.target.closest('.sub-tab');
            if (!tab) return;
            tabs.querySelectorAll('.sub-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const panel = document.getElementById('mode-calculus');
            panel.querySelectorAll(':scope > .calc-content > .sub-panel').forEach(p => p.classList.remove('active'));
            document.getElementById(`sub-${tab.dataset.subtab}`).classList.add('active');
        });
    }

    initEqTypeTabs() {
        const tabs = document.getElementById('eq-type-tabs');
        if (!tabs) return;
        tabs.addEventListener('click', (e) => {
            const tab = e.target.closest('.sub-tab');
            if (!tab) return;
            tabs.querySelectorAll('.sub-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.querySelectorAll('.eq-panel').forEach(p => p.classList.remove('active'));
            document.getElementById(`eq-${tab.dataset.eqtype}`).classList.add('active');
        });
    }

    initActions() {
        // Derivative
        document.getElementById('btn-derive').addEventListener('click', () => this.derivative());
        // Integral
        document.getElementById('btn-integrate').addEventListener('click', () => this.integral());
        // Linear
        document.getElementById('btn-solve-linear').addEventListener('click', () => this.solveLinear());
        // Quadratic
        document.getElementById('btn-solve-quad').addEventListener('click', () => this.solveQuadratic());
    }

    derivative() {
        const expr = document.getElementById('deriv-expr').value.trim();
        const varName = document.getElementById('deriv-var').value.trim() || 'x';
        const resultEl = document.getElementById('deriv-result');

        if (!expr) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter a function'; return; }

        try {
            const derivative = math.derivative(expr, varName);
            const simplified = math.simplify(derivative).toString();
            resultEl.innerHTML = `<span class="result-label">Result</span>\n<span class="result-value">f'(${varName}) = ${simplified}</span>`;
            this.app.setDisplay(simplified, `d/d${varName} [${expr}]`);
            this.app.popResult();
        } catch (err) {
            resultEl.innerHTML = `<span class="result-label">Error</span>\n${err.message}`;
        }
    }

    integral() {
        const expr = document.getElementById('integral-expr').value.trim();
        const a = parseFloat(document.getElementById('integral-a').value);
        const b = parseFloat(document.getElementById('integral-b').value);
        const resultEl = document.getElementById('integral-result');

        if (!expr) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter a function'; return; }
        if (isNaN(a) || isNaN(b)) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter bounds a and b'; return; }

        try {
            // Simpson's Rule with n=1000
            const n = 1000;
            const h = (b - a) / n;
            const f = (x) => math.evaluate(expr, { x });

            let sum = f(a) + f(b);
            for (let i = 1; i < n; i++) {
                const x = a + i * h;
                sum += (i % 2 === 0 ? 2 : 4) * f(x);
            }
            const result = Math.round((sum * h / 3) * 1e10) / 1e10;

            resultEl.innerHTML = `<span class="result-label">Definite Integral</span>\n<span class="result-value">∫[${a}, ${b}] = ${result}</span>`;
            this.app.setDisplay(result.toString(), `∫ ${expr} dx [${a}, ${b}]`);
            this.app.popResult();
        } catch (err) {
            resultEl.innerHTML = `<span class="result-label">Error</span>\n${err.message}`;
        }
    }

    solveLinear() {
        const a = parseFloat(document.getElementById('lin-a').value);
        const b = parseFloat(document.getElementById('lin-b').value);
        const resultEl = document.getElementById('linear-result');

        if (isNaN(a) || isNaN(b)) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter coefficients'; return; }
        if (a === 0) { resultEl.innerHTML = '<span class="result-label">Error</span>\na cannot be 0'; return; }

        const x = Math.round((-b / a) * 1e10) / 1e10;
        resultEl.innerHTML = `<span class="result-label">Solution</span>\n<span class="result-value">x = ${x}</span>\n\n${a}x + ${b} = 0`;
        this.app.setDisplay(x.toString(), `${a}x + ${b} = 0`);
        this.app.popResult();
    }

    solveQuadratic() {
        const a = parseFloat(document.getElementById('quad-a').value);
        const b = parseFloat(document.getElementById('quad-b').value);
        const c = parseFloat(document.getElementById('quad-c').value);
        const resultEl = document.getElementById('quad-result');

        if (isNaN(a) || isNaN(b) || isNaN(c)) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter all coefficients'; return; }
        if (a === 0) { resultEl.innerHTML = '<span class="result-label">Error</span>\na cannot be 0 (use linear solver)'; return; }

        const disc = b * b - 4 * a * c;
        let html = `<span class="result-label">Solution</span>\n`;
        html += `Discriminant (Δ) = ${Math.round(disc * 1e10) / 1e10}\n\n`;

        if (disc > 0) {
            const x1 = Math.round(((-b + Math.sqrt(disc)) / (2 * a)) * 1e10) / 1e10;
            const x2 = Math.round(((-b - Math.sqrt(disc)) / (2 * a)) * 1e10) / 1e10;
            html += `<span class="result-value">x₁ = ${x1}\nx₂ = ${x2}</span>`;
            this.app.setDisplay(`x₁=${x1}, x₂=${x2}`, `${a}x² + ${b}x + ${c} = 0`);
        } else if (disc === 0) {
            const x = Math.round((-b / (2 * a)) * 1e10) / 1e10;
            html += `<span class="result-value">x = ${x}</span> (double root)`;
            this.app.setDisplay(`x = ${x}`, `${a}x² + ${b}x + ${c} = 0`);
        } else {
            const real = Math.round((-b / (2 * a)) * 1e10) / 1e10;
            const imag = Math.round((Math.sqrt(-disc) / (2 * a)) * 1e10) / 1e10;
            html += `<span class="result-value">x₁ = ${real} + ${imag}i\nx₂ = ${real} - ${imag}i</span>`;
            this.app.setDisplay(`${real} ± ${imag}i`, `${a}x² + ${b}x + ${c} = 0`);
        }

        resultEl.innerHTML = html;
        this.app.popResult();
    }
}
