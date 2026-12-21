
const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = 3000;

const server = http.createServer((req, res) => {
    let filePath;

    if (req.url === "/") {
        filePath = path.join(__dirname, "snake-game.html");
    } else if (req.url === "/controller.html") {
        filePath = path.join(__dirname, "public", "controller.html");
    } else {
        res.writeHead(404);
        return res.end("Page not found");
    }

    fs.readFile(filePath, (error, data) => {
        if (error) {
            res.writeHead(404);
            return res.end("File not found");
        }

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(data);
    });
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (socket) => {
    console.log("A device connected!");

    socket.on("message", (message) => {
    const direction = message.toString().toUpperCase();

    console.log("Controller input received:", direction);
        if (!["UP", "DOWN", "LEFT", "RIGHT"].includes(direction)) {
            return;
        }

        wss.clients.forEach((client) => {
            if (
                client !== socket &&
                client.readyState === WebSocket.OPEN
            ) {
                client.send(direction);
            }
        });
    });
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Snake server running on port ${PORT}`);
});
