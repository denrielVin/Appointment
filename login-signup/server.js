const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173", // React app default port
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

// Simulated sensor data
let sensorData = {
    temperature: 25,
    humidity: 60,
    timestamp: new Date()
};

// Update sensor data every 5 seconds
setInterval(() => {
    sensorData = {
        temperature: 20 + Math.random() * 15, // Random temperature between 20-35°C
        humidity: 40 + Math.random() * 40,    // Random humidity between 40-80%
        timestamp: new Date()
    };
    io.emit('sensorData', sensorData);
}, 5000);

// REST API endpoints
app.get('/api/current-data', (req, res) => {
    res.json(sensorData);
});

// WebSocket connection handling
io.on('connection', (socket) => {
    console.log('Client connected');
    socket.emit('sensorData', sensorData);

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
}); 