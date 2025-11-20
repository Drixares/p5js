// MATTEO MARCHELLI

function saveCanvasAsSVG() {
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("width", width);
	svg.setAttribute("height", height);
	svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
	
	const image = document.createElementNS("http://www.w3.org/2000/svg", "image");
	image.setAttribute("href", canvas.toDataURL("image/png"));
	image.setAttribute("width", width);
	image.setAttribute("height", height);
	svg.appendChild(image);
	
	const svgBlob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
	const url = URL.createObjectURL(svgBlob);
	const link = document.createElement("a");
	link.href = url;
	link.download = "mon_fractal.svg";
	link.click();
	URL.revokeObjectURL(url);
}

function saveCanvasAsPNG() {
	const link = document.createElement("a");
	link.download = "mon_fractal.png";
	link.href = canvas.toDataURL("image/png");
	link.click();
}

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let width, height;
let time = 0;

const wavePoints = 60;
const baseAmplitude = 50;
const layers = 8;

class WaveLayer {
	constructor(index) {
		this.index = index;
		this.phase = Math.random() * Math.PI * 2;
		this.speed = 0.015 + Math.random() * 0.02;
		this.amplitude = baseAmplitude * (1 - (index / layers) * 0.5);
		this.frequency = 0.015 + (index / layers) * 0.025;
		this.hue = (index * 45) % 360;
		this.yOffset = (index / layers) * height;
	}

	update() {
		// Phase no longer updates - waves are static
	}

	draw(t) {
		const points = [];

		for (let i = 0; i <= wavePoints; i++) {
			const x = (i / wavePoints) * width;
			const baseY = this.yOffset + (height / 2 - this.yOffset) * 0.3;

			const wave1 = Math.sin(x * this.frequency + this.phase) * this.amplitude;
			const wave2 =
				Math.cos(x * this.frequency * 1.6 + this.phase * 1.2) *
				this.amplitude *
				0.5;

			const y = baseY + wave1 + wave2;

			points.push({ x, y });
		}

		const hue = (this.hue + t * 8) % 360;
		const saturation = 80 + Math.sin(t + this.index) * 20;
		const lightness = 50 + Math.cos(t * 0.5 + this.index) * 20;
		const opacity = 0.3 + (1 - this.index / layers) * 0.5;

		const gradient = ctx.createLinearGradient(0, 0, 0, height);
		gradient.addColorStop(
			0,
			`hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`,
		);
		gradient.addColorStop(
			0.5,
			`hsla(${hue + 40}, ${saturation}%, ${lightness + 15}%, ${opacity * 0.7})`,
		);
		gradient.addColorStop(
			1,
			`hsla(${hue + 80}, ${saturation}%, ${lightness - 10}%, ${opacity * 0.3})`,
		);

		ctx.beginPath();
		ctx.moveTo(points[0].x, points[0].y);

		for (let i = 1; i < points.length; i++) {
			const prev = points[i - 1];
			const curr = points[i];
			const next = points[Math.min(i + 1, points.length - 1)];

			const cp1x = prev.x + (curr.x - prev.x) * 0.6;
			const cp1y = prev.y + (curr.y - prev.y) * 0.6;
			const cp2x = curr.x + (next.x - curr.x) * 0.4;
			const cp2y = curr.y + (next.y - curr.y) * 0.4;

			ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, curr.x, curr.y);
		}

		ctx.lineTo(width, height);
		ctx.lineTo(0, height);
		ctx.closePath();

		ctx.fillStyle = gradient;
		ctx.fill();

		ctx.strokeStyle = `hsla(${hue}, ${saturation}%, ${lightness + 25}%, ${opacity * 0.9})`;
		ctx.lineWidth = 2;
		ctx.stroke();
	}
}

const waveLayers = [];
for (let i = 0; i < layers; i++) {
	waveLayers.push(new WaveLayer(i));
}

function drawBackground(t) {
	const gradient = ctx.createRadialGradient(
		width / 2,
		height / 2,
		0,
		width / 2,
		height / 2,
		Math.max(width, height) * 0.7,
	);

	gradient.addColorStop(0, `hsl(${(t * 2) % 360}, 20%, 3%)`);
	gradient.addColorStop(1, "hsl(0, 0%, 0%)");

	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, width, height);
}

function init() {
	width = window.innerWidth;
	height = window.innerHeight;
	canvas.width = width;
	canvas.height = height;

	waveLayers.forEach((layer) => {
		layer.yOffset = (layer.index / layers) * height;
	});
}

function animate() {
	time += 0.016;

	drawBackground(time);

	waveLayers.forEach((layer) => {
		layer.update();
		layer.draw(time);
	});

	requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
	init();
});

document.addEventListener("keydown", (event) => {
	if (event.code === "Space" || event.key === " ") {
		event.preventDefault();
		saveCanvasAsSVG();
	}
	if (event.key.toLowerCase() === "f") {
		saveCanvasAsPNG();
	}
});

init();
animate();