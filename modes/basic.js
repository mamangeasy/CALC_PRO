/**
 * Basic Arithmetic Mode
 */
class BasicCalc {
    constructor(app) {
        this.app = app;
        this.tokens = [];
        this.currentInput = '0';
        this.isFinished = false;

        this.keypad = document.getElementById('keypad-basic');
        this.keypad.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn');
            if (!btn) return;
            App.ripple(btn, e);
            this.handle(btn.dataset.action, btn.dataset.value);
        });

        document.addEventListener('keydown', (e) => {
            if (this.app.currentMode !== 'basic') return;
            if (e.key >= '0' && e.key <= '9') { e.preventDefault(); this.handle('number', e.key); }
            else if (e.key === '.') { e.preventDefault(); this.handle('decimal'); }
            else if (e.key === '+') { e.preventDefault(); this.handle('operator', '+'); }
            else if (e.key === '-') { e.preventDefault(); this.handle('operator', '−'); }
            else if (e.key === '*') { e.preventDefault(); this.handle('operator', '×'); }
            else if (e.key === '/') { e.preventDefault(); this.handle('operator', '÷'); }
            else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); this.handle('equals'); }
            else if (e.key === 'Escape') { e.preventDefault(); this.handle('clear'); }
            else if (e.key === '%') { e.preventDefault(); this.handle('percent'); }
            else if (e.key === 'Backspace') { e.preventDefault(); this.backspace(); }
        });
    }

    handle(action, value) {
        switch (action) {
            case 'number': this.inputNum(value); break;
            case 'operator': this.inputOp(value); break;
            case 'equals': this.calc(); break;
            case 'clear': this.clear(); break;
            case 'negate': this.negate(); break;
            case 'percent': this.percent(); break;
            case 'decimal': this.decimal(); break;
        }
    }

    inputNum(n) {
        if (this.isFinished) {
            this.currentInput = n;
            this.tokens = [];
            this.isFinished = false;
        } else {
            if (this.currentInput === '0' && n !== '0') this.currentInput = n;
            else if (this.currentInput === '-0' && n !== '0') this.currentInput = '-' + n;
            else if (this.currentInput === '0' && n === '0') return;
            else if (this.currentInput === '-0' && n === '0') return;
            else {
                if (this.currentInput.replace(/[-.]/, '').length >= 12) return;
                this.currentInput += n;
            }
        }
        this.updateDisp();
    }

    decimal() {
        if (this.isFinished) {
            this.currentInput = '0.';
            this.tokens = [];
            this.isFinished = false;
        } else {
            if (!this.currentInput) this.currentInput = '0.';
            else if (!this.currentInput.includes('.')) this.currentInput += '.';
        }
        this.updateDisp();
    }

    inputOp(op) {
        if (this.isFinished) {
            this.tokens = [this.currentInput, op];
            this.currentInput = '';
            this.isFinished = false;
        } else {
            if (this.currentInput !== '') {
                this.tokens.push(this.currentInput);
                this.tokens.push(op);
                this.currentInput = '';
            } else if (this.tokens.length > 0) {
                // Replace the last operator
                this.tokens[this.tokens.length - 1] = op;
            }
        }
        this.updateDisp();
    }

    getLiveExpression() {
        let expr = [...this.tokens];
        if (this.currentInput !== '' && this.currentInput !== '-') {
            expr.push(this.currentInput);
        } else if (expr.length > 0 && ['+', '−', '×', '÷'].includes(expr[expr.length - 1])) {
            expr.pop();
        }
        return expr.join(' ').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    }

    calc() {
        if (this.tokens.length === 0) return;
        
        const exprStr = this.getLiveExpression();
        try {
            let r = math.evaluate(exprStr);
            if (r === undefined || isNaN(r) || !isFinite(r)) throw new Error('Invalid');
            r = Math.round(r * 1e12) / 1e12;
            this.currentInput = r.toString();
            this.tokens = [];
            this.isFinished = true;
            this.updateDisp();
            this.app.popResult();
        } catch (e) {
            this.app.setDisplay('Error', 'Invalid Expression');
            this.tokens = [];
            this.currentInput = '0';
            this.isFinished = true;
            this.clearOpHighlight();
        }
    }

    clear() {
        this.tokens = [];
        this.currentInput = '0';
        this.isFinished = false;
        this.updateDisp();
    }

    negate() {
        if (this.isFinished) this.isFinished = false;
        
        if (!this.currentInput) {
            this.currentInput = '-0';
        } else {
            if (this.currentInput.startsWith('-')) {
                this.currentInput = this.currentInput.slice(1);
            } else {
                this.currentInput = '-' + this.currentInput;
            }
        }
        this.updateDisp();
    }

    percent() {
        if (this.isFinished) this.isFinished = false;
        if (!this.currentInput || this.currentInput === '-') return;
        this.currentInput = (parseFloat(this.currentInput) / 100).toString();
        this.updateDisp();
    }

    backspace() {
        if (this.isFinished) {
            this.clear();
            return;
        }
        if (this.currentInput !== '') {
            if (this.currentInput.length === 1 || (this.currentInput.length === 2 && this.currentInput.startsWith('-'))) {
                this.currentInput = '0';
            } else {
                this.currentInput = this.currentInput.slice(0, -1);
            }
        } else if (this.tokens.length > 0) {
            this.tokens.pop(); // Remove operator
            this.currentInput = this.tokens.pop() || '0'; // Restore the number
        }
        this.updateDisp();
    }

    updateDisp() {
        let exprStr = this.tokens.join(' ');
        if (this.currentInput) {
            exprStr += (exprStr ? ' ' : '') + this.currentInput;
        }
        
        let liveResult = this.currentInput || '0';
        if (this.tokens.length > 0) {
            const evalStr = this.getLiveExpression();
            try {
                let r = math.evaluate(evalStr);
                r = Math.round(r * 1e12) / 1e12;
                liveResult = r.toString();
            } catch(e) {
                // Use whatever valid liveResult we had, or 'Error'
            }
        }
        
        if (this.isFinished) {
            this.app.setDisplay(App.formatNumber(this.currentInput), '');
            this.clearOpHighlight();
        } else {
            const displayExpr = this.tokens.length > 0 ? exprStr : '';
            this.app.setDisplay(App.formatNumber(liveResult), displayExpr);
            
            if (this.currentInput === '' && this.tokens.length > 0) {
                const lastOp = this.tokens[this.tokens.length - 1];
                this.highlightOp(lastOp);
            } else {
                this.clearOpHighlight();
            }
        }
    }

    highlightOp(op) {
        this.clearOpHighlight();
        const map = { '+': 0, '−': 1, '×': 2, '÷': 3 };
        const ops = this.keypad.querySelectorAll('.btn-operator');
        const idx = map[op];
        if (idx !== undefined && ops[idx]) ops[idx].classList.add('active');
    }

    clearOpHighlight() {
        this.keypad.querySelectorAll('.btn-operator').forEach(b => b.classList.remove('active'));
    }
}
