import XCTest

// Synthetic profiles only. Run on the StockQA simulator after that test.
// Supply the same temporary fixture password to the offline verifier.
final class MediQA: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.vantyric.meditime")
  func tap(_ name: String) {
    let button = app.buttons[name].firstMatch
    XCTAssertTrue(button.waitForExistence(timeout: 12), name)
    if !button.isHittable { app.swipeUp() }
    button.tap()
    Thread.sleep(forTimeInterval: 1)
  }
  func testPortableFiles() {
    continueAfterFailure = false
    app.launch()
    tap("Family")
    XCTAssertTrue(app.textViews.firstMatch.waitForExistence(timeout: 12))
    if !app.buttons["ArchiveQA"].exists {
      let field = app.textViews.firstMatch
      field.tap()
      field.typeText("ArchiveQA\n")
      tap("Create and switch")
      tap("Family")
      tap("Me")
    } else {
      tap("Home")
    }
    for label in ["Back up current person", "Encrypted backup"] {
      app.launch()
      tap("Settings")
      tap("Privacy")
      let field = app.secureTextFields.firstMatch
      field.tap()
      for digit in "QA_FIXTURE_PASSWORD" {
        field.typeText(String(digit))
        Thread.sleep(forTimeInterval: 0.15)
      }
      field.typeText("\n")
      tap(label)
      print("Awaiting export", label)
      Thread.sleep(forTimeInterval: 65)
      app.terminate()
    }
  }
}
