'use strict';

const { AIRich } = require('../lib/messagebuilder.js');

function buildCalculatorHtml() {
	return `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
body{margin:0;background:#000000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#ffffff;touch-action:manipulation;}
.phone-wrap{width:100%;max-width:410px;margin:0 auto;background:#000000;border:1px solid #1a1a1c;border-radius:24px;overflow:hidden;display:flex;flex-direction:column;min-height:680px;box-shadow:0 16px 40px rgba(0,0,0,.95);}

/* Top Header Bar */
.top-bar{display:flex;align-items:center;justify-content:space-between;padding:16px 18px 10px;background:#000000;}
.icon-btn{width:32px;height:32px;display:flex;align-items:center;justify-content:center;color:#d1d1d6;cursor:pointer;border-radius:50%;}
.icon-btn:active{background:#1c1c1e;}
.tabs{display:flex;align-items:center;gap:22px;}
.tab-item{font-size:17px;font-weight:600;color:#6e6e73;cursor:pointer;transition:color .18s;}
.tab-item.active{color:#ffffff;}

/* Area Layar & Konten */
.main-area{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:0 16px 18px;position:relative;}

/* Mode Kalkulator */
.calc-view{display:flex;flex-direction:column;justify-content:flex-end;height:100%;}
.calc-view.hidden{display:none;}

.display-box{padding:12px 6px 22px;text-align:right;display:flex;flex-direction:column;justify-content:flex-end;min-height:190px;word-break:break-all;}
.expr-line{font-size:24px;color:#8e8e93;min-height:30px;margin-bottom:8px;font-weight:400;letter-spacing:.3px;}
.result-line{font-size:62px;font-weight:400;color:#ffffff;line-height:1.08;letter-spacing:-1px;transition:font-size .12s;}
.result-line.mid{font-size:46px;}
.result-line.small{font-size:34px;}

/* Baris Ekstra Ilmiah */
.sci-row{display:none;grid-template-columns:repeat(4,1fr);gap:11px;margin-bottom:11px;}
.sci-row.show{display:grid;}
.btn-sci{height:44px;border-radius:16px;border:none;background:#141416;color:#ff7a1a;font-size:15px;font-weight:600;cursor:pointer;}
.btn-sci:active{background:#262629;transform:scale(.95);}

/* Grid Keypad 4x5 */
.keypad{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
.key{height:70px;border-radius:22px;border:none;background:#1c1c1e;color:#ffffff;font-size:27px;font-weight:400;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .1s,transform .08s;}
.key:active{background:#2c2c2e;transform:scale(.94);}
.key.op{color:#ff7a1a;font-size:29px;font-weight:500;}
.key.ac{color:#ff7a1a;font-size:23px;font-weight:500;}
.key.eq{background:#ff7a1a;color:#ffffff;font-size:32px;font-weight:500;}
.key.eq:active{background:#e5670d;transform:scale(.94);}
.key svg{width:26px;height:26px;stroke:#ff7a1a;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}

/* Mode Konverter */
.conv-view{display:none;flex-direction:column;justify-content:space-between;height:100%;padding-top:12px;}
.conv-view.active{display:flex;}
.conv-card{background:#141416;border:1px solid #242428;border-radius:18px;padding:14px 16px;margin-bottom:12px;}
.conv-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;}
.conv-row + .conv-row{border-top:1px solid #242428;margin-top:6px;padding-top:14px;}
.conv-select{background:#1c1c1e;color:#ff7a1a;border:none;border-radius:10px;padding:8px 10px;font-size:14px;font-weight:600;outline:none;}
.conv-val{font-size:26px;font-weight:500;color:#ffffff;text-align:right;}
.conv-val.sub{color:#ff7a1a;}

/* Panel Riwayat */
.history-drawer{display:none;position:absolute;inset:0;background:rgba(0,0,0,.94);z-index:20;flex-direction:column;padding:18px;}
.history-drawer.open{display:flex;}
.hist-head{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid #1c1c1e;}
.hist-title{font-size:16px;font-weight:600;color:#ffffff;}
.hist-actions{display:flex;gap:12px;}
.hist-btn{background:#1c1c1e;border:none;color:#ff7a1a;padding:6px 12px;border-radius:10px;font-size:12px;font-weight:600;cursor:pointer;}
.hist-list{flex:1;overflow-y:auto;padding-top:10px;display:flex;flex-direction:column;gap:12px;}
.hist-item{text-align:right;padding:10px 12px;background:#141416;border-radius:14px;cursor:pointer;}
.hist-item .h-exp{font-size:14px;color:#8e8e93;margin-bottom:4px;}
.hist-item .h-res{font-size:22px;color:#ff7a1a;font-weight:500;}
.hist-empty{text-align:center;color:#6e6e73;margin-top:40px;font-size:14px;}
</style>
<body>
<div class="phone-wrap">
  <div class="top-bar">
    <div class="icon-btn" id="btnToggleSciTop" title="Mode Ilmiah">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="4 14 10 14 10 20"></polyline>
        <polyline points="20 10 14 10 14 4"></polyline>
        <line x1="14" y1="10" x2="21" y2="3"></line>
        <line x1="3" y1="21" x2="10" y2="14"></line>
      </svg>
    </div>

    <div class="tabs">
      <div class="tab-item active" id="tabCalc">Kalkulator</div>
      <div class="tab-item" id="tabConv">Konverter</div>
    </div>

    <div class="icon-btn" id="btnHistory" title="Riwayat">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="5" r="1.8"></circle>
        <circle cx="12" cy="12" r="1.8"></circle>
        <circle cx="12" cy="19" r="1.8"></circle>
      </svg>
    </div>
  </div>

  <div class="main-area">
    <div class="calc-view" id="calcView">
      <div class="display-box">
        <div class="expr-line" id="exprLine"></div>
        <div class="result-line" id="resultLine">0</div>
      </div>

      <div class="sci-row" id="sciRow">
        <button class="btn-sci" data-sci="(">(</button>
        <button class="btn-sci" data-sci=")">)</button>
        <button class="btn-sci" data-sci="sqrt">√</button>
        <button class="btn-sci" data-sci="pow">x²</button>
      </div>

      <div class="keypad">
        <button class="key ac" id="btnClear">AC</button>
        <button class="key op" id="btnBack" aria-label="Hapus">
          <svg viewBox="0 0 24 24">
            <path d="M21 6H9l-6 6 6 6h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2z"></path>
            <line x1="17" y1="10" x2="13" y2="14"></line>
            <line x1="13" y1="10" x2="17" y2="14"></line>
          </svg>
        </button>
        <button class="key op" data-op="%">%</button>
        <button class="key op" data-op="÷">÷</button>

        <button class="key" data-num="7">7</button>
        <button class="key" data-num="8">8</button>
        <button class="key" data-num="9">9</button>
        <button class="key op" data-op="×">×</button>

        <button class="key" data-num="4">4</button>
        <button class="key" data-num="5">5</button>
        <button class="key" data-num="6">6</button>
        <button class="key op" data-op="-">−</button>

        <button class="key" data-num="1">1</button>
        <button class="key" data-num="2">2</button>
        <button class="key" data-num="3">3</button>
        <button class="key op" data-op="+">+</button>

        <button class="key op" id="btnSwitchMode" aria-label="Mode Ilmiah">
          <svg viewBox="0 0 24 24">
            <rect x="4" y="4" width="10" height="10" rx="2"></rect>
            <path d="M17 8a4 4 0 0 1 3 4v1"></path>
            <polyline points="18 11 20 13 22 11"></polyline>
            <path d="M7 17a4 4 0 0 0 4 3h1"></path>
            <polyline points="10 18 12 20 10 22"></polyline>
          </svg>
        </button>
        <button class="key" data-num="0">0</button>
        <button class="key" id="btnComma">,</button>
        <button class="key eq" id="btnEqual">=</button>
      </div>
    </div>

    <div class="conv-view" id="convView">
      <div>
        <div class="conv-card">
          <div class="conv-row">
            <select class="conv-select" id="convType">
              <option value="length">Panjang (m ↔ cm)</option>
              <option value="weight">Berat (kg ↔ g)</option>
              <option value="temp">Suhu (°C ↔ °F)</option>
            </select>
            <span style="font-size:12px;color:#8e8e93;">Ketik angka di bawah</span>
          </div>
          <div class="conv-row">
            <span id="unitFromLabel" style="color:#8e8e93;font-size:15px;">Meter (m)</span>
            <div class="conv-val" id="convInputVal">1</div>
          </div>
          <div class="conv-row">
            <span id="unitToLabel" style="color:#8e8e93;font-size:15px;">Sentimeter (cm)</span>
            <div class="conv-val sub" id="convOutputVal">100</div>
          </div>
        </div>
      </div>

      <div class="keypad">
        <button class="key" data-cnum="7">7</button>
        <button class="key" data-cnum="8">8</button>
        <button class="key" data-cnum="9">9</button>
        <button class="key ac" id="btnConvClear">AC</button>

        <button class="key" data-cnum="4">4</button>
        <button class="key" data-cnum="5">5</button>
        <button class="key" data-cnum="6">6</button>
        <button class="key op" id="btnConvBack">⌫</button>

        <button class="key" data-cnum="1">1</button>
        <button class="key" data-cnum="2">2</button>
        <button class="key" data-cnum="3">3</button>
        <button class="key op" id="btnConvSwap">⇅</button>

        <button class="key" data-cnum="00">00</button>
        <button class="key" data-cnum="0">0</button>
        <button class="key" id="btnConvComma">,</button>
        <button class="key eq" id="btnConvBackCalc">OK</button>
      </div>
    </div>

    <div class="history-drawer" id="historyDrawer">
      <div class="hist-head">
        <div class="hist-title">Riwayat Hitungan</div>
        <div class="hist-actions">
          <button class="hist-btn" id="btnClearHist">Hapus</button>
          <button class="hist-btn" id="btnCloseHist">Tutup</button>
        </div>
      </div>
      <div class="hist-list" id="histList">
        <div class="hist-empty">Belum ada riwayat perhitungan</div>
      </div>
    </div>
  </div>
</div>

<script>
var expr = '';
var justEvaluated = false;
var historyData = [];

var exprLineEl = document.getElementById('exprLine');
var resultLineEl = document.getElementById('resultLine');
var btnClearEl = document.getElementById('btnClear');
var sciRowEl = document.getElementById('sciRow');

function addDotThousands(intStr) {
  var out = '';
  var count = 0;
  for (var i = intStr.length - 1; i >= 0; i--) {
    out = intStr.charAt(i) + out;
    count++;
    if (count === 3 && i > 0) {
      out = '.' + out;
      count = 0;
    }
  }
  return out;
}

function formatDisplayNumber(numStr) {
  if (!numStr || numStr === 'Error') return numStr || '0';
  var parts = String(numStr).split('.');
  var intPart = parts[0];
  var sign = '';
  if (intPart.charAt(0) === '-') {
    sign = '-';
    intPart = intPart.slice(1);
  }
  var formattedInt = addDotThousands(intPart);
  return sign + formattedInt + (parts.length > 1 ? ',' + parts[1] : '');
}

function formatExpression(raw) {
  if (!raw) return '';
  var out = '';
  for (var i = 0; i < raw.length; i++) {
    var ch = raw.charAt(i);
    if (ch === '*') out += '×';
    else if (ch === '/') out += '÷';
    else if (ch === '-') out += '−';
    else if (ch === '.') out += ',';
    else out += ch;
  }
  return out;
}

function adjustFontSize(text) {
  resultLineEl.classList.remove('mid', 'small');
  if (text.length > 12) resultLineEl.classList.add('small');
  else if (text.length > 8) resultLineEl.classList.add('mid');
}

function isDigitChar(ch) {
  return ch >= '0' && ch <= '9';
}

function isOpChar(ch) {
  return ch === '+' || ch === '-' || ch === '*' || ch === '/';
}

function evaluateMathString(rawExpr) {
  if (!rawExpr) return '0';

  var s = '';
  for (var i = 0; i < rawExpr.length; i++) {
    var ch = rawExpr.charAt(i);
    if (ch === '×') s += '*';
    else if (ch === '÷') s += '/';
    else if (ch === '−') s += '-';
    else if (ch === ',') s += '.';
    else if (isDigitChar(ch) || ch === '.' || ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '(' || ch === ')' || ch === '%') {
      s += ch;
    }
  }

  while (s.length > 0 && (isOpChar(s.charAt(s.length - 1)) || s.charAt(s.length - 1) === '.')) {
    s = s.slice(0, -1);
  }
  if (!s) return '0';

  var tokens = [];
  var idx = 0;
  while (idx < s.length) {
    var c = s.charAt(idx);
    if (isDigitChar(c) || c === '.') {
      var numBuf = '';
      var dotUsed = false;
      while (idx < s.length) {
        var nc = s.charAt(idx);
        if (isDigitChar(nc)) {
          numBuf += nc;
          idx++;
        } else if (nc === '.' && !dotUsed) {
          dotUsed = true;
          numBuf += nc;
          idx++;
        } else {
          break;
        }
      }
      if (numBuf === '.' || numBuf === '') return 'Error';
      var valNum = parseFloat(numBuf);
      if (isNaN(valNum)) return 'Error';
      if (idx < s.length && s.charAt(idx) === '%') {
        valNum = valNum / 100;
        idx++;
      }
      tokens.push({ type: 'num', value: valNum });
    } else if (c === '(' || c === ')') {
      tokens.push({ type: c });
      idx++;
    } else if (isOpChar(c)) {
      var prev = tokens.length > 0 ? tokens[tokens.length - 1] : null;
      var isUnaryMinus = (c === '-') && (!prev || prev.type === 'op' || prev.type === '(');
      if (isUnaryMinus) {
        tokens.push({ type: 'num', value: 0 });
        tokens.push({ type: 'op', value: '-' });
      } else {
        if (!prev || (prev.type !== 'num' && prev.type !== ')')) {
          return 'Error';
        }
        tokens.push({ type: 'op', value: c });
      }
      idx++;
    } else if (c === '%') {
      var prevTok = tokens.length > 0 ? tokens[tokens.length - 1] : null;
      if (prevTok && prevTok.type === 'num') {
        prevTok.value = prevTok.value / 100;
      }
      idx++;
    } else {
      idx++;
    }
  }

  if (tokens.length === 0) return '0';

  var output = [];
  var opStack = [];
  function prec(op) {
    return (op === '*' || op === '/') ? 2 : 1;
  }

  for (var t = 0; t < tokens.length; t++) {
    var tok = tokens[t];
    if (tok.type === 'num') {
      output.push(tok);
    } else if (tok.type === 'op') {
      while (
        opStack.length > 0 &&
        opStack[opStack.length - 1].type === 'op' &&
        prec(opStack[opStack.length - 1].value) >= prec(tok.value)
      ) {
        output.push(opStack.pop());
      }
      opStack.push(tok);
    } else if (tok.type === '(') {
      opStack.push(tok);
    } else if (tok.type === ')') {
      var foundOpen = false;
      while (opStack.length > 0) {
        var popped = opStack.pop();
        if (popped.type === '(') {
          foundOpen = true;
          break;
        }
        output.push(popped);
      }
      if (!foundOpen) return 'Error';
    }
  }

  while (opStack.length > 0) {
    var rem = opStack.pop();
    if (rem.type === '(') return 'Error';
    output.push(rem);
  }

  var stack = [];
  for (var r = 0; r < output.length; r++) {
    var item = output[r];
    if (item.type === 'num') {
      stack.push(item.value);
    } else if (item.type === 'op') {
      if (stack.length < 2) return 'Error';
      var b = stack.pop();
      var a = stack.pop();
      var res = 0;
      if (item.value === '+') res = a + b;
      else if (item.value === '-') res = a - b;
      else if (item.value === '*') res = a * b;
      else if (item.value === '/') {
        if (b === 0) return 'Error';
        res = a / b;
      }
      if (!isFinite(res) || isNaN(res)) return 'Error';
      stack.push(res);
    }
  }

  if (stack.length !== 1) return 'Error';
  var finalVal = Math.round(stack[0] * 1000000000) / 1000000000;
  return String(finalVal);
}

// Saat mengetik (belum tekan =): hasil TIDAK langsung muncul, hanya menampilkan ekspresi yang diketik
function updateDisplay() {
  btnClearEl.textContent = expr.length > 0 ? 'C' : 'AC';
  if (!expr) {
    exprLineEl.textContent = '';
    resultLineEl.textContent = '0';
    adjustFontSize('0');
    return;
  }

  if (justEvaluated) {
    var formattedRes = formatDisplayNumber(expr);
    resultLineEl.textContent = formattedRes;
    adjustFontSize(formattedRes);
  } else {
    exprLineEl.textContent = '';
    var shownTyping = formatExpression(expr);
    resultLineEl.textContent = shownTyping;
    adjustFontSize(shownTyping);
  }
}

function appendNumber(digit) {
  if (justEvaluated) {
    expr = '';
    exprLineEl.textContent = '';
    justEvaluated = false;
  }
  if (expr === '0' && digit === '0') return;
  if (expr === '0' && digit !== '.') {
    expr = digit;
  } else {
    expr += digit;
  }
  updateDisplay();
}

function appendOperator(op) {
  if (expr === 'Error') expr = '';
  if (justEvaluated) {
    justEvaluated = false;
  }
  if (!expr) {
    if (op === '-') {
      expr = '-';
      updateDisplay();
    }
    return;
  }
  var last = expr.charAt(expr.length - 1);
  if (last === '+' || last === '-' || last === '×' || last === '÷' || last === '.') {
    expr = expr.slice(0, -1) + op;
  } else {
    expr += op;
  }
  updateDisplay();
}

function appendComma() {
  if (justEvaluated) {
    expr = '0';
    exprLineEl.textContent = '';
    justEvaluated = false;
  }
  var i = expr.length - 1;
  while (i >= 0) {
    var ch = expr.charAt(i);
    if (ch === '.') return;
    if (!isDigitChar(ch)) break;
    i--;
  }
  if (!expr || !isDigitChar(expr.charAt(expr.length - 1))) {
    expr += '0.';
  } else {
    expr += '.';
  }
  updateDisplay();
}

document.querySelectorAll('[data-num]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    appendNumber(btn.getAttribute('data-num'));
  });
});

document.querySelectorAll('[data-op]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    appendOperator(btn.getAttribute('data-op'));
  });
});

document.getElementById('btnComma').addEventListener('click', appendComma);

btnClearEl.addEventListener('click', function() {
  expr = '';
  justEvaluated = false;
  exprLineEl.textContent = '';
  updateDisplay();
});

document.getElementById('btnBack').addEventListener('click', function() {
  if (justEvaluated) {
    justEvaluated = false;
  }
  if (expr.length > 0) {
    expr = expr.slice(0, -1);
    updateDisplay();
  }
});

// Hasil baru dihitung dan ditampilkan setelah tombol = ditekan
document.getElementById('btnEqual').addEventListener('click', function() {
  if (!expr || justEvaluated) return;
  var rawEval = evaluateMathString(expr);
  var prettyExpr = formatExpression(expr);
  exprLineEl.textContent = prettyExpr;
  if (rawEval !== 'Error') {
    historyData.unshift({ exp: prettyExpr, res: formatDisplayNumber(rawEval), raw: rawEval });
    if (historyData.length > 20) historyData.pop();
    renderHistory();
  }
  expr = rawEval === 'Error' ? '' : rawEval;
  justEvaluated = true;
  resultLineEl.textContent = rawEval === 'Error' ? 'Error' : formatDisplayNumber(rawEval);
  adjustFontSize(resultLineEl.textContent);
  btnClearEl.textContent = 'AC';
});

function toggleSci() {
  sciRowEl.classList.toggle('show');
}
document.getElementById('btnSwitchMode').addEventListener('click', toggleSci);
document.getElementById('btnToggleSciTop').addEventListener('click', toggleSci);

document.querySelectorAll('[data-sci]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    var action = btn.getAttribute('data-sci');
    if (action === '(' || action === ')') {
      if (justEvaluated) { expr = ''; justEvaluated = false; }
      expr += action;
      updateDisplay();
    } else if (action === 'sqrt') {
      var val = parseFloat(evaluateMathString(expr || '0'));
      if (!isNaN(val) && val >= 0) {
        exprLineEl.textContent = '√(' + formatDisplayNumber(String(val)) + ')';
        expr = String(Math.round(Math.sqrt(val) * 1000000000) / 1000000000);
        justEvaluated = true;
        updateDisplay();
      }
    } else if (action === 'pow') {
      var valPow = parseFloat(evaluateMathString(expr || '0'));
      if (!isNaN(valPow)) {
        exprLineEl.textContent = '(' + formatDisplayNumber(String(valPow)) + ')²';
        expr = String(Math.round(valPow * valPow * 1000000000) / 1000000000);
        justEvaluated = true;
        updateDisplay();
      }
    }
  });
});

var tabCalc = document.getElementById('tabCalc');
var tabConv = document.getElementById('tabConv');
var calcView = document.getElementById('calcView');
var convView = document.getElementById('convView');

tabCalc.addEventListener('click', function() {
  tabCalc.classList.add('active');
  tabConv.classList.remove('active');
  calcView.classList.remove('hidden');
  convView.classList.remove('active');
});

tabConv.addEventListener('click', function() {
  tabConv.classList.add('active');
  tabCalc.classList.remove('active');
  calcView.classList.add('hidden');
  convView.classList.add('active');
  recalcConverter();
});

var convRaw = '1';
var convReversed = false;
var convTypeEl = document.getElementById('convType');
var unitFromEl = document.getElementById('unitFromLabel');
var unitToEl = document.getElementById('unitToLabel');
var convInEl = document.getElementById('convInputVal');
var convOutEl = document.getElementById('convOutputVal');

function recalcConverter() {
  var type = convTypeEl.value;
  var num = parseFloat(convRaw || '0') || 0;
  var out = 0;

  if (type === 'length') {
    unitFromEl.textContent = convReversed ? 'Sentimeter (cm)' : 'Meter (m)';
    unitToEl.textContent = convReversed ? 'Meter (m)' : 'Sentimeter (cm)';
    out = convReversed ? num / 100 : num * 100;
  } else if (type === 'weight') {
    unitFromEl.textContent = convReversed ? 'Gram (g)' : 'Kilogram (kg)';
    unitToEl.textContent = convReversed ? 'Kilogram (kg)' : 'Gram (g)';
    out = convReversed ? num / 1000 : num * 1000;
  } else {
    unitFromEl.textContent = convReversed ? 'Fahrenheit (°F)' : 'Celcius (°C)';
    unitToEl.textContent = convReversed ? 'Celcius (°C)' : 'Fahrenheit (°F)';
    out = convReversed ? (num - 32) * 5 / 9 : (num * 9 / 5) + 32;
  }

  convInEl.textContent = formatDisplayNumber(convRaw || '0');
  var roundedOut = Math.round(out * 10000) / 10000;
  convOutEl.textContent = formatDisplayNumber(String(roundedOut));
}

convTypeEl.addEventListener('change', function() {
  convReversed = false;
  recalcConverter();
});

document.querySelectorAll('[data-cnum]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    var d = btn.getAttribute('data-cnum');
    if (convRaw === '0') convRaw = d === '00' ? '0' : d;
    else if (convRaw.length < 12) convRaw += d;
    recalcConverter();
  });
});

document.getElementById('btnConvComma').addEventListener('click', function() {
  if (convRaw.indexOf('.') === -1) {
    convRaw += '.';
    recalcConverter();
  }
});

document.getElementById('btnConvClear').addEventListener('click', function() {
  convRaw = '0';
  recalcConverter();
});

document.getElementById('btnConvBack').addEventListener('click', function() {
  convRaw = convRaw.length > 1 ? convRaw.slice(0, -1) : '0';
  recalcConverter();
});

document.getElementById('btnConvSwap').addEventListener('click', function() {
  convReversed = !convReversed;
  recalcConverter();
});

document.getElementById('btnConvBackCalc').addEventListener('click', function() {
  tabCalc.click();
});

var historyDrawer = document.getElementById('historyDrawer');
var histListEl = document.getElementById('histList');

function renderHistory() {
  if (historyData.length === 0) {
    histListEl.innerHTML = '<div class="hist-empty">Belum ada riwayat perhitungan</div>';
    return;
  }
  histListEl.innerHTML = historyData.map(function(item, idx) {
    return '<div class="hist-item" data-hidx="' + idx + '">' +
      '<div class="h-exp">' + item.exp + '</div>' +
      '<div class="h-res">= ' + item.res + '</div>' +
    '</div>';
  }).join('');

  histListEl.querySelectorAll('.hist-item').forEach(function(el) {
    el.addEventListener('click', function() {
      var item = historyData[Number(el.getAttribute('data-hidx'))];
      if (item) {
        expr = item.raw;
        justEvaluated = true;
        exprLineEl.textContent = item.exp;
        updateDisplay();
        historyDrawer.classList.remove('open');
      }
    });
  });
}

document.getElementById('btnHistory').addEventListener('click', function() {
  historyDrawer.classList.add('open');
});
document.getElementById('btnCloseHist').addEventListener('click', function() {
  historyDrawer.classList.remove('open');
});
document.getElementById('btnClearHist').addEventListener('click', function() {
  historyData = [];
  renderHistory();
});

updateDisplay();
</script>
</body>`;
}

const handler = async (m, context = {}) => {
	const denn = context.conn || context.denn || this;
	try {
		const html = buildCalculatorHtml();
		const rich = new AIRich(denn);

		const section = {
			view_model: {
				primitive: {
					__typename: 'GenAIaeacdsnwHtmlPrimitive',
					payload: html,
					trusted_sources: [],
				},
				__typename: 'GenAISingleLayoutViewModel',
			},
		};

		const submessage = {
			messageType: 2,
			messageText: 'KALKULATOR',
		};

		rich._addContent(section, submessage);

		await rich.send(m.chat, {
			quoted: m,
		});
	} catch (e) {
		console.error('[Rich Kalkulator Error]', e);
		if (typeof m.reply === 'function') {
			await m.reply(`Gagal menampilkan Kalkulator: ${e.message}`);
		}
	}
};

handler.help = ['kalkulator', 'calc'];
handler.tags = ['rich'];
handler.command = /^(kalkulator|calc|kt)$/i;

module.exports = handler;