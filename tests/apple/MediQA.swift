import XCTest

final class MediQA: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.vantyric.meditime")
  func tap(_ name: String) {
    let b = app.buttons[name].firstMatch
    XCTAssertTrue(b.waitForExistence(timeout: 12), name)
    if !b.isHittable { app.swipeUp() }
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
      let field = app.textFields.element(boundBy: index)
      if !field.isHittable { app.swipeUp() }
      field.tap()
      for letter in value { field.typeText(String(letter)) }
      field.typeText("\n")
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
    tap("Medicines")
    tap("Details")
    tap("Delete")
    tap("Confirm")
    XCTAssertFalse(app.buttons["Details"].exists)
  }
}
