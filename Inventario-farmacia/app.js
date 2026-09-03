const fs = require("fs");
const http = require("http");
const { Script } = require("vm");

const server = http.createServer((request, response) => {

    if (request.url === "/") {

        fs.readFile("index.html", "utf8", (error, data) => {

            if (error) {
                response.writeHead(500);
                response.end("Error loading page");
                return;
            }

            response.writeHead(200, {
                "Content-Type": "text/html"
            });

            response.end(data);
        });

    }

    else if (request.url === "/node_modules/bootstrap/dist/css/bootstrap.min.css") {

        fs.readFile(
            "node_modules/bootstrap/dist/css/bootstrap.min.css",
            "utf8",
            (error, data) => {

                if (error) {
                    response.writeHead(500);
                    response.end("Error loading page");
                    return;
                }

                response.writeHead(200, {
                    "Content-Type": "text/css"
                });

                response.end(data);
            }
        );

    }
    else if (request.url === "/app.js") {
        fs.readFile("app.js", "utf8",(error, data) => {
            if(error) {
                response.writeHead(500);
                response.end("Error loading page");
                return;
            }

            response.writeHead(200, {
                "content-type": "application/javascript"
            });

            response.end(data);
        });
    }

    else if (request.url === "/api/inventory" && 
        request.method === "GET"
    )
    {
        fs.readFile("inventory.json", "utf8", (error, data) => {

    if (error) {
        response.writeHead(500);
        response.end("Error loading page");
        return;
    }
   

    const inventory = JSON.parse(data);

    const inventoryWithStatus = inventory.map(product => ({
        ...product,
        stockStatus: getStockStatus(product.quantity)
    }));

    response.writeHead(200, {
        "content-type": "application/json"
    });

    response.end(JSON.stringify(inventoryWithStatus));
});
    }
     else if (
        request.url === "/api/products" &&
        request.method === "PUT"
    ) {
        let body = "";
        request.on("data", chunk => {
            body += chunk;
        });
        request.on("end", () => {
            const data = JSON.parse(body);

            const code = data.code;
            const quantity = data.quantity;
            const location = data.location;
            const reason = data.reason;

           const result = updateProduct(
                code,
                quantity,
                location,
                reason
            );

            response.writeHead(
                result.success ? 200 : 400,
                 {
                "content-type": "application/json"
            }
        );
        response.end(JSON.stringify(result));
        });
    }

    else if (
        request.url === "/api/products" &&
        request.method === "POST"
    ) {
        let body = "";

        request.on("data", chunk => {
            body += chunk;
        });
        request.on("end", () => {
            const data = JSON.parse(body);

            const result = addProduct(
                data.code,
                data.name,
                data.quantity,
                data.category,
                data.location,
                data.reason
            );
            response.writeHead(
                result.success ? 200 : 400,
                {
                    "content-type": "application/json"
                }
            );
            response.end(JSON.stringify(result));
        });
    }
    else if (
        request.url === "/api/products" &&
        request.method === "DELETE"
    ) {
        let body = "";

        request.on("data", chunk => {
            body += chunk;
        });
        request.on("end", () => {
            const data = JSON.parse(body);

            const result = removeProduct(
                data.code,
                data.location,
                data.reason
            );

            response.writeHead(
                result.success ? 200 : 400,
                {
                    "content-type": "application/json"
                }
            );
            response.end(JSON.stringify(result));
        });
    }
    else if (
    request.url === "/api/sales" &&
    request.method === "POST"
) {
    let body = "";

    request.on("data", chunk => {
        body += chunk;
    });

    request.on("end", () => {

        const data = JSON.parse(body);

        const result = sellProduct(
            data.code,
            data.quantity,
            data.location,
            data.pointOfSale,
            data.reason
        );

        response.writeHead(
            result.success ? 200 : 400,
            {
                "content-type": "application/json"
            }
        );

        response.end(JSON.stringify(result));
    });
}
else if (
    request.url === "/api/restock" &&
    request.method === "POST"
) {
    let body = "";

    request.on("data", chunk => {
        body += chunk;
    });

    request.on("end", () => {

        const data = JSON.parse(body);

        const result = restockProduct(
            data.code,
            data.quantity,
            data.location,
            data.reason
        );

        response.writeHead(
            result.success ? 200 : 400,
            {
                "content-type": "application/json"
            }
        );

        response.end(JSON.stringify(result));
    });
}
else if (
    request.url === "/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js"
){
    fs.readFile(
        "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js", "utf8", (error, data) => {
            if (error) {
                response.writeHead(500);
                response.end("Error loading Bootstrap");
                return;
            }
            response.writeHead(200, {
                "content-type": "application/javascript"
            });
            response.end(data);
        }
    );
}
    else if (request.url === "/script.js") {
        fs.readFile("script.js", "utf8", (error, data) => {
            if(error) {
                response.writeHead(500); 
                response.end("Error loading script");
                return;
            }

            response.writeHead(200, {
                "content-type": "application/javascript"
            });
            response.end(data);
        });
    }
    else if (request.url === "/addProduct.html") {
    fs.readFile("addProduct.html", "utf8", (error, data) => {

        if (error) {
            response.writeHead(500);
            response.end("Error loading page");
            return;
        }

        response.writeHead(200, {
            "content-type": "text/html"
        });

        response.end(data);
    });
}

    else {
        response.writeHead(404);
        response.end("Not found");
    }

});



server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});

const inventory = JSON.parse(
    fs.readFileSync("inventory.json", "utf8")
);

const movements = JSON.parse(
    fs.readFileSync("movements.json", "utf8")
);


function saveInventory() {
    const data = JSON.stringify(inventory);
    fs.writeFileSync("inventory.json", data);
}


function saveMovements() {
    const data = JSON.stringify(movements);
    fs.writeFileSync("movements.json", data);
}


function addProduct(code, name, quantity, category, location, reason) {
if (!code || code.trim() === "") {
    return {
        success: false,
        message: "El codigo es obligatorio"
    };
}

if (!name || name.trim() === "") {
    return {
        success: false,
        message: "El nombre es obligatorio"
    };
}

if (typeof quantity !== "number" || Number.isNaN(quantity)) {
    return {
        success: false,
        message: "La cantidad debe ser un numero"

    };
}

if(quantity < 0) {
    return {
        success: false,
        message: "La cantidad no puede ser negativa"
    };
}

if (!category || category.trim() === "") {
    return {
        success: false,
        message: "La categoria es obligatoria"
    }
}
if (!reason || reason.trim() === "") {
    return {
        success: false,
        message: "La razon es obligatoria"
    };
}

    const cleanCode = code.trim();
if (inventory.some(product => product.code === cleanCode)) {
    return {
        success: false,
        message: "EL codigo ya existe"
    };
}
    const newProduct = {
        code: cleanCode,
        name: name.trim(),
        quantity,
        category: category.trim()
    };

    inventory.push(newProduct);

    saveInventory();

    registerMovement(
        cleanCode,
        "ADD",
        "WAREHOUSE",
        location.trim(),
        null,
        quantity,
        0,
        quantity,
        reason.trim()
    );

    return {
        success: true,
        message: "Product added successfully",
        product: newProduct
    };
}


function updateProduct(code, quantity, location, reason) {

    if(typeof quantity !== "number" || Number.isNaN(quantity)) {
        console.log("La cantidad debe ser un numero");
        return {
            success: false,
            message: "La cantidad debe ser un numero"
        };
    }
    
    if (quantity < 0) {
        console.log("Es imposible actualizar a una cantidad negativa");
        return {
            success: false,
            message: "Es imposible actualizar a una cantidad negativa"
        };
    }

      const validLocations = [
        "Warehouse",
        "Store"
    ];

    if(!validLocations.includes(location)) {
        console.log("La ubicacion no es valida");
        return {
            success: false,
            message: "La ubicacion no es valida"
        };
    }

    if(!reason || reason.trim() === "") {
        console.log("La razon del ajuste es obligatoria")
        return {
            success: false,
            message: "La razon del ajuste es obligatoria"
        };
    }

    const product = inventory.find(
        product => product.code === code
    );

    if (!product) {
        console.log("El producto no existe");
        return {
            success: false,
            message:"El producto no existe"
        };
    }
  


    const previousQuantity = product.quantity;

    product.quantity = quantity;

    const newQuantity = product.quantity;

    const movementQuantity = newQuantity - previousQuantity;

    saveInventory();

    registerMovement(
    code,
    "ADJUSTMENT",
    "WAREHOUSE",
    location,
    null,
    movementQuantity,
    previousQuantity,
    newQuantity,
    reason
    )

    return {
        success: true,
        message: "Product updated successfully",
        product: product
    };
}


function removeProduct(code, location, reason) {

    if (!code || code.trim() === "") {
        return {
            success: false,
            message: "El código es obligatorio"
        };
    }

    if (!location || location.trim() === "") {
        return {
            success: false,
            message: "La ubicación es obligatoria"
        };
    }

    if (!reason || reason.trim() === "") {
        return {
            success: false,
            message: "La razón es obligatoria"
        };
    }

    const cleanCode = code.trim();

    const index = inventory.findIndex(
        product => product.code === cleanCode
    );

    if (index === -1) {
        return {
            success: false,
            message: "El producto no existe"
        };
    }

    const product = inventory[index];

    const previousQuantity = product.quantity;
    const newQuantity = 0;
    const movementQuantity = -previousQuantity;

    registerMovement(
        cleanCode,
        "REMOVE",
        "WAREHOUSE",
        location.trim(),
        null,
        movementQuantity,
        previousQuantity,
        newQuantity,
        reason.trim()
    );

    inventory.splice(index, 1);

    saveInventory();

    return {
        success: true,
        message: "Product removed successfully",
        product
    };
}


function sellProduct(code, quantity, location, pointOfSale, reason) {

    if (!code || code.trim() === "") {
        return {
            success: false,
            message: "El código es obligatorio"
        };
    }

    if (typeof quantity !== "number" || Number.isNaN(quantity)) {
        return {
            success: false,
            message: "La cantidad debe ser un número"
        };
    }

    if (quantity <= 0) {
        return {
            success: false,
            message: "La cantidad a vender debe ser mayor a cero"
        };
    }

    if (!location || location.trim() === "") {
        return {
            success: false,
            message: "La ubicación es obligatoria"
        };
    }

    if (!pointOfSale || pointOfSale.trim() === "") {
        return {
            success: false,
            message: "El punto de venta es obligatorio"
        };
    }

    if (!reason || reason.trim() === "") {
        return {
            success: false,
            message: "La razón es obligatoria"
        };
    }

    const cleanCode = code.trim();

    const product = inventory.find(
        product => product.code === cleanCode
    );

    if (!product) {
        return {
            success: false,
            message: "El producto no existe"
        };
    }

    if (quantity > product.quantity) {
        return {
            success: false,
            message: "No hay suficiente inventario disponible"
        };
    }

    const previousQuantity = product.quantity;

    product.quantity -= quantity;

    const newQuantity = product.quantity;

    const movementQuantity = -quantity;

    saveInventory();

    registerMovement(
        cleanCode,
        "SALE",
        "SALES",
        location.trim(),
        pointOfSale.trim(),
        movementQuantity,
        previousQuantity,
        newQuantity,
        reason.trim()
    );

    return {
        success: true,
        message: "Product sold successfully",
        product
    };
}


function restockProduct(code, quantity, location, reason) {

    if(!code || code.trim() === "")
    {
        return {
            success: false,
            message: "El codigo es obligatorio"
        };
    }

    if(typeof quantity !== "number" || Number.isNaN(quantity)) {
        return {
            success: false,
            message: "La cantidad debe ser un numero"
        };
    }

    if(quantity <= 0) {
        return {
            success: false,
            message: "la cantidad a agregar debe ser mayor a cero"
        };
    }

    if(!location || location.trim() === "")
    {
        return {
            success: false,
            message: "La ubicacion es obligatoria"
        };
    }
    if (!reason || reason.trim() === "") {
    return {
        success: false,
        message: "La razón es obligatoria"
    };
}

    const cleanCode = code.trim();
    const product = inventory.find(
        product => product.code === cleanCode
    );
    
    
   
    if (!product) {
        return {
            success: false,
            message: "El producto no existe"
        };
    }

    const previousQuantity = product.quantity;

    product.quantity += quantity;

    const newQuantity = product.quantity;
    const movementQuantity = quantity;
    
    saveInventory();

    registerMovement(
    code,
    "RESTOCK",
    "WAREHOUSE",
    location,
    null,
    quantity,
    previousQuantity,
    newQuantity,
    reason.trim()
);
return {
    success: true,
    message: "Product restocked succesfully",
    product
};
}


function showInventory() {

    inventory.forEach(product => {
        console.log(
            `${product.code} | ${product.name} | ${product.quantity} | ${product.category} | ${getStockStatus(product.quantity)}`
        );
    });
}


function getStockStatus(quantity) {

    if (quantity === 0) {
        return "AGOTDADO";
    }

    if (quantity <= 3) {
        return "STOCK BAJO";
    }

    return "NORMAL STOCK";
}


function getLowStock() {

    return inventory.filter(
        product => product.quantity <= 3
    );
}


function registerMovement(
    code,
    type,
    source,
    location,
    pointOfSale,
    quantity,
    previousQuantity,
    newQuantity,
    reason
) {

    const now = new Date();

    const day = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    const formattedDay = String(day).padStart(2, "0");
    const formattedMonth = String(month).padStart(2, "0");
    const formattedHours = String(hours).padStart(2, "0");
    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(seconds).padStart(2, "0");

    const date = `${formattedDay}/${formattedMonth}/${year} ${formattedHours}:${formattedMinutes}:${formattedSeconds}`;

    const movement = {
        date,
        code,
        type,
        source,
        location,
        pointOfSale,
        quantity,
        previousQuantity,
        newQuantity,
        reason
    };

    movements.push(movement);

    saveMovements();
}
