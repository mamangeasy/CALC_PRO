/**
 * Scientific Calculator Mode
 */
class ScientificCalc {
    constructor(app) {
        this.app = app;
        this.current = '0';
        this.previous = '';
        this.operator = null;
        this.shouldReset = false;
        this.angleMode = 'RAD'; // RAD or DEG

        this.sciExtra = document.getElementById('sci-extra');
        this.keypad = document.getElementById('keypad-sci');
        this.angleBtnEl = document.getElementById('btn-angle');

        this.sciExtra.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-sci');
            if (!btn) return;
            App.ripple(btn, e);
            const action = btn.dataset.action;
            const value = btn.dataset.value;
            if (action === 'sci-fn') this.applyFunction(value);
            else if (action === 'sci-const') this.insertConstant(value);
        });

        this.keypad.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn');
            if (!btn) return;
            App.ripple(btn, e);
            this.handleKey(btn.dataset.action, btn.dataset.value);
        });
    }

    handleKey(action, value) {
        switch (action) {
            case 'number': this.inputNum(value); break;
            case 'operator': this.inputOp(value); break;
            case 'equals': this.calc(); break;
            case 'clear': this.clear(); break;
            case 'decimal': this.decimal(); break;
            case 'toggle-angle': this.toggleAngle(); break;
            case 'backspace': this.backspace(); break;
        }
    }

    inputNum(n) {
        if (this.shouldReset) { this.current = n; this.shouldReset = false; }
        else if (this.current === '0' && n !== '0') this.current = n;
        else if (this.current !== '0' || n !== '0') {
            if (this.current.replace(/[-.]/, '').length >= 15) return;
            if (this.current === '0' && n === '0') return;
            this.current += n;
        }
        this.updateDisp();
    }

    decimal() {
        if (this.shouldReset) { this.current = '0.'; this.shouldReset = false; this.updateDisp(); return; }
        if (!this.current.includes('.')) this.current += '.';
        this.updateDisp();
    }

    inputOp(op) {
        if (this.operator && !this.shouldReset) this.calc(true);
        this.previous = this.current;
        this.operator = op;
        this.shouldReset = true;
        this.app.setDisplay(App.formatNumber(this.current), `${App.formatNumber(this.previous)} ${this.operator}`);
    }

    calc(chained = false) {
        if (!this.operator || !this.previous) return;
        const a = parseFloat(this.previous), b = parseFloat(this.current);
        let r;
        switch (this.operator) {
            case '+': r = a + b; break;
            case '−': r = a - b; break;
            case '×': r = a * b; break;
            case '÷':
                if (b === 0) { this.app.setDisplay('Error', 'Cannot divide by zero'); this.shouldReset = true; this.operator = null; this.previous = ''; return; }
                r = a / b; break;
            default: return;
        }
        r = Math.round(r * 1e12) / 1e12;
        if (!chained) {
            this.app.setDisplay(App.formatNumber(r.toString()), `${App.formatNumber(this.previous)} ${this.operator} ${App.formatNumber(this.current)} =`);
            this.operator = null; this.previous = '';
        }
        this.current = r.toString();
        this.shouldReset = true;
        if (!chained) { this.updateDisp(); this.app.popResult(); }
    }

    applyFunction(fn) {
        const x = parseFloat(this.current);
        if (isNaN(x)) return;
        let r;
        const toRad = (v) => this.angleMode === 'DEG' ? v * Math.PI / 180 : v;
        const fromRad = (v) => this.angleMode === 'DEG' ? v * 180 / Math.PI : v;

        try {
            switch (fn) {
                case 'sin': r = Math.sin(toRad(x)); break;
                case 'cos': r = Math.cos(toRad(x)); break;
                case 'tan': r = Math.tan(toRad(x)); break;
                case 'asin': r = fromRad(Math.asin(x)); break;
                case 'acos': r = fromRad(Math.acos(x)); break;
                case 'atan': r = fromRad(Math.atan(x)); break;
                case 'ln': r = Math.log(x); break;
                case 'log': r = Math.log10(x); break;
                case 'sqrt': r = Math.sqrt(x); break;
                case 'cbrt': r = Math.cbrt(x); break;
                case 'square': r = x * x; break;
                case 'cube': r = x * x * x; break;
                case 'exp': r = Math.exp(x); break;
                case 'pow10': r = Math.pow(10, x); break;
                case 'fact': r = this.factorial(x); break;
                case 'abs': r = Math.abs(x); break;
                case 'floor': r = Math.floor(x); break;
                case 'ceil': r = Math.ceil(x); break;
                default: return;
            }
            if (r === undefined || isNaN(r) || !isFinite(r)) {
                this.app.setDisplay('Error', `${fn}(${x}) is undefined`);
                this.shouldReset = true;
                return;
            }
            r = Math.round(r * 1e12) / 1e12;
            this.app.setDisplay(App.formatNumber(r.toString()), `${fn}(${App.formatNumber(this.current)})`);
            this.current = r.toString();
            this.shouldReset = true;
            this.app.popResult();
        } catch (err) {
            this.app.setDisplay('Error', err.message);
            this.shouldReset = true;
        }
    }

    insertConstant(c) {
        let val;
        switch (c) {
            case 'pi': val = Math.PI; break;
            case 'e': val = Math.E; break;
            default: return;
        }
        this.current = val.toString();
        this.shouldReset = true;
        this.app.setDisplay(App.formatNumber(val.toFixed(10)), c === 'pi' ? 'π' : 'e');
    }

    factorial(n) {
        if (n < 0 || !Number.isInteger(n)) return NaN;
        if (n === 0 || n === 1) return 1;
        if (n > 170) return Infinity;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    }

    toggleAngle() {
        this.angleMode = this.angleMode === 'RAD' ? 'DEG' : 'RAD';
        this.angleBtnEl.textContent = this.angleMode;
        this.app.headerBadge.textContent = this.angleMode;
    }

    clear() {
        this.current = '0'; this.previous = ''; this.operator = null; this.shouldReset = false;
        this.app.setDisplay('0', '');
    }

    backspace() {
        if (this.shouldReset) return;
        this.current = (this.current.length <= 1) ? '0' : this.current.slice(0, -1);
        this.updateDisp();
    }

    updateDisp() {
        this.app.display.result.textContent = App.formatNumber(this.current);
    }
}
