/**
 * Matrix & Vector Mode
 */
class MatrixCalc {
    constructor(app) {
        this.app = app;
        this.size = 2;
        this.showB = false;

        this.initSubTabs();
        this.initSizeSelector();
        this.initOps();
        this.buildGrid('matrix-a-grid', this.size);
    }

    initSubTabs() {
        const tabs = document.getElementById('matrix-subtabs');
        tabs.addEventListener('click', (e) => {
            const tab = e.target.closest('.sub-tab');
            if (!tab) return;
            tabs.querySelectorAll('.sub-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const panel = document.getElementById('mode-matrix');
            panel.querySelectorAll(':scope > .matrix-content > .sub-panel').forEach(p => p.classList.remove('active'));
            document.getElementById(`sub-${tab.dataset.subtab}`).classList.add('active');
        });
    }

    initSizeSelector() {
        document.querySelectorAll('.size-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.size = parseInt(btn.dataset.size);
                this.buildGrid('matrix-a-grid', this.size);
                if (this.showB) this.buildGrid('matrix-b-grid', this.size);
            });
        });
    }

    initOps() {
        document.querySelectorAll('#sub-mat-ops .btn-mat-op').forEach(btn => {
            btn.addEventListener('click', () => this.matOp(btn.dataset.op));
        });
        document.querySelectorAll('#sub-vec-ops .btn-mat-op').forEach(btn => {
            btn.addEventListener('click', () => this.vecOp(btn.dataset.op));
        });
    }

    buildGrid(id, size) {
        const grid = document.getElementById(id);
        grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        grid.innerHTML = '';
        for (let i = 0; i < size * size; i++) {
            const input = document.createElement('input');
            input.type = 'number';
            input.placeholder = '0';
            input.id = `${id}-${i}`;
            grid.appendChild(input);
        }
    }

    getMatrix(id) {
        const grid = document.getElementById(id);
        const inputs = grid.querySelectorAll('input');
        const m = [];
        for (let i = 0; i < this.size; i++) {
            const row = [];
            for (let j = 0; j < this.size; j++) {
                row.push(parseFloat(inputs[i * this.size + j].value) || 0);
            }
            m.push(row);
        }
        return math.matrix(m);
    }

    showMatrixB() {
        if (!this.showB) {
            this.showB = true;
            document.getElementById('matrix-b-label').style.display = '';
            document.getElementById('matrix-b-grid').style.display = '';
            this.buildGrid('matrix-b-grid', this.size);
        }
    }

    formatMatrix(m) {
        const arr = m.toArray ? m.toArray() : m;
        if (!Array.isArray(arr)) return arr.toString();
        if (!Array.isArray(arr[0])) return `[ ${arr.map(v => Math.round(v * 1e8) / 1e8).join(', ')} ]`;
        return arr.map(row => `[ ${row.map(v => Math.round(v * 1e8) / 1e8).join(', ')} ]`).join('\n');
    }

    matOp(op) {
        const resultEl = document.getElementById('matrix-result');
        try {
            const A = this.getMatrix('matrix-a-grid');
            let result, label;

            switch (op) {
                case 'det':
                    result = Math.round(math.det(A) * 1e10) / 1e10;
                    label = 'Determinant';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n<span class="result-value">det(A) = ${result}</span>`;
                    this.app.setDisplay(result.toString(), 'det(A)');
                    break;

                case 'transpose':
                    result = math.transpose(A);
                    label = 'Transpose';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n${this.formatMatrix(result)}`;
                    this.app.setDisplay('Aᵀ', 'transpose(A)');
                    break;

                case 'inverse':
                    result = math.inv(A);
                    label = 'Inverse';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n${this.formatMatrix(result)}`;
                    this.app.setDisplay('A⁻¹', 'inv(A)');
                    break;

                case 'multiply':
                    this.showMatrixB();
                    const B = this.getMatrix('matrix-b-grid');
                    result = math.multiply(A, B);
                    label = 'A × B';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n${this.formatMatrix(result)}`;
                    this.app.setDisplay('A×B', 'multiply(A, B)');
                    break;

                case 'eigen':
                    const eig = math.eigs(A);
                    const vals = eig.values.toArray ? eig.values.toArray() : eig.values;
                    const formatted = vals.map(v => {
                        if (typeof v === 'object' && v.im !== undefined) {
                            return `${Math.round(v.re * 1e8) / 1e8} + ${Math.round(v.im * 1e8) / 1e8}i`;
                        }
                        return Math.round(v * 1e8) / 1e8;
                    }).join(', ');
                    resultEl.innerHTML = `<span class="result-label">Eigenvalues</span>\n<span class="result-value">λ = ${formatted}</span>`;
                    this.app.setDisplay(`λ: ${formatted}`, 'eigenvalues(A)');
                    break;
            }
            this.app.popResult();
        } catch (err) {
            resultEl.innerHTML = `<span class="result-label">Error</span>\n${err.message}`;
        }
    }

    vecOp(op) {
        const resultEl = document.getElementById('vector-result');
        try {
            const parseVec = (id) => document.getElementById(id).value.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
            const a = parseVec('vec-a');
            const b = parseVec('vec-b');

            if (!a.length) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter Vector A'; return; }

            let result, label;
            switch (op) {
                case 'dot':
                    if (!b.length) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter Vector B'; return; }
                    result = math.dot(a, b);
                    label = 'Dot Product';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n<span class="result-value">A · B = ${result}</span>`;
                    this.app.setDisplay(result.toString(), 'A · B');
                    break;

                case 'cross':
                    if (a.length !== 3 || b.length !== 3) { resultEl.innerHTML = '<span class="result-label">Error</span>\nCross product requires 3D vectors'; return; }
                    result = math.cross(a, b);
                    label = 'Cross Product';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n<span class="result-value">A × B = [${result.join(', ')}]</span>`;
                    this.app.setDisplay(`[${result.join(', ')}]`, 'A × B');
                    break;

                case 'magnitude':
                    result = Math.round(math.norm(a) * 1e10) / 1e10;
                    label = 'Magnitude';
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n<span class="result-value">|A| = ${result}</span>`;
                    this.app.setDisplay(result.toString(), '|A|');
                    break;

                case 'add-vec':
                    if (!b.length) { resultEl.innerHTML = '<span class="result-label">Error</span>\nPlease enter Vector B'; return; }
                    result = math.add(a, b);
                    label = 'Vector Addition';
                    const vals = result.map(v => Math.round(v * 1e10) / 1e10);
                    resultEl.innerHTML = `<span class="result-label">${label}</span>\n<span class="result-value">A + B = [${vals.join(', ')}]</span>`;
                    this.app.setDisplay(`[${vals.join(', ')}]`, 'A + B');
                    break;
            }
            this.app.popResult();
        } catch (err) {
            resultEl.innerHTML = `<span class="result-label">Error</span>\n${err.message}`;
        }
    }
}
