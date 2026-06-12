const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const svgPath = path.join(__dirname, "icons", "icon.svg");
const svgBuffer = fs.readFileSync(svgPath);
const sizes = [16, 48, 128];

(async () => {
  for (const size of sizes) {
    const outPath = path.join(__dirname, "icons", `icon${size}.png`);
    await sharp(svgBuffer).resize(size, size).png().toFile(outPath);
    console.log(`Generated icons/icon${size}.png`);
  }
  console.log("All icons generated successfully!");
})();
