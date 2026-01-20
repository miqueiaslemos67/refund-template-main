// Seleciona os elementos do DOM / // Obtendo os dados do formulário
const form = document.querySelector("form");
const amountInput = document.getElementById("amount");
const expense = document.getElementById("expense");
const category = document.getElementById("category");

// Seleciona o input de valor da despesa
const expenseList = document.querySelector("ul");
const expenseTotal = document.querySelector("aside header h2");
const expenseQuantity = document.querySelector("aside header p span");

// Função que captura o evento e formata o valor do input conforme o usuário digita
amountInput.oninput = () => {
  // Variável que obtem o valor do input e remove todos os caracteres não numéricos
  let value = amountInput.value;

  // Formata o valor para o padrão monetário brasileiro (/\D/g, '') = D de "não dígito", G de "global"
  value = value.replace(/\D/g, "");

  // Converte para o formato monetário, dividindo por 100 para considerar os centavos.
  value = (value / 100).toFixed(2) + "";

  // Adiciona a vírgula para os centavos e pontos para os milhares
  value = value.replace(".", ",");

  // Adiciona pontos para os milhares, se necessário
  value = value.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");

  // Atualiza o valor do input formatado, mantendo o cursor no final.
  amountInput.value = formatCurrencyBRL(value);
};

// Função para formatar o valor como moeda brasileira
function formatCurrencyBRL(value) {
  // Formata o valor no padrão BRL
  value = value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  // Retorna o valor formatado
  return value;
}

// Evento para capturar o envio do formulário
form.onsubmit = (event) => {
  // Previne o commportamento padrão de recarregar a página
  event.preventDefault();

  // Criando um objeto com os detalhes na nova despesa.
  const newExpense = {
    id: new Date().getTime(),
    expense: expense.value,
    category_id: category.value,
    category_name: category.options[category.selectedIndex].text,
    amount: amount.value,
    created_at: new Date(),
  };
  expenseAdd(newExpense);
};

// Função para adicionar a nova despesa na lista
function expenseAdd(newExpense) {
  try {
    // Criar o elementos para adicionar a nova despesa na lista
    const expenseItem = document.createElement("li");
    expenseItem.classList.add("expense");

    // Cria o ícone da despesa com base na categoria selecionada
    const expenseIcon = document.createElement("img");
    expenseIcon.setAttribute("src", `img/${newExpense.category_id}.svg`);
    expenseIcon.setAttribute("alt", newExpense.category_name);

    // Adiciona as informações da despesa ao item da lista
    const expenseInfo = document.createElement("div");
    expenseInfo.classList.add("expense-info");

    // Cria o nome da despesa
    const expenseName = document.createElement("strong");
    expenseName.textContent = newExpense.expense;

    // Cria a categoria da despesa
    const expenseCategory = document.createElement("span");
    expenseCategory.textContent = newExpense.category_name;

    // Adiciona o nome e a categoria ao container (div) de informações
    expenseName.textContent = newExpense.expense;
    expenseInfo.append(expenseName, expenseCategory);

    // Cria o valor da despesa
    const expenseAmount = document.createElement("span");
    expenseAmount.classList.add("expense-amount", "small");
    expenseAmount.innerHTML = `<small>R$</small> ${newExpense.amount
      .toUpperCase()
      .replace("R$", "")}`;

    //  Criando o ícone da despesa com base na categoria selecionada
    const removeIcon = document.createElement("img");
    removeIcon.classList.add("remove-icon");
    // SetAttibute serve para definir atributos em elementos HTML, "src" e "alt" são atributos comuns em tags <img>
    removeIcon.setAttribute("src", "img/remove.svg");
    removeIcon.setAttribute("alt", "Remover despesa");

    // Append adiciona os elementos filhos ao item da despesa, então adiciona os elementos criados ao item da despesa.
    expenseItem.append(expenseIcon, expenseInfo, expenseAmount, removeIcon);

    // Adiciona o item na lista de despesas
    expenseList.append(expenseItem);

    // Atualiza os totais de despesas
    updateTotals();

    // Limpa os campos do formulário após a adição
    clearForm();

    // Limpa os campos do formulário após a adição. Aqui estamos acessando o Evento form.OnSubmit e chamando o método reset() para limpar os campos. Diferente da forma onde o professor cria uma função separada para isso.
    // form.reset();

    // Catcha possíveis erros durante o processo
  } catch (error) {
    alert("Não foi possível adicionar as despesas.");
    console.log(error);
  }
}

// Função Atualiza os totais de despesas.
function updateTotals() {
  // Lógica para atualizar os totais de despesas
  try {
    // Recupera todos os itens (li) da lista (ul).
    const items = expenseList.children;

    // Atualiza a quantidade de despesas exibida da lista.
    expenseQuantity.textContent = `${items.length} ${items.length > 1 ? "despesa" : "despesas"}`;

    // Variavel para armazenar o total das despesas.
    let total = 0;

    // Percorre todos os itens da lista para somar os valores.
    for (let item = 0; item < items.length; item++) {
      // Seleciona o valor da despesa dentro do item atual.
      const itemAmount = items[item].querySelector(".expense-amount");

      // Remove todos os caracteres não numéricos para obter apenas o valor.
      let value = itemAmount.textContent.replace(/[^\d,]/g, "");

      // Substitui a vírgula por ponto para conversão correta.
      value = value.replace(",", ".");

      // Converte o valor para número e ajusta para considerar os centavos.
      value = parseFloat(value);

      // Verifca se o valor é um número válido antes de somar.
      if (isNaN(value)) {
        return alert(
          "Não foi possível calcular o total. Valor inválido encontrado não parece ser um número.",
        );
      }
      // Adiciona o valor ao total acumulado.
      total += Number(value);
    }

    // Formata o total para o padrão monetário brasileiro.
    const symbolBRL = document.createElement("small");
    symbolBRL.textContent = "R$";

    // Formata o valor e remove o R$ que será exibido pela small com um estilo customizado.
    total = formatCurrencyBRL(total).toUpperCase().replace("R$", "");

    // Limpa o conteúdo atual do elemento de total de despesas.
    expenseTotal.innerHTML = "";
    expenseTotal.append(symbolBRL, total);
  } catch (error) {
    console.log("Erro ao atualizar os totais:", error);
  }
}

// Evento para capturar cliques no ícone de remoção das despesas
expenseList.onclick = (event) => {
  // Verifica se o elemento clicado possui a classe 'remove-icon'
  if (event.target.classList.contains("remove-icon")) {
    // Remove o item pai (li) do ícone clicado
    const itemToRemove = event.target.closest(".expense");

    // Remove o item da lista
    itemToRemove.remove();

    // Atualiza os totais após a remoção
    updateTotals();
  }
};

// Função para limpar os campos do formulário
function clearForm() {
  expense.value = "";
  category.selectedIndex = 0;
  amountInput.value = "";

  expense.focus();
}
