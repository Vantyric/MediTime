require 'xcodeproj'
p=Xcodeproj::Project.new('QA.xcodeproj')
t=p.new_target(:ui_test_bundle,'MediQA',:ios,'16.4')
t.add_file_references([p.main_group.new_file(ENV['ALERT_TEST'] == '1' ? 'AlertQA.swift' : 'MediQA.swift')])
t.build_configurations.each do |c|
 c.build_settings.merge!({'PRODUCT_BUNDLE_IDENTIFIER'=>'com.vantyric.meditime.qa','GENERATE_INFOPLIST_FILE'=>'YES','SWIFT_VERSION'=>'5.0','TARGETED_DEVICE_FAMILY'=>'1'})
end
p.save
s=Xcodeproj::XCScheme.new
s.add_build_target(t)
s.add_test_target(t)
s.save_as(p.path,'MediQA',true)
