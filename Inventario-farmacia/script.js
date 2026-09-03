const tableBody = document.getElementById("inventoryTableBody");
const addProductForm = document.getElementById("addProductForm");
const editProductForm = document.getElementById("editProductForm");
const sellProductForm = document.getElementById("sellProductForm");
const restockProductForm = document.getElementById("restockProductForm");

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
                    "btn-primary",
                    "me-2"
                );

                actionsCell.appendChild(editButton);

                const sellButton = document.createElement("button");
                sellButton.textContent = "Vender";
                sellButton.classList.add("btn", "btn-success");

                actionsCell.appendChild(sellButton);
                row.appendChild(actionsCell);

                console.log(
                    "Button created:",
                    product.code
                );
                const restockButton = document.createElement("button");
                restockButton.textContent = "Reabastecer";
                restockButton.classList.add(
                    "btn", "btn-warning"
                );
                actionsCell.appendChild(restockButton);
                restockButton.addEventListener("click", () => {
                    console.log("Restock button clicked");
                    const restockModalElement = document.getElementById("restockProductModal");
                    const restockModal = new bootstrap.Modal(restockModalElement);
                    document.getElementById("restockProductCode").value = product.code;
                    document.getElementById("restockProductQuantity").value = "";
                    restockModal.show();
                });
                row.appendChild(actionsCell);
                editButton.addEventListener("click", () => {
                    console.log("Edit button clicked");
                    const editModalElement =
                        document.getElementById("editProductModal");
                    const editModal =
                        new bootstrap.Modal(editModalElement);
                    document.getElementById("editProductCode").value =
                        product.code;
                    document.getElementById("editProductQuantity").value =
                        product.quantity;
                    editModal.show();
                });
                tableBody.appendChild(row);

                sellButton.addEventListener("click",() => {
                    console.log("Sell button clicked");

                    const sellModalElement = document.getElementById("sellProductModal");
                    const sellModal = new bootstrap.Modal(sellModalElement);
                    document.getElementById("sellProductCode").value = product.code;

                    document.getElementById("sellProductQuantity").value = "";

                    sellModal.show();
                });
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

if (editProductForm) {
    editProductForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const code = document.getElementById("editProductCode").value;
        const quantity = Number(document.getElementById("editProductQuantity").value);
        const location = document.getElementById("editProductLocation").value;
        const reason = document.getElementById("editProductReason").value;

        if (quantity < 0) {
            alert("La cantidad no puede ser negativa");
            return;
        }
        if (!location) {
            alert("Seleccione una ubicacion");
            return;
        }
        if (!reason.trim()) {
            alert("la razon del ajuste es obligatoria");
            return;
        }

        fetch("/api/products", {
            method: "PUT",
            headers: {
                "content-type": "application/json"
            },
            body: JSON.stringify({
                code,
                quantity,
                location,
                reason
            })
        })
            .then(response => response.json())
            .then(data => {
                console.log(data);
                if (data.success) {
                    alert("Producto actualizado correctamente");
                    window.location.href = "/";
                } else {
                    alert(data.message);
                }
            })
    })
}
if (sellProductForm) {

    sellProductForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const code =
            document.getElementById("sellProductCode").value;

        const quantity =
            Number(
                document.getElementById("sellProductQuantity").value
            );

        const location =
            document.getElementById("sellProductLocation").value;

        const pointOfSale =
            document.getElementById("sellProductPointOfSale").value;

        const reason =
            document.getElementById("sellProductReason").value;


        if (Number.isNaN(quantity) || quantity <= 0) {
            alert("La cantidad debe ser mayor que cero");
            return;
        }

        if (!location) {
            alert("Seleccione una ubicación");
            return;
        }

        if (!pointOfSale.trim()) {
            alert("El punto de venta es obligatorio");
            return;
        }

        if (!reason.trim()) {
            alert("La razón es obligatoria");
            return;
        }


        fetch("/api/sales", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                code,
                quantity,
                location,
                pointOfSale,
                reason
            })

        })

        .then(response => response.json())

        .then(data => {

            console.log(data);

            if (data.success) {

                alert("Venta registrada correctamente");

                sellProductForm.reset();

                window.location.href = "/";

            } else {

                alert(data.message);

            }

        });

    });

}

if (restockProductForm) {
    restockProductForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const code = document.getElementById("restockProductCode").value;
        const quantity = Number(
            document.getElementById("restockProductQuantity").value
        );
        const location = document.getElementById(
            "restockProductLocation"
        ).value;
        const reason = document.getElementById(
            "restockProductReason"
        ).value;

        try {
            const response = await fetch("/api/restock", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    code,
                    quantity,
                    location,
                    reason
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error);
                return;
            }

            alert(data.message);
            window.location.href = "/";
        } catch (error) {
            console.error("Error registering restock:", error);
            alert("Ocurrió un error al registrar el reabastecimiento.");
        }
    });
}