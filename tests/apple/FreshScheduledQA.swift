import XCTest

// Fresh isolated simulator with Arabic onboarding and no existing records.
final class MediQA: XCTestCase {
  let app = XCUIApplication(bundleIdentifier: "com.vantyric.meditime")
  func tap(_ name: String) {
    let button = app.buttons[name].firstMatch
    XCTAssertTrue(button.waitForExistence(timeout: 12), name)
    if !button.isHittable { app.swipeUp() }
    let enabled = XCTNSPredicateExpectation(predicate: NSPredicate(format: "enabled == true"), object: button)
    XCTAssertEqual(XCTWaiter.wait(for:[enabled],timeout:18),.completed,name)
    button.tap()
    Thread.sleep(forTimeInterval: 1)
  }

  func testScheduled() {
    continueAfterFailure = false
    app.launch()
    Thread.sleep(forTimeInterval: 12)
    if app.buttons["ابدأ"].exists {
      tap("ابدأ")
      Thread.sleep(forTimeInterval: 11)
      tap("الإعدادات")
      tap("English")
      Thread.sleep(forTimeInterval: 11)
    } else {tap("Settings")}
    tap("Test alert in 10 seconds")
    let launcher=XCUIApplication(bundleIdentifier:"com.apple.springboard")
    if launcher.alerts.firstMatch.waitForExistence(timeout:5) {
      for title in ["Allow","السماح","سماح"] where launcher.alerts.buttons[title].exists {launcher.alerts.buttons[title].tap();break}
    }
    Thread.sleep(forTimeInterval: 2)
    XCUIDevice.shared.press(.home)
    let test = launcher.descendants(matching: .any).matching(NSPredicate(format:"label CONTAINS %@", "اختبار")).firstMatch
    let seen=test.waitForExistence(timeout:22)
    print("First permission banner",seen)
    app.activate()
    if !app.buttons["Enable reminders"].exists {tap("Settings")}
    tap("Enable reminders")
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
    XCTAssertTrue(seen)
  }
}
