const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let lastSpoken = "";

// Start camera
function startCamera() {
    navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
        video.srcObject = stream;
        video.play();

        document.getElementById("status").innerText = "🟢 Detecting...";
        startDetection();
    })
    .catch(err => {
        console.log("Camera error:", err);
    });
}

// Detection loop
function startDetection() {
    setInterval(() => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        let image = canvas.toDataURL("image/jpeg");

        fetch('/detect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image: image })
        })
        .then(res => res.json())
        .then(data => drawBoxes(data));

    }, 800);
}

// Draw detections
function drawBoxes(detections) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    document.getElementById("count").innerText = "Objects: " + detections.length;

    const colors = ["red", "green", "blue", "yellow", "cyan"];

    detections.forEach(det => {
        let box = det.box[0];

        let x1 = box[0];
        let y1 = box[1];
        let x2 = box[2];
        let y2 = box[3];

        ctx.strokeStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.lineWidth = 3;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

        ctx.fillStyle = "white";
        ctx.font = "14px Arial";
        ctx.fillText(det.class + " " + det.confidence.toFixed(2), x1, y1 - 10);

        // Voice (avoid repeat)
        if (det.class !== lastSpoken) {
            let msg = new SpeechSynthesisUtterance(det.class);
            speechSynthesis.speak(msg);
            lastSpoken = det.class;
        }
    });
}