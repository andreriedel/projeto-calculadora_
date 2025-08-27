class CalcController {
  constructor() {
    this._displayCalcEl = document.querySelector("#display"); // atributo que armazena os números mostrados no display
    this._displayTimeEl = document.querySelector("#hora"); // atributo que armazena a hora mostrada no display
    this._displayDateEl = document.querySelector("#data"); // atributo que armazena a data mostrada no display
    this._locale = "pt-br"; // atributo que armazena a localidade da aplicação

    this._operation = []; // array que armazena toda a operação da calculadora

    this._lastOperator = ""; // atributo que armazena o último operador para quando usuário apertar o botão igual
    this._lastNumber = ""; // atributo que armazena o último número para quando usuário apertar o botão igual

    this._audio = new Audio("click.mp3");
    this._audioOnOrOff = false; // atributo que armazena se o áudio da calculadora está ligado ou desligado

    this.initialize(); // chama o método que inicializa as configurações do display
    this.initButtonsEvents(); // chama o método que inicializa os eventos dos botões
    this.initKeyboard(); // chama o método que inicializa os eventos de teclado
  }

  /* ------------------------ inicialização e display ----------------------- */

  // método que inicializa as configurações do display
  initialize() {
    this.setDisplayDateTime(); // chama o método que configura a data e a hora do display

    // repete a função a cada 1 segundo, para dar sensação de relógio
    setInterval(() => {
      this.setDisplayDateTime(); // chama o método que configura a data e a hora do display
    }, 1000);

    this.addValueToDisplay(); // chama o método que adiciona o "0" inicial do display
    this.pasteFromClipboard(); // chama método que copia o valor da área de transferência para o display

    document.querySelectorAll(".btn-ac").forEach((btn) => {
      btn.addEventListener("dblclick", (e) => {
        this.toogleAudio();
      });
    });
  }

  // método que configura a data e a hora do display
  setDisplayDateTime() {
    this.displayDate = this.currentDate.toLocaleDateString(this._locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    this.displayTime = this.currentDate.toLocaleTimeString(this._locale);

    /**
     * displayDate: getter e setter que trata a data apresentada no display
     * displayTime: getter e setter que trata a hora apresentada no display
     * currentDate: getter que retorna a data e hora atual
     */
  }

  // método que ativa ou desativa o som
  toogleAudio() {
    this._audioOnOrOff = !this._audioOnOrOff; // alterna o estado do som (ativado ou desativado)
  }

  // método que toca um som toda vez que um botão é clicado
  playAudio() {

    // caso o som esteja ativado
    if (this._audioOnOrOff) {
      this._audio.currentTime = 0; // volta o áudio para 0s, para que sempre o áudio seja executado
      this._audio.play(); // toca o som
    }
  }

  /* ---------------------------- buttons events ---------------------------- */

  // método que inicializa os eventos dos botões
  initButtonsEvents() {
    let buttons = document.querySelectorAll("#buttons > g, #parts > g"); // armazena todos os botões num array

    // percorre um laço de repetição para cada item do array criado. A variável 'btn' representa cada botão
    buttons.forEach((btn) => {

      // chama o método que executa múltiplos eventos
      this.addEventListenerAll(btn, "click drag", () => {
        let btnValue = btn.className.baseVal.replace("btn-", ""); // variável associada a um comando que retira do nome da classe de cada botão apenas a informação do valor do botão

        this.execBtnValue(btnValue); // chama o método que faz a tratativa do conteúdo do botão
      });

      /**
       * click: evento de clique com o mouse
       * drag: evento de clicar e arrastar o mouse
       */

      // chama o método que executa múltiplos eventos
      this.addEventListenerAll(btn, "mouseover mousedown mouseup", () => {
        btn.style.cursor = "pointer"; // função que transforma o cursor do mouse na "mãozinha"
      });

      /**
       * mouseover: evento de passar com o mouse
       * mousedow: evento de clicar com o mouse
       * mouseup: evento de soltar o clique do mouse
       */
    });
  }

  // método que executa múltiplos eventos
  addEventListenerAll(element, events, fn) {

    // percorre um laço de repetição para cada item do array criado. A variável event representa cada um dos eventos a serem executados
    events.split(" ").forEach((event) => {
      element.addEventListener(event, fn, false); // o false serve para não executar dois eventos simuntaneamente
    });
  }

  // método que inicializa os eventos de teclado
  initKeyboard() {
    document.addEventListener("keyup", (e) => {
      this.playAudio(); // chama o método que toca um som toda vez que um botão é clicado

      switch (e.key) {
        case "0":
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
        case "9":
          this.addValue(e.key);
          break;

        case "Escape":
          this.clearAll(); // chama o método que limpa toda a operação
          break;

        case "Backspace":
          this.clearEntry(); // chama o método que limpa a última entrada do array de operação
          break;

        case "+":
        case "-":
        case "/":
        case "*":
        case "%":
          this.addValue(e.key);
          break;

        case ".":
        case ",":
          this.addDot();
          break;

        case "Enter":
        case "=":
          if (this._operation.length > 1) {
            this.calc(); // chama o método de calcular
          }
          break;
        case "c":
          if (e.ctrlKey) this.copyToClipboard(); // chama o método que copia o valor do display para a área de tranferência
          break;
      }
    });
  }

  // método que copia o valor do display para a área de tranferência
  copyToClipboard() {
    let input = document.createElement("input"); // cria um elemento input para poder copiar o conteúdo do display (com o svg isso não é possível)

    input.value = this.displayCalc; // coloca o valor do display dentro do input

    document.body.appendChild(input); // coloca o input no body do documento

    input.select(); // seleciona o conteúdo do input

    document.execCommand("Copy"); // copia o conteúdo selecionado para a área de tranferência

    input.remove(); // remove o input após o valor ser copiado para a área de transferência
  }

  // método que copia o valor da área de transferência para o display
  pasteFromClipboard() {

    // evento que detecta quando alguém cola algo da área de transferência
    document.addEventListener("paste", (e) => {
      let value = parseFloat(e.clipboardData.getData("Text")); // armazena o conteúdo colado em uma variávael

      // apenas adiciona o conteúdo colado se for um número
      if (!isNaN(value)) {
        value = value.toString(); // converte o número para string

        this.addValue(value); // chama o método que adiciona os valores inseridos pelo usuário no array de operações
      }
    });
  }

  /* ------------------------------- operation ------------------------------ */

  // método que recebe os botões clicados e ativa outros métodos
  execBtnValue(value) {
    this.playAudio(); // chama o método que toca um som toda vez que um botão é clicado

    switch (value) {
      case "0":
      case "1":
      case "2":
      case "3":
      case "4":
      case "5":
      case "6":
      case "7":
      case "8":
      case "9":
        this.addValue(value);
        break;

      case "ac":
        this.clearAll(); // chama o método que limpa toda a operação
        break;

      case "ce":
        this.clearEntry(); // chama o método que limpa a última entrada do array de operação
        break;

      case "soma":
        this.addValue("+");
        break;

      case "subtracao":
        this.addValue("-");
        break;

      case "divisao":
        this.addValue("/");
        break;

      case "multiplicacao":
        this.addValue("*");
        break;

      case "porcento":
        this.addValue("%");
        break;

      case "ponto":
        this.addDot();
        break;

      case "igual":
        if (this._operation.length > 1) {
          this.calc(); // chama o método de calcular
        }
        break;

      default:
        this.setError();
        break;
    }
  }

  // método que adiciona os valores inseridos pelo usuário no array de operações
  addValue(value) {

    // bloco caso o valor inserido pelo usuário seja um valor diferente de um número
    if (isNaN(value)) {

      // bloco caso o valor anterior seja um valor diferente de um número
      if (isNaN(this.getLastValue())) {

        // só adiciona um operador caso já haja algum número no array de operação
        if (this._operation.length > 0) {
          this.setLastValue(value); // troca o operador anterior pelo operador atual
        }
      } else { // bloco caso o valor anterior seja um número

        this.pushValue(value); // chama o método para realizar o push no array de operação
        this.addValueToDisplay(); // chama o método que exibe os números no display
      }
    } else { // bloco caso o valor inserido pelo usuário seja um número

      // bloco caso o valor anterior seja um valor diferente de um número
      if (isNaN(this.getLastValue())) {
        this.pushValue(value); // chama o método para realizar o push no array de operação
        this.addValueToDisplay(); // chama o método que exibe os números no display

        // bloco caso o valor anterior seja um número
      } else if (!(this.getLastValue() == "0" && value == "0")) {
        let newValue = this.getLastValue() + value; // concatena os números
        this.setLastValue(newValue); // troca o último index do array por um valor com números concatenados
        this.addValueToDisplay(); // chama o método que exibe os números no display
      }
    }
  }

  // método que exibe os números no display
  addValueToDisplay() {
    let lastNumberAdded = this.getLastNumberOrOperator(false); // variável que armazena o último número do array de operação para poder exibi-lo no display

    if (this._operation.length <= 0) {
      lastNumberAdded = 0; // caso o array esteja vazio, a calculadora exibirá 0
    }

    this.displayCalc = lastNumberAdded; // mostra o último número no display
  }

  addDot() {
    let lastValue = this.getLastValue(); // armazena o último valor da operação numa variável

    if (!isNaN(lastValue) && lastValue.split("").indexOf(".") > -1) return; // verifica se o número já possui um ponto. Caso sim, sai do método

    // condição caso esteja apertando o ponto após um operador ou caso seja o primeiro botão apertado na calculadora
    if (this.isOperator(lastValue) || !lastValue) {
      this.pushValue("0."); // adiciona um valor ao array de operação
    } else {
      let newValue = lastValue + ".";
      this.setLastValue(newValue);
    }

    this.addValueToDisplay();
    console.log(this._operation);
  }

  /* ----------------------------- calc methods ----------------------------- */

  // método que realiza o cálculo parcial ou final da calculadora e também o cálculo de porcentagem
  calc() {
    this._lastOperator = this.getLastNumberOrOperator(); // armazena o último operador da operação (mesmo que ele não esteja no último index do array)

    // faz o cálculo se o tamanho do array for maior que 3
    if (this._operation.length > 3) {
      this._operation.pop(); // retira o último operador inserido pelo usuário (no qual já foi armazenado em um atributo)
      this._lastNumber = this.getResult(); // armazena o resultado da operação no atributo
    } else if (this._operation.length == 3) {
      this._lastNumber = this.getLastValue(); // armazena o último número digitado pelo usuário no atributo
    }

    if (this._operation.length < 3) {
      let firstValue = this._operation[0]; // armazena o primeiro número do array em uma variável

      // caso o usuário tem digitado apenas dois valores e apertado o botão igual
      if (!this._lastNumber) {
        this._lastNumber = firstValue;
      }

      this._operation = [firstValue, this._lastOperator, this._lastNumber]; // refaz o array de operação
    }

    let result = this.getResult();

    if (this._lastOperator == "%") {
      result = parseFloat(result) / 100; // divide o valor da variável por 100
      result = result.toString(); // volta a variável para string
      this._operation = []; // limpa o array de operação
      this._operation = [result]; // insere novamente no array de operação o resultado do cálculo
    } else {
      this._operation = [result, this._lastOperator]; // insere no array de operação o resultado e o último operador inserido pelo usuário
    }

    this.addValueToDisplay();
    console.log(this._operation);
  }

  // método que retorna o resultado parcial ou final da operação
  getResult() {
    try {
      return eval(this._operation.join("")).toString();
    } catch (e) {
      this.setError();
    }

    // faz o cálculo e armazena numa variável
    /**
     * eval: executa um código JS contido em uma string
     * join: junta os elementos do array
     */
  }

  /* --------------------------- auxiliar methods --------------------------- */

  // true: retorna operador
  // false: retorna número
  // método que retorna o último número ou o último operador (depende do parâmetro)
  getLastNumberOrOperator(isOperator = true) {
    let lastValue; // variável que armazena um item do array de operação

    // percorre um laço de repetição para encontrar um item do array de operação
    for (let i = this._operation.length - 1; i >= 0; i--) {

      // condição para encontrar se é um número ou operador
      if (this.isOperator(this._operation[i]) == isOperator) {
        lastValue = this._operation[i]; // armazena um item do array de operação
        break; // para a execução do for
      }
    }

    if (!lastValue) {
      lastValue = isOperator ? this._lastOperator : this._lastNumber;
      /**
       * o if ternário é uma forma reduzida do if
       * ele serve para atribuir um novo valor a uma variável ou atributo
       * o "?" representa caso a condição seja verdadeira
       * o ":" representa caso a condição seja falsa
       */
    }

    return lastValue;
  }

  //  método que retorna o último valor inserido pelo usuário
  getLastValue() {
    return this._operation[this._operation.length - 1];
  }

  //  método que troca o valor do último index do array
  setLastValue(value) {
    this._operation[this._operation.length - 1] = value; // insere o novo valor no último index do array de operação
    console.log(this._operation);
  }

  // método para realizar o push no array de operação e chamar o método que faz o cálculo parcial
  pushValue(value) {
    this._operation.push(value); // o método push adiciona um item após o último index do array
    console.log(this._operation);

    if (this._operation.length > 3) {
      this.calc(); // chama o método que realiza o cálculo parcial ou final da calculadora
    }
  }

  isOperator(value) {
    return ["+", "-", "*", "/", "%"].indexOf(value) > -1; // verifica se o valor está presente dentro do array contendo operadores
  }

  // método que exibe mensagem de erro no display
  setError() {
    this._operation = []; // limpa o array de operação
    this.displayCalc = "error"; // exibe a mensagem de erro
    setTimeout(() => {
      this.addValueToDisplay(); // volta a calculadora ao estado original após 1 segundo
    }, 1000);
  }

  /* ----------------------------- clear methods ---------------------------- */

  // método que limpa toda a operação
  clearAll() {
    this._operation = []; // limpa o array da operação
    this.addValueToDisplay(); // chama o método que exibe os números no display
    this._lastOperator = "";
    this._lastNumber = "";
    console.log(this._operation);
  }

  // método que limpa a última entrada do array de operação
  clearEntry() {
    this._operation.pop();
    this.addValueToDisplay(); // chama o método que exibe os números no display
    console.log(this._operation);
  }

  /* -------------------------------- getters ------------------------------- */

  // getter que retorna o conteúdo mostrado no display
  get displayCalc() {
    return this._displayCalcEl.innerHTML;
  }

  // getter que retorna a hora mostrada no display
  get displayTime() {
    return this._displayTimeEl.innerHTML;
  }

  // getter que retorna a data mostrada no display
  get displayDate() {
    return this._displayDateEl.innerHTML;
  }

  // getter que retorna a data e hora atual a partir da instância da classe Date
  get currentDate() {
    return new Date();
  }
  // obs.: no setter for this

  /* -------------------------------- setters ------------------------------- */

  // setter que configura o conteúdo mostrado no display
  set displayCalc(value) {

    // restringe a exibição do display à 10 números
    if (value.length > 10) {
      this.setError(); // chama o método que exibe a mensagem de erro
      return false;
    }

    this._displayCalcEl.innerHTML = value;
  }

  // setter que configura a hora mostrada no display
  set displayTime(value) {
    this._displayTimeEl.innerHTML = value;
  }

  // setter que configura a data mostrada no display
  set displayDate(value) {
    this._displayDateEl.innerHTML = value;
  }
}
