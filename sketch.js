let img;

// --- Configuration ---
// Higher grid resolution = finer details, but slower performance.
// Try values between 80 and 150 for a good balance.
let gridResolutionX = 100; 

// The color of the blobs (matching your reference)
let blobColor;
// The background color
let bgColor;

// Noise settings for animation
let noiseScale = 0.01; // How "zoomed in" the noise pattern is
let noiseSpeed = 0.005; // How fast the noise moves
let noiseStrength = 2.0; // How much the noise affects size (0.0 to 1.0)

// Internal variables
let gridResolutionY;
let cellWidth, cellHeight;
let timeZ = 0;

function preload() {
  // REPLACE WITH YOUR IMAGE PATH
  // A portrait with good contrast works best.
  img = loadImage('FY_portrait_BW.jpg'); 
}

function setup() {
  // Create canvas to fill the window, or set specific dimensions
  //createCanvas(windowWidth, windowHeight);
  createCanvas(600, 900); // Alternatively, fixed size

  // Define colors
  //blobColor = color(0, 50, 200); // Vibrant blue
  blobColor = color(0, 0, 0);
  bgColor = color(245, 245, 245); // Off-white paper look

  // 1. Calculate Aspect Ratio and Resize Image
  // We resize the image *down* to the grid resolution. 
  // Reading fewer pixels is the key to high performance.
  let aspectRatio = img.height / img.width;
  gridResolutionY = floor(gridResolutionX * aspectRatio);
  img.resize(gridResolutionX, gridResolutionY);
  img.loadPixels(); // Load pixel data once

  // 2. Calculate grid cell dimensions based on canvas size
  cellWidth = width / gridResolutionX;
  cellHeight = height / gridResolutionY;

  noStroke();
  ellipseMode(CENTER);
}

function draw() {
  background(bgColor);
  fill(blobColor);

  // Increment time for the noise animation
  timeZ += noiseSpeed;

  // Iterate through the downsampled image grid
  for (let y = 0; y < gridResolutionY; y++) {
    for (let x = 0; x < gridResolutionX; x++) {
      
      // --- a. Get Brightness ---
      // Find pixel index in the resized image
      let index = (x + y * img.width) * 4;
      let r = img.pixels[index];
      let g = img.pixels[index + 1];
      let b = img.pixels[index + 2];
      // Calculate standard brightness (0-255)
      //let brightnessVal = (r + g + b) / 3.0;
      let brightnessVal = (0.299*r + 0.587*g + 0.114*b);

      // --- b. Map Brightness to Size ---
      // Invert brightness: Darker (lower value) = Larger size.
      // Crucial Step for "Melting": The maximum size (cellWidth * 1.2) 
      // is significantly larger than the cell itself, ensuring overlaps.
      let baseDiameter = map(brightnessVal, 0, 255, cellWidth * 1.7, 0);

      // --- c. Apply Noise Animation ---
      // Sample 3D noise. The '+ 1' ensures noise is always positive.
      let n = noise(x * noiseScale, y * noiseScale, timeZ);
      // Map noise to a scaling factor (e.g., shrink by 30% or grow by 30%)
      let noiseMultiplier = map(n, 0, 1, 1.0 - noiseStrength, 1.0 + noiseStrength);
      
      let finalDiameter = baseDiameter * noiseMultiplier;

      // --- d. Draw ---
      // Calculate center position on canvas
      let posX = x * cellWidth + cellWidth / 2;
      let posY = y * cellHeight + cellHeight / 2;

      // Optimization: Don't draw invisible dots
      if (finalDiameter > 1) {
        circle(posX, posY, finalDiameter);
      }
    }
  }
}

// Handle window resizing dynamically
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // Recalculate cell dimensions so the grid stretches to fit
  cellWidth = width / gridResolutionX;
  cellHeight = height / gridResolutionY;
}
