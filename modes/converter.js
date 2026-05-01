/**
 * Converter & Complex Numbers Mode
 */
class ConverterCalc {
    constructor(app) {
        this.app = app;

        this.units = {
            length: {
                units: ['m', 'km', 'cm', 'mm', 'mi', 'yd', 'ft', 'in'],
                labels: ['Meter', 'Kilometer', 'Centimeter', 'Millimeter', 'Mile', 'Yard', 'Foot', 'Inch'],
            },
            weight: {
                units: ['kg', 'g', 'mg', 'lb', 'oz', 'ton'],
                labels: ['Kilogram', 'Gram', 'Milligram', 'Pound', 'Ounce', 'Metric Ton'],
            },
            temperature: {
                units: ['degC', 'degF', 'K'],
                labels: ['Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'],
            },
            volume: {
                units: ['l', 'ml', 'gallon', 'cup', 'tablespoon'],
                labels: ['Liter', 'Milliliter', 'Gallon', 'Cup', 'Tablespoon'],
            },
            speed: {
                units: ['m/s', 'km/h', 'mi/h', 'knot'],
                labels: ['m/s', 'km/h', 'mph', 'Knot'],
            },
            time: {
                units: ['s', 'min', 'h', 'day', 'week', 'year'],
                labels: ['Second', 'Minute', 'Hour', 'Day', 'Week', 'Year'],
            },
            data: {
                units: ['b', 'B', 'KB', 'MB', 'GB', 'TB'],
                labels: ['Bit', 'Byte', 'Kilobyte', 'Megabyte', 'Gigabyte', 'Terabyte'],
                // Custom conversion since math.js doesn't support data units
                toBytes: { 'b': 0.125, 'B': 1, 'KB': 1024, 'MB': 1048576, 'GB': 1073741824, 'TB': 1099511627776 },
            }
        };

        this.initSubTabs();
        this.initUnitConv();
        this.initBaseConv();
        this.initComplex();
    }

    initSubTabs() {
        const tabs = document.getElementById('conv-subtabs');
        tabs.addEventListener('click', (e) => {
            const tab = e.target.closest('.sub-tab');
            if (!tab) return;
            tabs.querySelectorAll('.sub-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const panel = document.getElementById('mode-converter');
            panel.querySelectorAll(':scope > .conv-content > .sub-panel').forEach(p => p.classList.remove('active'));
            document.getElementById(`sub-${tab.dataset.subtab}`).classList.add('active');
        });
    }

    // ─── Unit Conversion ────────────────────────────

    initUnitConv() {
        const catSel = document.getElementById('unit-category');
        const fromUnit = document.getElementById('conv-from-unit');
        const toUnit = document.getElementById('conv-to-unit');
        const fromVal = document.getElementById('conv-from-val');

        const populateUnits = () => {
            const cat = catSel.value;
            const data = this.units[cat];
            fromUnit.innerHTML = '';
            toUnit.innerHTML = '';
            data.units.forEach((u, i) => {
                fromUnit.innerHTML += `<option value="${u}">${data.labels[i]}</option>`;
                toUnit.innerHTML += `<option value="${u}">${data.labels[i]}</option>`;
            });
            if (data.units.length > 1) toUnit.selectedIndex = 1;
            this.convert();
        };

        catSel.addEventListener('change', populateUnits);
        fromVal.addEventListener('input', () => this.convert());
        fromUnit.addEventListener('change', () => this.convert());
        toUnit.addEventListener('change', () => this.convert());

        populateUnits();
    }

    convert() {
        const cat = document.getElementById('unit-category').value;
        const fromU = document.getElementById('conv-from-unit').value;
        const toU = document.getElementById('conv-to-unit').value;
        const val = parseFloat(document.getElementById('conv-from-val').value);
        const toVal = document.getElementById('conv-to-val');

        if (isNaN(val)) { toVal.value = ''; return; }

        try {
            let result;
            if (cat === 'data') {
                const data = this.units.data.toBytes;
                result = val * data[fromU] / data[toU];
            } else {
                result = math.unit(val, fromU).to(toU).toNumber();
            }
            result = Math.round(result * 1e10) / 1e10;
            toVal.value = result;
            this.app.setDisplay(result.toString(), `${val} ${fromU} → ${toU}`);
        } catch (err) {
            toVal.value = 'Error';
        }
    }

    // ─── Base Conversion ────────────────────────────

    initBaseConv() {
        const input = document.getElementById('base-input');
        const fromBtns = document.querySelectorAll('#base-from-sel .base-btn');
        this.baseFrom = 10;

        fromBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                fromBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.baseFrom = parseInt(btn.dataset.base);
                this.convertBase();
            });
        });

        input.addEventListener('input', () => this.convertBase());
    }

    convertBase() {
        const input = document.getElementById('base-input').value.trim();
        if (!input) {
            ['dec', 'bin', 'oct', 'hex'].forEach(id => document.getElementById(`base-${id}`).textContent = '0');
            return;
        }

        try {
            const decimal = parseInt(input, this.baseFrom);
            if (isNaN(decimal)) throw new Error('Invalid');

            document.getElementById('base-dec').textContent = decimal.toString(10);
            document.getElementById('base-bin').textContent = decimal.toString(2);
            document.getElementById('base-oct').textContent = decimal.toString(8);
            document.getElementById('base-hex').textContent = decimal.toString(16).toUpperCase();

            this.app.setDisplay(decimal.toString(), `Base ${this.baseFrom} → All`);
        } catch {
            ['dec', 'bin', 'oct', 'hex'].forEach(id => document.getElementById(`base-${id}`).textContent = 'Error');
        }
    }

    // ─── Complex Numbers ────────────────────────────

    initComplex() {
        document.querySelectorAll('#sub-complex-conv .btn-mat-op').forEach(btn => {
            btn.addEventListener('click', () => this.complexOp(btn.dataset.op));
        });
    }

    complexOp(op) {
        const a = parseFloat(document.getElementById('complex-a').value) || 0;
        const b = parseFloat(document.getElementById('complex-b').value) || 0;
        const c = parseFloat(document.getElementById('complex-c').value) || 0;
        const d = parseFloat(document.getElementById('complex-d').value) || 0;
        const resultEl = document.getElementById('complex-result');

        const z = math.complex(a, b);
        const w = math.complex(c, d);

        try {
            let result, label;
            switch (op) {
                case 'c-add':
                    result = math.add(z, w);
                    label = 'z + w';
                    break;
                case 'c-mul':
                    result = math.multiply(z, w);
                    label = 'z × w';
                    break;
                case 'c-mod':
                    const mod = Math.round(math.abs(z) * 1e10) / 1e10;
                    resultEl.innerHTML = `<span class="result-label">Modulus</span>\n<span class="result-value">|z| = ${mod}</span>`;
                    this.app.setDisplay(mod.toString(), '|z|');
                    this.app.popResult();
                    return;
                case 'c-conj':
                    result = math.conj(z);
                    label = 'Conjugate z̄';
                    break;
                case 'c-polar':
                    const r = Math.round(math.abs(z) * 1e10) / 1e10;
                    const theta = Math.round(math.arg(z) * 1e10) / 1e10;
                    resultEl.innerHTML = `<span class="result-label">Polar Form</span>\n<span class="result-value">r = ${r}\nθ = ${theta} rad (${Math.round(theta * 180 / Math.PI * 1e6) / 1e6}°)</span>`;
                    this.app.setDisplay(`r=${r}, θ=${theta}`, 'Polar(z)');
                    this.app.popResult();
                    return;
            }

            const re = Math.round(result.re * 1e10) / 1e10;
            const im = Math.round(result.im * 1e10) / 1e10;
            const sign = im >= 0 ? '+' : '-';
            const formatted = `${re} ${sign} ${Math.abs(im)}i`;
            resultEl.innerHTML = `<span class="result-label">${label}</span>\n<span class="result-value">${formatted}</span>`;
            this.app.setDisplay(formatted, label);
            this.app.popResult();
        } catch (err) {
            resultEl.innerHTML = `<span class="result-label">Error</span>\n${err.message}`;
        }
    }
}
