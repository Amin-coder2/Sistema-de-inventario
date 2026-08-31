const tableBody = document.getElementById("inventoryTableBody");
const addProductForm = document.getElementById("addProductForm");

if (tableBody) {

    fetch("/api/inventory")
        .then(response => response.json())
        .then(data => {

            console.log(data);

            data.forEach(product => {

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

                }

                else if (product.stockStatus === "LOW STOCK") {

                    stockStatusText = "Stock bajo";
                    badge.classList.add("text-bg-warning");

                }

                else {

                    stockStatusText = "Stock normal";
                    badge.classList.add("text-bg-success");

                }


                badge.textContent = stockStatusText;

                stockStatusCell.appendChild(badge);

                row.appendChild(stockStatusCell);


               
                const actionsCell = document.createElement("td");

                const editButton = document.createElement("button");

                editButton.textContent = "Editar";

                editButton.classList.add(
                    "btn",
                    "btn-primary"
                );

                actionsCell.appendChild(editButton);

                row.appendChild(actionsCell);

                console.log(
                    "Button created:",
                    product.code
                );


               
                editButton.addEventListener("click", () => {

                    console.log("Edit button clicked");


                    const newQuantity = prompt(
                        "Ingrese la nueva cantidad",
                        product.quantity
                    );


                    if (newQuantity === null) {
                        return;
                    }


                    const quantity = Number(newQuantity);


                    if (Number.isNaN(quantity)) {

                        console.log(
                            "La cantidad debe ser un numero"
                        );

                        return;
                    }


                    if (quantity < 0) {

                        console.log(
                            "La cantidad no puede ser negativa"
                        );

                        return;
                    }


                    const location = prompt(
                        "Ingrese la ubicación",
                        "Store"
                    );


                    if (location === null) {
                        return;
                    }


                    const reason = prompt(
                        "Ingrese la razón del ajuste"
                    );


                    if (reason === null) {
                        return;
                    }


                    console.log("Sending PUT request");


                    fetch("/api/products", {

                        method: "PUT",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({

                            code: product.code,
                            quantity: quantity,
                            location: location,
                            reason: reason

                        })

                    })

                    .then(response => response.json())

                    .then(data => {

                        console.log(data);

                    });


                    console.log("PUT request sent");

                    console.log(newQuantity);

                    console.log(typeof newQuantity);

                });


                tableBody.appendChild(row);

            });

        });

}

if (addProductForm) {

    addProductForm.addEventListener(
        "submit",
        (event) => {

            event.preventDefault();


            const code =
                document.getElementById(
                    "productCode"
                ).value;


            const name =
                document.getElementById(
                    "productName"
                ).value;


            const quantity =
                Number(
                    document.getElementById(
                        "productQuantity"
                    ).value
                );


            const category =
                document.getElementById(
                    "productCategory"
                ).value;


            const location =
                document.getElementById(
                    "productLocation"
                ).value;


            const reason =
                document.getElementById(
                    "productReason"
                ).value;


            console.log("Sending POST request");


            fetch("/api/products", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    code,
                    name,
                    quantity,
                    category,
                    location,
                    reason

                })

            })

            .then(response => response.json())

            .then(data => {

                console.log(data);

            });

        }
    );

}