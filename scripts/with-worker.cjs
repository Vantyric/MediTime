const { withDangerousMod } = require("expo/config-plugins");
const fs = require("node:fs");
const path = require("node:path");
// Both Room and WorkManager instantiate these entry points by name.
const rules = `
-keep class androidx.work.impl.WorkDatabase_Impl { *; }
-keep class expo.modules.backgroundtask.** extends androidx.work.ListenableWorker { *; }
-keep class androidx.work.impl.workers.** extends androidx.work.ListenableWorker { *; }
`;
function apply(root) {
  const file = path.join(root, "app/proguard-rules.pro");
  if (!fs.readFileSync(file, "utf8").includes(rules)) fs.appendFileSync(file, rules);
}
module.exports = (config) => withDangerousMod(config, ["android", async (mod) => {
  apply(mod.modRequest.platformProjectRoot);
  return mod;
}]);
if (require.main === module) apply("android");
