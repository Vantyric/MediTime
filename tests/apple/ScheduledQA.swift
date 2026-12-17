import XCTest

// Run after MediQA and AlertQA on the same dedicated English simulator.
final class MediQA: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.vantyric.meditime")
  func tap(_ name: String) {
    let button = app.buttons[name].firstMatch
    XCTAssertTrue(button.waitForExistence(timeout: 12), name)
    if !button.isHittable { app.swipeUp() }
    button.tap()
    Thread.sleep(forTimeInterval: 1)
  }

  func testScheduled() {
    continueAfterFailure = false
    app.launch()
    tap("Settings")
    if app.buttons["Enable reminders"].exists { tap("Enable reminders") }
    XCTAssertTrue(app.buttons["Disable reminders"].waitForExistence(timeout: 15))
    tap("Home")
    tap("＋ Add medicine")
    let clock = DateFormatter()
    clock.locale = Locale(identifier: "en_US_POSIX")
    clock.dateFormat = "HH:mm"
    let target = clock.string(from: Date().addingTimeInterval(95))
    print("Target", target)
    for (index, value) in [(0, "ClockQA"), (2, "Fixture"), (6, target)] {
      let input = app.textViews.element(boundBy: index)
      if !input.isHittable { app.swipeUp() }
      input.tap()
      input.typeText(value + "\n")
      Thread.sleep(forTimeInterval: 0.6)
      XCTAssertEqual(input.value as? String, value)
    }
    tap("Save")
    tap("Home")
    XCTAssertFalse(app.staticTexts.matching(NSPredicate(format:"label BEGINSWITH %@", "Reminder sync failed")).firstMatch.exists)
    app.terminate()
    let spring = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    let banner = spring.descendants(matching: .any).matching(
      NSPredicate(format: "label CONTAINS %@", "Check your schedule")).firstMatch
    XCTAssertTrue(banner.waitForExistence(timeout: 120))
    print("Scheduled banner", banner.label)
    XCTAssertFalse(banner.label.contains("ClockQA"))
    XCTAssertFalse(banner.label.contains("Fixture"))
  }
}
