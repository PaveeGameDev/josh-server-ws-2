// server.js
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

const clients = {
    controllers: new Set(),
    robots: new Set()
};

wss.on('connection', ws => {
    console.log("New client connected");

    // Wait for the client to identify itself
    ws.once('message', message => {
        const msg = message.toString();

        if (msg === 'controller') {
            clients.controllers.add(ws);
            console.log("Registered as controller");
        } else if (msg === 'robot') {
            clients.robots.add(ws);
            console.log("Registered as robot");

            console.log(clients.controllers)

            // Notify all controllers that a robot is online
            for (let controller of clients.controllers) {
                controller.send("robot online");
                console.log("Robot online sent to " + controller);
            }
            console.log("robot online")
        }

        // Handle subsequent messages
        ws.on('message', message => {
            const text = message.toString();

            if (clients.controllers.has(ws)) {
                // Forward controller commands to all robots
                for (let robot of clients.robots) {
                    robot.send(text);
                }
                console.log(`Controller command forwarded: ${text}`);
            }
        });

        ws.on('close', () => {
            const wasRobot = clients.robots.delete(ws);
            const wasController = clients.controllers.delete(ws);

            console.log("wasController: " + wasController)
            console.log("wasRobot: " + wasRobot)

            // If a robot disconnected, notify all controllers
            if (wasRobot) {
                for (let controller of clients.controllers) {
                    controller.send("robot offline");
                    console.log("Robot offline sent to " + controller);

                }
                console.log("Robot offline");
            }

            if (wasController) {
                console.log("Controller disconnected");
            }
        });
    });
});

console.log("Running web socket on ws://localhost:8080");