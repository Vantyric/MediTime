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
  // Run only on the isolated synthetic journey simulator after testJourney.
  func testSyntheticReset() throws {
    try XCTSkipUnless(["MediTimeRC3Journey", "MediTimeRC4Journey"].contains(ProcessInfo.processInfo.environment["SIMULATOR_DEVICE_NAME"] ?? ""))
    continueAfterFailure = false
    app.launch()
    XCTAssertTrue(app.staticTexts["Taken 1 / 2"].waitForExistence(timeout: 10))
    XCTAssertTrue(app.staticTexts["Sample · Example"].firstMatch.exists)
    tap("Settings")
    tap("Privacy")
    XCTAssertTrue(app.buttons["Restore device copy"].waitForExistence(timeout: 10))
    let erase = app.buttons["Erase all data"].firstMatch
    for _ in 0..<6 where !erase.isHittable { app.swipeUp() }
    tap("Erase all data")
    tap("Confirm")
    XCTAssertTrue(app.buttons["ابدأ"].waitForExistence(timeout: 12))
    app.terminate()
    app.launch()
    XCTAssertTrue(app.buttons["ابدأ"].waitForExistence(timeout: 12))
    XCTAssertFalse(app.staticTexts["Sample · Example"].firstMatch.exists)
  }
}
