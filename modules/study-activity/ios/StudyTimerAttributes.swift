import ActivityKit
import Foundation

/// What the app tells the lock screen. The app and the widget each compile this file, and iOS
/// passes the values between them, so no app group is needed. A free Apple account may not get one.
struct StudyTimerAttributes: ActivityAttributes {
  struct ContentState: Codable, Hashable {
    var subject: String
    /// When a session with no pauses would have begun, so the bar shows the right part.
    var startsAt: Date
    var endsAt: Date
    /// Set while paused: the time to show, such as "12:05".
    var pausedAt: String?
    /// True for a stopwatch. Optional, so a timer started by an older version can still be read.
    var countsUp: Bool?
  }
}
