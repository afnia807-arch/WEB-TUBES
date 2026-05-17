const display = document.getElementById('current-operation');
const historyList = document.getElementById('history-list');
const buttons = document.querySelectorAll('.btn');

let currentOperation = '0';
let isResultDisplayed = false; 

function formatOperation(operation) {
   
    return operation.replace(/×/g, '*').replace(/÷/g, '/');
}


function adjustFontSize() {
    const maxFontSize = 2.5; 
    const minFontSize = 1.0; 

    display.style.fontSize = maxFontSize + 'em';

    const displayWidth = display.offsetWidth; 
    const textWidth = display.scrollWidth;  

    if (textWidth > displayWidth) {
       
        const scaleFactor = displayWidth / textWidth;
        let newSize = maxFontSize * scaleFactor;

        if (newSize < minFontSize) {
            newSize = minFontSize;
        }
        display.style.fontSize = newSize + 'em';
    } else {

        display.style.fontSize = maxFontSize + 'em'; 
    }

    display.scrollLeft = display.scrollWidth;
}

function updateDisplay() {
    display.textContent = currentOperation;
    adjustFontSize(); 
}

function addToHistory(operation, result) {

    if (historyList.firstElementChild && historyList.firstElementChild.textContent === 'Belum ada perhitungan.') {
        historyList.innerHTML = '';
    }

    const listItem = document.createElement('li');

    const formattedResult = (Number.isInteger(result) || result % 1 === 0) ? result : result.toFixed(5); 

    listItem.innerHTML = `**${operation}** = ${formattedResult}`;
    historyList.prepend(listItem); 
}

buttons.forEach(button => {
    button.addEventListener('click', () => {
        const value = button.dataset.value;
        const action = button.dataset.action;

        if (action === 'clear') {
 
            currentOperation = '0';
            isResultDisplayed = false;
        } else if (action === 'calculate') {
 
            try {

                const operationToEvaluate = formatOperation(currentOperation);
                
                const result = new Function('return ' + operationToEvaluate)();

                if (!isNaN(result) && isFinite(result)) {
                    addToHistory(currentOperation, result);
                    currentOperation = String(result);
                } else {
                    currentOperation = 'Error';
                }
                
                isResultDisplayed = true;

            } catch (e) {
                currentOperation = 'Error';
                isResultDisplayed = true;
            }
        } else {
            
            if (isResultDisplayed) {
                if (button.classList.contains('number') || value === '(') {
                    currentOperation = value;
                } else {
                    currentOperation += value;
                }
                isResultDisplayed = false;
            } else if (currentOperation === '0' && button.classList.contains('number') && value !== '.') {
                currentOperation = value;
            } else {
                currentOperation += value;
            }

            const lastChar = currentOperation[currentOperation.length - 2];
            const isLastCharOperator = lastChar === '+' || lastChar === '-' || lastChar === '×' || lastChar === '÷';
            const isNewValueOperator = value === '+' || value === '-' || value === '×' || value === '÷';

            if (isLastCharOperator && isNewValueOperator) {

                currentOperation = currentOperation.slice(0, -2) + value;
            } 
        }

        updateDisplay();
    });
});

updateDisplay();