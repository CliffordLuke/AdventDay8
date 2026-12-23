const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas



//fix the blurred bars
function fitCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const box = canvas.getBoundingClientRect();

    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}



window.addEventListener("resize", fitCanvas);

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 32768; // scary fast fourier transform, the math that lets this happen
        analyzer.smoothingTimeConstant = 0.9;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
    fitCanvas();
};

function draw() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = canvas.width / data.length; // define a bar width

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);

    gradient.addColorStop(0, "#660085");
    gradient.addColorStop(0.5, "#009e15");
    gradient.addColorStop(0.7, "#660085");
    gradient.addColorStop(1, "#370047");

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const height = (data[i] / 255) * canvas.height;

        ctx.fillStyle = gradient;

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth * 2,
            height * 0.1
        ); // create one bar!
    }

    requestAnimationFrame(draw);
}