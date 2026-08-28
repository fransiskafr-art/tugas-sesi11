const fs = require('fs');
const path = require('path');
const pixelmatch = require('pixelmatch');
const { PNG } = require('pngjs');


const PIXELMATCH_THRESHOLD = 0.15;
const ALLOWED_MISMATCH_PERCENTAGE = 0.5; 

class VisualRegressionHelper {
  constructor() {
    this.baselineDir = path.join(__dirname, '..', 'screenshots', 'baseline');
    this.currentDir = path.join(__dirname, '..', 'screenshots', 'current');
    this.diffDir = path.join(__dirname, '..', 'screenshots', 'diff');
    this.allowedMismatchPercentage = ALLOWED_MISMATCH_PERCENTAGE;

    [this.baselineDir, this.currentDir, this.diffDir].forEach((dir) => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });
  }

  /**
   * @param {string} imageName
   */
  async compareImages(imageName) {
    const baselinePath = path.join(this.baselineDir, imageName);
    const currentPath = path.join(this.currentDir, imageName);
    const diffPath = path.join(this.diffDir, imageName);

    if (!fs.existsSync(baselinePath)) {
      fs.copyFileSync(currentPath, baselinePath);
      return { hasBaseline: false, match: true, diffPixels: 0, mismatchPercentage: '0.00' };
    }

    const baseline = PNG.sync.read(fs.readFileSync(baselinePath));
    const current = PNG.sync.read(fs.readFileSync(currentPath));

    if (baseline.width !== current.width || baseline.height !== current.height) {
      return {
        hasBaseline: true,
        match: false,
        diffPixels: null,
        mismatchPercentage: '100.00',
        note: 'Dimensi baseline dan current beda ukuran, kemungkinan window size berubah',
      };
    }

    const { width, height } = baseline;
    const diff = new PNG({ width, height });

    const diffPixels = pixelmatch(baseline.data, current.data, diff.data, width, height, {
      threshold: PIXELMATCH_THRESHOLD,
    });

    fs.writeFileSync(diffPath, PNG.sync.write(diff));

    const totalPixels = width * height;
    const mismatchPercentage = ((diffPixels / totalPixels) * 100).toFixed(2);
    const match = Number(mismatchPercentage) <= ALLOWED_MISMATCH_PERCENTAGE;

    return { hasBaseline: true, match, diffPixels, mismatchPercentage };
  }
}

module.exports = VisualRegressionHelper;
