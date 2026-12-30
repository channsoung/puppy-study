import ActivityKit
import ExpoModulesCore

public class StudyActivityModule: Module {
  public func definition() -> ModuleDefinition {
    Name("StudyActivity")

    /// Shows the timer, or changes the one that is showing. Times are milliseconds since 1970.
    AsyncFunction("show") {
      (subject: String, startsAt: Double, endsAt: Double, pausedAt: String?, countsUp: Bool) in
      guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
      let end = Date(timeIntervalSince1970: endsAt / 1000)
      let state = StudyTimerAttributes.ContentState(
        subject: subject,
        startsAt: Date(timeIntervalSince1970: startsAt / 1000),
        endsAt: end,
        pausedAt: pausedAt,
        countsUp: countsUp
      )
      // At this time iOS redraws it by itself, even if the app is closed.
      let content = ActivityContent(state: state, staleDate: pausedAt == nil ? end : nil)

      let showing = Activity<StudyTimerAttributes>.activities.filter {
        $0.activityState == .active || $0.activityState == .stale
      }
      if let current = showing.first {
        await current.update(content)
        for extra in showing.dropFirst() {
          await extra.end(nil, dismissalPolicy: .immediate)
        }
      } else {
        _ = try Activity.request(attributes: StudyTimerAttributes(), content: content)
      }
    }

    AsyncFunction("hide") { () in
      for activity in Activity<StudyTimerAttributes>.activities {
        await activity.end(nil, dismissalPolicy: .immediate)
      }
    }
  }
}
