(function(){
    const display = document.getElementById('result');
    const history = document.getElementById('history');
    const buttons = document.querySelectorAll('button');

    let expr = '';
    let lastWasOp = false;

    function render(){
    display.textContent = expr || '0';
    history.textContent = '';
    }

    function safeAppend(val){
    // prevent two operators in a row (except percent and decimal behavior)
    const ops = ['+','-','×','÷','^'];
    if(ops.includes(val)){
        if(!expr) return;
        if(ops.includes(expr.slice(-1))){
        // replace last operator with new one
        expr = expr.slice(0,-1) + val;
        lastWasOp = true;
        render();
        return;
        }
        lastWasOp = true;
    } else if(val === '%'){
        // allow percent after a number
        if(!expr || ops.includes(expr.slice(-1))) return;
        lastWasOp = false;
    } else if(val === '.'){
        // prevent multiple decimals in current number
        const parts = expr.split(/[^0-9.]/);
        const cur = parts[parts.length-1];
        if(cur.includes('.')) return;
        lastWasOp = false;
    } else {
        lastWasOp = false;
    }
    expr += val;
    render();
    }

    function clearOne(){
    expr = expr.slice(0,-1);
    render();
    }

    function clearAll(){
    expr = '';
    render();
    }

    function compute(){
    if(!expr) return;
    // Convert calculator symbols to JS-friendly expression
    let jsExpr = expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/\^/g,'**');
    // Convert percentages like 50% -> (50/100)
    jsExpr = jsExpr.replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');
    // Remove trailing operator
    jsExpr = jsExpr.replace(/[+\-*/**^]$/,'');

    try{
        // Evaluate safely using Function constructor
        const result = Function('return (' + jsExpr + ')')();
        expr = String(result);
        render();
    }catch(e){
        display.textContent = 'Error';
    }
    }

    buttons.forEach(btn=>{
    const val = btn.getAttribute('data-value');
    const action = btn.getAttribute('data-action');

    btn.addEventListener('click', ()=>{
        if(action==='clear-one') return clearOne();
        if(action==='clear-all') return clearAll();
        if(action==='equals') return compute();
        if(val) return safeAppend(val);
    });
    });

    // keyboard support
    window.addEventListener('keydown',(e)=>{
    const key = e.key;
    if(/[0-9]/.test(key)) safeAppend(key);
    else if(key === 'Enter') compute();
    else if(key === 'Backspace') clearOne();
    else if(key === 'Escape') clearAll();
    else if(key === '.') safeAppend('.');
    else if(key === '+') safeAppend('+');
    else if(key === '-') safeAppend('-');
    else if(key === '*') safeAppend('×');
    else if(key === '/') safeAppend('÷');
    else if(key === '%') safeAppend('%');
    else if(key === '^') safeAppend('^');
    });

    // initial render
    render();
})();