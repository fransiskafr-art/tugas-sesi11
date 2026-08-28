const { until } = require('selenium-webdriver');

const DEFAULT_TIMEOUT = 10000;

class WaitHelper {
  constructor(driver) {
    this.driver = driver;
  }

  async waitForElement(locatorBy, timeout = DEFAULT_TIMEOUT) {
    return this.driver.wait(until.elementLocated(locatorBy), timeout);
  }

  async waitUntilVisible(locatorBy, timeout = DEFAULT_TIMEOUT) {
    const element = await this.waitForElement(locatorBy, timeout);
    await this.driver.wait(until.elementIsVisible(element), timeout);
    return element;
  }

  async waitAndClick(locatorBy, timeout = DEFAULT_TIMEOUT) {
    const element = await this.waitUntilVisible(locatorBy, timeout);
    await this.driver.wait(until.elementIsEnabled(element), timeout);
    await element.click();
    return element;
  }

  async waitAndType(locatorBy, text, timeout = DEFAULT_TIMEOUT) {
    const element = await this.waitUntilVisible(locatorBy, timeout);
    await element.clear();
    await element.sendKeys(text);
    return element;
  }
}

module.exports = WaitHelper;
