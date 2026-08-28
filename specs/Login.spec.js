const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const assert = require('assert');

const LoginPage = require('../page/LoginPage');
const ScreenshotPage = require('../page/ScreenshotPage');
const VisualRegressionHelper = require('../utilities/VisualRegressionHelper');
const testData = require('../data/testData');

describe('Automation Login - saucedemo.com', function () {
  let driver;
  let loginPage;
  let screenshotAction;
  let visualRegression;

  before(async function () {
    const chromeOptions = new chrome.Options();
    chromeOptions.setUserPreferences({
      credentials_enable_service: false,
      'profile.password_manager_enabled': false,
      'profile.password_manager_leak_detection': false,
    });
    chromeOptions.addArguments('--disable-features=PasswordLeakDetection,PasswordManagerOnboarding');

    driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();
    await driver.manage().window().setRect({ width: 1280, height: 800 });

    loginPage = new LoginPage(driver);
    screenshotAction = new ScreenshotPage(driver);
    visualRegression = new VisualRegressionHelper();
  });

  after(async function () {
    await driver.quit();
  });

  beforeEach(async function () {
    await loginPage.open();
  });

  async function assertVisualRegression(imageName) {
    await screenshotAction.takeFullScreenshot(`current/${imageName}`);
    const result = await visualRegression.compareImages(imageName);

    if (!result.hasBaseline) {
      return;
    }

    assert.ok(
      result.match,
      `Tampilan berubah dari baseline. Mismatch: ${result.mismatchPercentage}% ` +
        `(toleransi maksimal ${visualRegression.allowedMismatchPercentage}%)`
    );
  }

  describe('Skenario Positive', function () {
    it('berhasil login pakai akun yang valid', async function () {
      await loginPage.login(testData.validUser);

      const isLoggedIn = await loginPage.isLoginSuccess();
      assert.strictEqual(isLoggedIn, true, 'User seharusnya masuk ke halaman inventory');

      const currentUrl = await driver.getCurrentUrl();
      assert.match(currentUrl, /inventory\.html/);

      await assertVisualRegression('login_success.png');
    });
  });

  describe('Skenario Negative', function () {
    it('gagal login pakai username yang tidak terdaftar', async function () {
      await loginPage.login(testData.invalidUsername);

      const errorText = await loginPage.getErrorMessage();
      assert.ok(
        errorText.includes(testData.expectedMessages.invalidCredential),
        `Error message tidak sesuai. Actual: "${errorText}"`
      );

      await assertVisualRegression('login_invalid_username.png');
    });

    it('gagal login pakai password yang salah', async function () {
      await loginPage.login(testData.wrongPassword);

      const errorText = await loginPage.getErrorMessage();
      assert.ok(
        errorText.includes(testData.expectedMessages.invalidCredential),
        `Error message tidak sesuai. Actual: "${errorText}"`
      );

      await assertVisualRegression('login_wrong_password.png');
    });

    it('gagal login karena akun locked out', async function () {
      await loginPage.login(testData.lockedOutUser);

      const errorText = await loginPage.getErrorMessage();
      assert.ok(
        errorText.includes(testData.expectedMessages.lockedOut),
        `Error message tidak sesuai. Actual: "${errorText}"`
      );

      await assertVisualRegression('login_locked_out.png');
    });
  });
});
