import XCTest
final class MediQA: XCTestCase {
 let app=XCUIApplication(bundleIdentifier:"com.vantyric.meditime")
 func tap(_ name:String) {
  let b=app.buttons[name].firstMatch
  XCTAssertTrue(b.waitForExistence(timeout:15),name)
  if !b.isHittable { app.swipeUp() }
  b.tap()
  Thread.sleep(forTimeInterval:1)
 }
 func testLocalAlert(){
  continueAfterFailure=false
  app.launch()
  tap("Settings")
  tap("Test alert in 10 seconds")
  let spring=XCUIApplication(bundleIdentifier:"com.apple.springboard")
  if spring.alerts.firstMatch.waitForExistence(timeout:5){
   print(spring.alerts.firstMatch.buttons.allElementsBoundByIndex.map{$0.label})
   for title in ["Allow","السماح","سماح"] where spring.alerts.buttons[title].exists {spring.alerts.buttons[title].tap();break}
  }
  XCUIDevice.shared.press(.home)
  let alert=spring.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS %@", "اختبار")).firstMatch
  let seen=alert.waitForExistence(timeout:30)
  print("Found banner",seen,seen ? alert.label : "")
  XCTAssertTrue(seen && alert.label.contains("اختبار"))
 }
}
