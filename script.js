/**
 * CalcPro — App Controller
 * Handles mode switching, shared display, and ripple effects
 */
class App {
    constructor() {
        this.currentMode = 'basic';
        this.modes = {};
        this.display = {
            result: document.getElementById('result'),
            expression: document.getElementById('expression'),
        };
        this.headerTitle = document.getElementById('header-title');
        this.headerBadge = document.getElementById('header-badge');
        this.app = document.getElementById('app');

        this.accentMap = {
            basic: '#FF9F0A',
            scientific: '#BF5AF2',
            calculus: '#30D158',
            matrix: '#64D2FF',
            converter: '#FF375F',
        };
        this.labelMap = {
            basic: 'Basic',
            scientific: 'Scientific',
            calculus: 'Calculus',
            matrix: 'Matrix',
            converter: 'Convert',
        };

        this.initNav();
        this.initModes();
        this.switchMode('basic');
    }

    initNav() {
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.mode;
                if (mode !== this.currentMode) this.switchMode(mode);
            });
        });
    }

    initModes() {
        this.modes.basic = new BasicCalc(this);
        this.modes.scientific = new ScientificCalc(this);
        this.modes.calculus = new CalculusCalc(this);
        this.modes.matrix = new MatrixCalc(this);
        this.modes.converter = new ConverterCalc(this);
        this.modes.aiSolver = new AISolver(this);
    }

    switchMode(mode) {
        this.currentMode = mode;
        // Update accent
        this.app.style.setProperty('--accent-current', this.accentMap[mode]);

        // Update panels
        document.querySelectorAll('.mode-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(`mode-${mode}`).classList.add('active');

        // Update nav
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        document.querySelector(`.nav-item[data-mode="${mode}"]`).classList.add('active');

        // Update header
        this.headerTitle.textContent = this.labelMap[mode];

        // Badge visibility
        this.headerBadge.classList.toggle('visible', mode === 'scientific');

        // Reset display for form-based modes
        if (['calculus', 'matrix', 'converter'].includes(mode)) {
            this.setDisplay('0', '');
        }
    }

    setDisplay(value, expression) {
        const el = this.display.result;
        el.textContent = value;
        this.display.expression.textContent = expression || '';

        // Dynamic sizing
        const len = value.length;
        el.classList.remove('shrink-1', 'shrink-2', 'shrink-3');
        if (len > 16) el.classList.add('shrink-3');
        else if (len > 11) el.classList.add('shrink-2');
        else if (len > 7) el.classList.add('shrink-1');
    }

    popResult() {
        this.display.result.classList.add('animate');
        setTimeout(() => this.display.result.classList.remove('animate'), 200);
    }

    static ripple(btn, e) {
        if (!e || !e.clientX) return;
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--rx', `${((e.clientX - r.left) / r.width) * 100}%`);
        btn.style.setProperty('--ry', `${((e.clientY - r.top) / r.height) * 100}%`);
        btn.classList.add('ripple');
        setTimeout(() => btn.classList.remove('ripple'), 300);
    }

    static formatNumber(value) {
        if (value === 'Error') return 'Error';
        const num = parseFloat(value);
        if (isNaN(num)) return value;
        if (value.endsWith && value.endsWith('.')) {
            return App.addCommas(value.slice(0, -1)) + '.';
        }
        const parts = value.toString().split('.');
        if (parts.length === 2) {
            return `${App.addCommas(parts[0])}.${parts[1]}`;
        }
        if (Math.abs(num) > 999999999999 || (Math.abs(num) < 0.000001 && num !== 0)) {
            return num.toExponential(4);
        }
        return App.addCommas(value.toString());
    }

    static addCommas(s) {
        const neg = s.startsWith('-');
        let d = neg ? s.slice(1) : s;
        d = d.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return neg ? '-' + d : d;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
