import XCTest

// Use a fresh simulator and a synthetic schedule only.
final class MediQA: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.vantyric.meditime")

  func reveal(_ element: XCUIElement) {
    XCTAssertTrue(element.waitForExistence(timeout: 12))
    for _ in 0..<6 {
      if element.isHittable { return }
      app.swipeUp()
    }
    XCTAssertTrue(element.isHittable)
  }

  func tap(_ title: String) {
    let button = app.buttons[title].firstMatch
    reveal(button)
    button.tap()
    Thread.sleep(forTimeInterval: 0.6)
  }

  func fill(_ index: Int, _ value: String) {
    let field = app.textViews.element(boundBy: index)
    reveal(field)
    field.tap()
    let prior = field.value as? String ?? ""
    if !prior.isEmpty {
      field.doubleTap()
    }
    field.typeText(value + "\n")
    Thread.sleep(forTimeInterval: 0.5)
    XCTAssertEqual(field.value as? String, value)
  }

  func testStock() {
    continueAfterFailure = false
    app.launch()
    if app.buttons["ابدأ"].waitForExistence(timeout: 5) {
      tap("ابدأ")
      tap("الإعدادات")
      tap("English")
      tap("Home")
    }
    let format = DateFormatter()
    format.locale = Locale(identifier: "en_US_POSIX")
    format.dateFormat = "yyyy-MM-dd"
    let calendar = Calendar(identifier: .gregorian)
    let now = Date()
    func date(_ offset: Int) -> String {
      format.string(from: calendar.date(byAdding: .day, value: offset, to: now)!)
    }
    tap("＋ Add medicine")
    fill(0, "Interval")
    fill(2, "Fixture")
    fill(6, "23:59")
    fill(7, "2")
    fill(14, date(30))
    fill(16, "3")
    tap("Save")
    tap("Home")
    tap("Check stock and expiry • Interval")
    XCTAssertTrue(app.staticTexts["Expiry " + date(30)].waitForExistence(timeout: 10))
    XCTAssertTrue(app.staticTexts["Estimated depletion within one year • " + date(3)].exists)
  }
}
