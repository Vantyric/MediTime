require 'xcodeproj'
p=Xcodeproj::Project.new('QA.xcodeproj')
t=p.new_target(:ui_test_bundle,'MediQA',:ios,'16.4')
source = if ENV['SYNTHETIC_RESET_TEST'] == '1'
           'EraseQA.swift'
         elsif ENV['REGISTRATION_TEST'] == '1'
           'RegistrationQA.swift'
         elsif ENV['FRESH_SCHEDULED_TEST'] == '1'
           'FreshScheduledQA.swift'
         elsif ENV['EXPORT_TEST'] == '1'
           'ExportQA.swift'
         elsif ENV['SCHEDULED_TEST'] == '1'
           'ScheduledQA.swift'
         elsif ENV['STOCK_TEST'] == '1'
           'StockQA.swift'
         elsif ENV['ALERT_TEST'] == '1'
           'AlertQA.swift'
         else
           'MediQA.swift'
         end
t.add_file_references([p.main_group.new_file(source)])
t.build_configurations.each do |c|
 c.build_settings.merge!({'PRODUCT_BUNDLE_IDENTIFIER'=>'com.vantyric.meditime.qa','GENERATE_INFOPLIST_FILE'=>'YES','SWIFT_VERSION'=>'5.0','TARGETED_DEVICE_FAMILY'=>'1'})
end
p.save
s=Xcodeproj::XCScheme.new
s.add_build_target(t)
s.add_test_target(t)
s.save_as(p.path,'MediQA',true)
