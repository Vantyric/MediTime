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
    XCTAssertTrue(seen)
  }
}
