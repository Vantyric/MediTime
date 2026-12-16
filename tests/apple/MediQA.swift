import XCTest

final class MediQA: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.vantyric.meditime")
  func tap(_ name: String) {
    let b = app.buttons[name].firstMatch
    XCTAssertTrue(b.waitForExistence(timeout: 12), name)
    if !b.isHittable { app.swipeUp() }
    let ready = XCTNSPredicateExpectation(
      predicate: NSPredicate(format: "enabled == true"), object: b)
    XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 15), .completed, name)
    b.tap()
    Thread.sleep(forTimeInterval: 0.6)
  }
  func testJourney() {
    continueAfterFailure = false
    app.launch()
    tap("ابدأ")
    tap("الإعدادات")
    tap("English")
    tap("Home")
    tap("＋ Add medicine")
    for (index, value) in [(0, "Sample"), (2, "Example"), (6, "00:00,21:00")] {
      let field = app.textViews.element(boundBy: index)
      if !field.isHittable { app.swipeUp() }
      field.tap()
      field.typeText(value + "\n")
      Thread.sleep(forTimeInterval: 0.5)
      XCTAssertEqual(field.value as? String, value)
    }
    tap("Save")
    tap("Home")
    tap("Taken")
    app.terminate()
    app.launch()
    XCTAssertTrue(app.staticTexts["Taken 1 / 2"].waitForExistence(timeout: 10))
    XCTAssertTrue(app.staticTexts["Sample · Example"].firstMatch.exists)
    tap("Settings")
    tap("Privacy")
    tap("Save device copy")
    tap("Confirm")
    XCTAssertTrue(app.alerts.firstMatch.waitForExistence(timeout: 10))
    app.alerts.firstMatch.buttons.firstMatch.tap()
    tap("Home")
    tap("Medicines")
    tap("Details")
    tap("Delete")
    tap("Confirm")
    XCTAssertFalse(app.buttons["Details"].exists)
    tap("Home")
    tap("Settings")
    tap("Privacy")
    tap("Restore device copy")
    tap("Confirm")
    XCTAssertTrue(app.staticTexts["Taken 1 / 2"].waitForExistence(timeout: 10))
    app.terminate()
    app.launch()
    XCTAssertTrue(app.staticTexts["Taken 1 / 2"].waitForExistence(timeout: 10))
    tap("Medicines")
    XCTAssertTrue(app.buttons["Details"].waitForExistence(timeout: 15))
    tap("Details")
    XCTAssertTrue(app.buttons["Edit"].waitForExistence(timeout: 10))
  }
}
