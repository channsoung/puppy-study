import ActivityKit
import SwiftUI
import WidgetKit

private let cream = Color(red: 1.0, green: 0.973, blue: 0.925)
private let brown = Color(red: 0.318, green: 0.255, blue: 0.216)
private let softBrown = Color(red: 0.522, green: 0.353, blue: 0.255)
private let orange = Color(red: 0.922, green: 0.651, blue: 0.427)

private typealias Timer = ActivityViewContext<StudyTimerAttributes>

@main
struct StudyActivityBundle: WidgetBundle {
  var body: some Widget {
    StudyActivityWidget()
  }
}

struct StudyActivityWidget: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: StudyTimerAttributes.self) { context in
      LockScreenView(context: context)
        .activityBackgroundTint(cream)
        .activitySystemActionForegroundColor(brown)
    } dynamicIsland: { context in
      DynamicIsland {
        DynamicIslandExpandedRegion(.leading) {
          Label(context.state.subject, systemImage: "pawprint.fill")
            .font(.headline)
            .foregroundStyle(orange)
        }
        DynamicIslandExpandedRegion(.trailing) {
          TimeLeft(context: context)
            .font(.title2.bold())
            .frame(maxWidth: 90)
        }
        DynamicIslandExpandedRegion(.bottom) {
          TimeBar(context: context)
        }
      } compactLeading: {
        Image(systemName: "pawprint.fill").foregroundStyle(orange)
      } compactTrailing: {
        TimeLeft(context: context).frame(maxWidth: 48)
      } minimal: {
        Image(systemName: "pawprint.fill").foregroundStyle(orange)
      }
    }
  }
}

private struct LockScreenView: View {
  let context: Timer

  var body: some View {
    VStack(spacing: 10) {
      HStack(spacing: 12) {
        Image(systemName: "pawprint.fill")
          .font(.title2)
          .foregroundStyle(orange)
          .accessibilityHidden(true)
        VStack(alignment: .leading, spacing: 2) {
          Text(context.state.subject).font(.headline)
          Text(message).font(.subheadline).foregroundStyle(softBrown)
        }
        Spacer(minLength: 8)
        TimeLeft(context: context)
          .font(.system(size: 36, weight: .heavy, design: .rounded))
          .frame(maxWidth: 130, alignment: .trailing)
      }
      TimeBar(context: context)
    }
    .foregroundStyle(brown)
    .padding(16)
  }

  private var message: String {
    if context.state.pausedAt != nil { return "Paused" }
    return context.isStale ? "Great work! Open the app." : "Studying with your puppy"
  }
}

/// iOS counts this by itself, down for a timer and up for a stopwatch. The app does not need to be running.
private struct TimeLeft: View {
  let context: Timer

  var body: some View {
    Group {
      if let paused = context.state.pausedAt {
        Text(paused)
      } else if context.isStale {
        Text("Done!")
      } else {
        Text(
          timerInterval: context.state.startsAt...context.state.endsAt,
          countsDown: context.state.countsUp != true
        )
      }
    }
    .monospacedDigit()
    .multilineTextAlignment(.trailing)
    .lineLimit(1)
    .minimumScaleFactor(0.6)
  }
}

private struct TimeBar: View {
  let context: Timer

  var body: some View {
    // A stopwatch has no planned end, so it has no bar.
    if context.state.pausedAt == nil && !context.isStale && context.state.countsUp != true {
      ProgressView(
        timerInterval: context.state.startsAt...context.state.endsAt,
        countsDown: false,
        label: { EmptyView() },
        currentValueLabel: { EmptyView() }
      )
      .tint(orange)
    }
  }
}
