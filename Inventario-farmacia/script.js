const tableBody = document.getElementById("inventoryTableBody");

fetch("/api/inventory")
  .then((response) => response.json())
  .then((data) => {
    console.log(data);

    data.forEach((product) => {
      const row = document.createElement("tr");

      const codeCell = document.createElement("td");
      codeCell.textContent = product.code;

      row.appendChild(codeCell);

      const nameCell = document.createElement("td");
      nameCell.textContent = product.name;
      row.appendChild(nameCell);

      const quantityCell = document.createElement("td");
      quantityCell.textContent = product.quantity;

      row.appendChild(quantityCell);

      const categoryCell = document.createElement("td");
      categoryCell.textContent = product.category;
      row.appendChild(categoryCell);

      const stockStatusCell = document.createElement("td");

      const badge = document.createElement("span");

      badge.classList.add("badge");

      let stockStatusText;

      if (product.stockStatus === "OUT OF STOCK") {
        stockStatusText = "Agotado";
        badge.classList.add("text-bg-danger");
      } else if (product.stockStatus === "LOW STOCK") {
        stockStatusText = "Stock bajo";
        badge.classList.add("text-bg-warning");
      } else {
        stockStatusText = "Stock normal";
        badge.classList.add("text-bg-success");
      }

      badge.textContent = stockStatusText;

      stockStatusCell.appendChild(badge);

      row.appendChild(stockStatusCell);

      const actionsCell = document.createElement("td");
      const editButton = document.createElement("button");
      editButton.textContent = "Editar";
      editButton.classList.add("btn", "btn-primary");
      actionsCell.appendChild(editButton);
      row.appendChild(actionsCell);

      tableBody.appendChild(row);
    });
  });
