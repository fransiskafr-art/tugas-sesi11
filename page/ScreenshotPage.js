const fs = require('fs');
const path = require('path');

class ScreenshotPage {
  constructor(driver) {
    this.driver = driver;
    this.screenshotDir = path.join(__dirname, '..', 'screenshots');
  }

  ensureDirExists(filePath) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * @param {string} filename 
   */
  async takeFullScreenshot(filename) {
    const screenshotPath = path.join(this.screenshotDir, filename);
    this.ensureDirExists(screenshotPath);
    const screenshot = await this.driver.takeScreenshot();
    fs.writeFileSync(screenshotPath, screenshot, 'base64');
    return screenshotPath;
  }

  /**
   * @param {WebElement} element 
   * @param {string} filename 
   */
  async takeElementScreenshot(element, filename) {
    const screenshotPath = path.join(this.screenshotDir, filename);
    this.ensureDirExists(screenshotPath);
    const screenshot = await element.takeScreenshot(true);
    fs.writeFileSync(screenshotPath, screenshot, 'base64');
    return screenshotPath;
  }
}

module.exports = ScreenshotPage;
