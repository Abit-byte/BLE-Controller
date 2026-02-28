let device, deviceName, characteristic;
let isConnected = false;
let controllerRotation = 0;
let controllerSize = 50;

currentTime = () => {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

clearTerminal = () => {
    document.getElementById('terminalOutput').innerHTML = '';
}

updateStatusConnected = () => {
    document.querySelectorAll('.statusPoint').forEach(point => { point.style.backgroundColor = 'rgb(60, 255, 60)'; });
    document.querySelectorAll('.status').forEach(status => { status.textContent = 'Status: Connected to ' + device.name; });
    document.getElementById('connectBtn').textContent = 'Disconnect';
    document.getElementById('sendBtn').disabled = false;
    console.log(`Connected to ${device.name}:`, device);
}

updateStatusConnecting = () => {
    document.querySelectorAll('.statusPoint').forEach(point => { point.style.backgroundColor = 'rgb(255, 200, 60)'; });
    document.querySelectorAll('.status').forEach(status => { status.textContent = 'Status: Connecting...'; });
    document.getElementById('connectBtn').textContent = 'Connecting...';
    document.getElementById('sendBtn').disabled = true;
    console.log(`Connecting to ${deviceName}...`);
}

updateStatusDisconnected = () => {
    document.querySelectorAll('.statusPoint').forEach(point => { point.style.backgroundColor = 'rgb(255, 60, 60)'; });
    document.querySelectorAll('.status').forEach(status => { status.textContent = 'Status: Disconnected'; });
    document.getElementById('connectBtn').textContent = 'Connect';
    document.getElementById('sendBtn').disabled = true;
    console.log(`Disconnected from ${device.name}`);
}

async function connectHM10() {
    if (!isConnected) {
        deviceName = document.getElementById('deviceNameInput').value;
        if (!deviceName) {
            alert('Please enter a device name!');
            return;
        }
        try {
            updateStatusConnecting();
            device = await navigator.bluetooth.requestDevice({
                filters: [{ namePrefix: deviceName }], // HM-10 default name
                optionalServices: [0xFFE0]           // HM-10 default service UUID
            });

            const server = await device.gatt.connect();
            const service = await server.getPrimaryService(0xFFE0);
            characteristic = await service.getCharacteristic(0xFFE1); // HM-10 data char

            receiveDate();

            updateStatusConnected();
            isConnected = true;
        }
        catch (error) {
            console.error('Connection failed:', error);
            updateStatusDisconnected();
            document.getElementById('status').textContent = 'Status: Connection failed';
        }
    }
    else {
        if (device && device.gatt.connected) {
            device.gatt.disconnect();
            updateStatusDisconnected();
        }
        isConnected = false;
    }
}

async function sendData(input) {
    if (!characteristic) {
        alert('Not connected!');
        return;
    }

    if (!input) return;

    document.getElementById('dataInput').value = '';

    const encoder = new TextEncoder();
    try {
        await characteristic.writeValue(encoder.encode(input));
        console.log('Sent:', input);
        document.getElementById('terminalOutput').innerHTML += `<p class="terminal_message sent_msg">[${currentTime()}] ${input}</p>`;
    }
    catch (err) {
        console.error('Send failed:', err);
        document.getElementById('terminalOutput').innerHTML += `<p class="terminal_message sent_failed_msg">[${currentTime()}] ${input}</p>`;
    }
}

async function receiveDate() {
    let buffer = '';
    await characteristic.startNotifications();
    characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const decoder = new TextDecoder();
        const chunk = decoder.decode(event.target.value);
        
        buffer += chunk;
        if (buffer == '\n') {
            buffer = '';
            return;
        }
        if (buffer.includes('\n')) {
            const lines = buffer.split('\n');
            buffer = lines.pop(); // Keep the last incomplete line in buffer
            lines.forEach(line => {
                console.log('Received:', line);
                document.getElementById('terminalOutput').innerHTML += `<p class="terminal_message received_msg">[${currentTime()}] ${line}</p>`;
            });
        }
    });
}

goToControllerPage = () => {
    document.getElementById('overviewPage').style.display = 'none';
    document.getElementById('controllerPage').style.display = 'block';
}

goToOverviewPage = () => {
    document.getElementById('overviewPage').style.display = 'block';
    document.getElementById('controllerPage').style.display = 'none';
}

turnController = () => {
    controllerRotation = (controllerRotation + 90) % 360;
    document.getElementById('controller_section').style.transform = `rotate(${controllerRotation}deg)`;
}

updateControllerSize = () => {
    controllerSize = document.getElementById('controllerSizeInput').value;
    document.querySelectorAll('.controller_Btn').forEach(button => {
        button.style.width = `${controllerSize/10}vw`;
        button.style.height = `${controllerSize/10}vw`;
        button.style.fontSize = `${controllerSize/10 * 0.6}vw`;
    });
    document.querySelectorAll('.controller_Btn .svg_icon').forEach(icon => {
        icon.style.width = `${controllerSize/12}vw`;
        icon.style.height = `${controllerSize/12}vw`;
    });
    console.log('Controller size updated:', controllerSize);
}

document.getElementById('connectBtn').addEventListener('click', connectHM10);
document.getElementById('sendBtn').addEventListener('click', () => sendData(document.getElementById('dataInput').value));
document.getElementById('dataInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') sendData(document.getElementById('dataInput').value); });
document.getElementById('clearBtn').addEventListener('click', clearTerminal);
document.getElementById('goToControllerBtn').addEventListener('click', goToControllerPage);
document.getElementById('goToOverviewBtn').addEventListener('click', goToOverviewPage);
document.getElementById('turnControllerBtn').addEventListener('click', turnController);
document.getElementById('controllerSizeInput').addEventListener('input', (e) => updateControllerSize());

document.getElementById('forwardBtn').addEventListener('mousedown', () => sendData('F'));
document.getElementById('forwardBtn').addEventListener('mouseup', () => sendData('f'));
document.getElementById('backwardBtn').addEventListener('mousedown', () => sendData('B'));
document.getElementById('backwardBtn').addEventListener('mouseup', () => sendData('b'));
document.getElementById('leftBtn').addEventListener('mousedown', () => sendData('L'));
document.getElementById('leftBtn').addEventListener('mouseup', () => sendData('l'));
document.getElementById('rightBtn').addEventListener('mousedown', () => sendData('R'));
document.getElementById('rightBtn').addEventListener('mouseup', () => sendData('r'));
document.getElementById('ABtn').addEventListener('click', () => sendData('A'));
document.getElementById('BBtn').addEventListener('click', () => sendData('B'));
document.getElementById('XBtn').addEventListener('click', () => sendData('X'));
document.getElementById('YBtn').addEventListener('click', () => sendData('Y'));