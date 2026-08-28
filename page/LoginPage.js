const LOGIN_LOCATORS = require('../locator/LoginPage.locator');
const LocatorHelper = require('../locator/LocatorHelper');
const WaitHelper = require('../utilities/WaitHelper');

class LoginPage {
  constructor(driver) {
    this.driver = driver;
    this.url = LOGIN_LOCATORS.url;
    this.selectors = LOGIN_LOCATORS.selectors;
    this.wait = new WaitHelper(driver);
  }

  async open() {
    await this.driver.get(this.url);
    await this.driver.manage().deleteAllCookies();
    await this.driver.executeScript('window.localStorage.clear(); window.sessionStorage.clear();');
    await this.wait.waitUntilVisible(LocatorHelper.getBy(this.selectors.usernameInput));
  }

  async enterUsername(username) {
    await this.wait.waitAndType(LocatorHelper.getBy(this.selectors.usernameInput), username);
  }

  async enterPassword(password) {
    await this.wait.waitAndType(LocatorHelper.getBy(this.selectors.passwordInput), password);
  }

  async clickLogin() {
    await this.wait.waitAndClick(LocatorHelper.getBy(this.selectors.loginButton));
  }

  async login({ username, password }) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async getErrorMessage() {
    const element = await this.wait.waitUntilVisible(
      LocatorHelper.getBy(this.selectors.errorMessage)
    );
    const text = await element.getText();
    return text.trim();
  }

  async isLoginSuccess() {
    const currentUrl = await this.driver.getCurrentUrl();
    return currentUrl.includes('inventory.html');
  }
}

module.exports = LoginPage;
