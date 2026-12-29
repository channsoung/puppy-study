const { withDangerousMod, withInfoPlist, withXcodeProject } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');

const TARGET = 'StudyActivityWidget';
const FILES = [
  ['widget', 'StudyActivityWidget.swift'],
  // Compiled into the widget as well as the app, so both agree on what is sent.
  ['ios', 'StudyTimerAttributes.swift'],
  ['widget', 'Info.plist'],
];
const SOURCES = FILES.map(([, name]) => name).filter((name) => name.endsWith('.swift'));

/** Adds the lock screen part as an app extension. */
function addWidgetTarget(project, { bundleId, version, buildNumber }) {
  if (project.pbxTargetByName(TARGET) || project.pbxTargetByName(`"${TARGET}"`)) return project;

  // The library skips the dependency without these, and the widget would not be built.
  const objects = project.hash.project.objects;
  objects.PBXTargetDependency ??= {};
  objects.PBXContainerItemProxy ??= {};

  const target = project.addTarget(TARGET, 'app_extension', TARGET, `${bundleId}.${TARGET}`);
  // The group comes first, so the build finds the files in its folder.
  const group = project.addPbxGroup([...SOURCES, 'Info.plist'], TARGET, TARGET);
  project.addToPbxGroup(group.uuid, project.getFirstProject().firstProject.mainGroup);
  project.addBuildPhase(SOURCES, 'PBXSourcesBuildPhase', 'Sources', target.uuid);
  project.addBuildPhase([], 'PBXFrameworksBuildPhase', 'Frameworks', target.uuid);

  const configurations = project.pbxXCBuildConfigurationSection();
  const list = project.pbxXCConfigurationList()[target.pbxNativeTarget.buildConfigurationList];
  for (const { value } of list.buildConfigurations) {
    Object.assign(configurations[value].buildSettings, {
      APPLICATION_EXTENSION_API_ONLY: 'YES',
      CURRENT_PROJECT_VERSION: buildNumber,
      GENERATE_INFOPLIST_FILE: 'NO',
      INFOPLIST_FILE: `${TARGET}/Info.plist`,
      IPHONEOS_DEPLOYMENT_TARGET: '16.4',
      MARKETING_VERSION: version,
      SWIFT_VERSION: '5.0',
      TARGETED_DEVICE_FAMILY: '"1,2"',
    });
  }
  return project;
}

function withStudyActivity(config) {
  config = withInfoPlist(config, (mod) => {
    mod.modResults.NSSupportsLiveActivities = true;
    return mod;
  });
  config = withDangerousMod(config, [
    'ios',
    (mod) => {
      const folder = path.join(mod.modRequest.platformProjectRoot, TARGET);
      fs.mkdirSync(folder, { recursive: true });
      for (const [from, name] of FILES)
        fs.copyFileSync(
          path.join(mod.modRequest.projectRoot, 'modules', 'study-activity', from, name),
          path.join(folder, name),
        );
      return mod;
    },
  ]);
  return withXcodeProject(config, (mod) => {
    addWidgetTarget(mod.modResults, {
      bundleId: mod.ios.bundleIdentifier,
      version: mod.version,
      buildNumber: mod.ios.buildNumber ?? '1',
    });
    return mod;
  });
}

module.exports = withStudyActivity;
module.exports.addWidgetTarget = addWidgetTarget;
