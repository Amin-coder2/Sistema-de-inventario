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

    else if (request.url === "/api/inventory")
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


function addProduct(code, name, quantity, category) {

    const cleanCode = code.trim();

    if (
        cleanCode === "" ||
        name.trim() === "" ||
        category.trim() === ""
    ) {
        console.log("Todos los campos son obligatorios");
        return;
    }

    if (quantity < 0) {
        console.log("La cantidad no puede ser negativa");
        return;
    }

    if (inventory.some(product => product.code === cleanCode)) {
        console.log("El codigo ya existe");
        return;
    }

    const newProduct = {
        code: cleanCode,
        name: name.trim(),
        quantity: quantity,
        category: category.trim()
    };

    inventory.push(newProduct);
}


function updateProduct(code, quantity, location, reason) {

    if (quantity < 0) {
        console.log("Es imposible actualizar a una cantidad negativa");
        return;
    }

    const product = inventory.find(
        product => product.code === code
    );

    if (!product) {
        console.log("El producto no existe");
        return;
    }

    const previousQuantity = quantity;

    product.quantity = product.quantity;

    const newQuantity = quantity;

    const movementQuantity = newQuantity - previousQuantity;

    saveInventory();

    registerMovement(
    code,
    "ADJUSTMENT",
    "WAREHOUSE",
    type,
    source,
    location,
    pointOfSale,
    quantity,
    previousQuantity,
    newQuantity,
    reason
    )
}


function removeProduct(code) {

    const index = inventory.findIndex(
        product => product.code === code
    );

    if (index === -1) {
        console.log("El producto no existe");
        return;
    }

    inventory.splice(index, 1);
}


function sellProduct(code, quantity, location, pointOfSale) {

    if (quantity <= 0) {
        console.log("La cantidad debe ser mayor a cero");
        return;
    }

    const product = inventory.find(
        product => product.code === code
    );

    if (!product) {
        console.log("El producto no existe");
        return;
    }

    if (quantity > product.quantity) {
        console.log("No hay suficiente inventario disponible");
        return;
    }

    const previousQuantity = product.quantity;

    product.quantity -= quantity;

    const newQuantity = product.quantity;

    saveInventory();

    registerMovement(
        code,
        "SALE",
        "SALES",
        location,
        pointOfSale,
        -quantity,
        previousQuantity,
        newQuantity,
        "Product sale"
    );
}


function restockProduct(code, quantity, location, reason) {

    if (quantity <= 0) {
        console.log("La cantidad a agregar debe ser mayor a cero");
        return;
    }

    const product = inventory.find(
        product => product.code === code
    );

    if (!product) {
        console.log("El producto no existe");
        return;
    }

    const previousQuantity = product.quantity;

    product.quantity += quantity;

    const newQuantity = product.quantity;
    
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
    reason
);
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
