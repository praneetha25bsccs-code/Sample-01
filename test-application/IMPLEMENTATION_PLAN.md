# MovingMate — Implementation Plan

## 1. Goal

- **Application Name:** MovingMate (`moving_mate`, package ID `com.example.moving_mate`)
- **Problem Statement:** A relocation planner with a timeline checklist, packing inventory with box labels, address change reminders, utility transfer steps, and a moving-day task list shared with family or helpers.
- **Outcome:** Families move home in an organized, less stressful way with timeline checklists and box-labelled inventories, while address change and utility transfer reminders prevent missed tasks.

---

## 2. Screens & Bottom Navigation

### Bottom Navigation Items (`NavigationBar`, 5 destinations)
1. **Home** (`DashboardScreen`) — Move countdown, overall progress ring, summary counters across all modules, urgent upcoming tasks, and quick actions.
2. **Timeline** (`TimelineScreen`) — Phase-grouped relocation checklist (`8 Weeks Out` through `Post-Move`) with status filters and full add/edit/toggle/delete support.
3. **Boxes** (`BoxesScreen`) — Box-labelled packing inventory (`KIT-01`, `LRM-02`, etc.) with room filter chips, fragile/priority flags, item lists, search, and printable-style label preview dialog.
4. **Reminders** (`RemindersScreen`) — Segmented two-tab hub for **Address Change Reminders** (entity status, due date, reference number) and **Utility Transfer Steps** (disconnect/connect dates, provider details, step-by-step checklists).
5. **Moving Day** (`MovingDayScreen`) — Shared moving-day task list assignable to family members or helpers with time slots, priority tags, assignee filter chips, and one-tap clipboard export.

### Secondary Screen / Modal
- **Settings** (`SettingsScreen`, opened from the Dashboard app bar) — Edit move profile (family name, old/new address, target move date), switch theme mode (`System` / `Light` / `Dark`), copy full move summary, and reset starter demo data.

No login or remote account is required; the app opens directly into the MovingMate Dashboard.

---

## 3. Data Model & Offline-First Persistence

- **Approach:** Offline-first using `shared_preferences` (pure Dart, consistent across Android and Flutter Web Chrome with zero native build friction) and JSON serialization (`dart:convert`).
- **State management:** Built-in `ChangeNotifier` + `ListenableBuilder` via `MovingController` (no heavy third-party state framework needed).
- **Pre-seeded starter data:** Ships with realistic sample tasks, boxes, address reminders, utility transfer checklists, and helper roster on first launch so the app is immediately useful.

### Models (`lib/models/`)
| Model | Key Fields |
| --- | --- |
| `MoveProfile` | `familyName`, `fromAddress`, `toAddress`, `moveDate`, `themeMode` |
| `TimelineTask` | `id`, `title`, `phase`, `dueDate`, `isDone`, `notes` |
| `PackingBox` | `id`, `labelCode`, `room`, `status` (`empty`/`packing`/`sealed`/`unpacked`), `isFragile`, `priority`, `items` (`List<BoxItem>`), `notes` |
| `BoxItem` | `id`, `name`, `quantity` |
| `AddressReminder` | `id`, `entityName`, `category`, `status` (`notStarted`/`submitted`/`confirmed`), `dueDate`, `referenceNo`, `notes` |
| `UtilityTransfer` | `id`, `utilityName`, `iconKey`, `provider`, `accountNo`, `oldAddressEndDate`, `newAddressStartDate`, `steps` (`List<UtilityStep>`) |
| `UtilityStep` | `id`, `label`, `isDone` |
| `HelperMember` | `id`, `name`, `role`, `colorValue` |
| `MovingDayTask` | `id`, `title`, `timeSlot`, `assigneeId`, `priority` (`high`/`normal`), `isDone`, `notes` |

All mutations persist immediately to `shared_preferences` under a versioned storage key (`movingmate_state_v1`).

---

## 4. Theme & `lib/` File Structure

### Theme (`Material 3`, Light + Dark)
- **Primary seed:** Deep Teal (`#0F766E`) — calm, organized, high-contrast.
- **Secondary / Accent:** Warm Amber (`#D97706`) — highlights countdowns, fragile boxes, and due-soon reminders.
- **Surfaces:** Clean slate neutrals (Light `#F8FAFC`, Dark `#0F172A`).
- **Semantic status colors:** Sage Green (completed/confirmed), Amber (in progress/submitted/fragile), Crimson (high priority/overdue).
- **Components:** `useMaterial3: true`, rounded `16px` cards, expressive status chips, bottom `NavigationBar`, adaptive modal bottom sheets for add/edit forms.

### Folder-by-Folder Structure (`Source-Code/lib/`)
```text
lib/
├── main.dart                         # App entry point, initializes storage & controller
├── app.dart                          # MaterialApp with light/dark theme & root shell
├── theme/
│   └── app_theme.dart                # Material 3 light & dark ThemeData definitions
├── models/
│   ├── move_profile.dart             # Move metadata & theme preference
│   ├── timeline_task.dart            # Phase-based relocation checklist item
│   ├── packing_box.dart              # PackingBox, BoxItem, and BoxStatus enum
│   ├── address_reminder.dart         # Address change item & ReminderStatus enum
│   ├── utility_transfer.dart         # UtilityTransfer & UtilityStep models
│   ├── helper_member.dart            # Family/helper member record
│   └── moving_day_task.dart          # Moving-day task & TaskPriority enum
├── data/
│   ├── seed_data.dart                # Default starter dataset for first launch
│   ├── storage_service.dart          # shared_preferences JSON read/write wrapper
│   └── moving_repository.dart        # Coordinates StorageService & seed fallback
├── state/
│   └── moving_controller.dart        # ChangeNotifier for CRUD, filters, and metrics
├── screens/
│   ├── shell_screen.dart             # Bottom NavigationBar hosting the 5 main tabs
│   ├── dashboard_screen.dart         # Countdown, progress ring, stats, urgent tasks
│   ├── timeline_screen.dart          # Grouped checklist + filters + add/edit sheet
│   ├── boxes_screen.dart             # Box inventory, search, room filter, label view
│   ├── reminders_screen.dart         # Segmented Address Change & Utility Transfer UI
│   ├── moving_day_screen.dart        # Shared task list, helper chips, clipboard export
│   └── settings_screen.dart          # Move profile, theme toggle, reset & export
├── widgets/
│   ├── progress_ring.dart            # Custom circular progress summary indicator
│   ├── stat_card.dart                # Compact dashboard metric tile
│   ├── box_label_dialog.dart         # Printable-style box label card dialog
│   ├── section_header.dart           # Consistent section title + count badge
│   └── empty_state.dart              # Friendly placeholder when filters match 0 items
└── utils/
    ├── date_helpers.dart             # Countdown & readable date formatting
    ├── id_generator.dart             # Lightweight unique ID & box code generator
    └── share_formatter.dart          # Plain-text moving-day & move summary export
```

Planned unit & widget tests (`Source-Code/test/`):
- `test/models_test.dart` — JSON round-trip serialization for all models.
- `test/moving_controller_test.dart` — CRUD, persistence, filtering, and progress math.
- `test/dashboard_widget_test.dart` — Dashboard renders countdown, metrics, and navigation.
- `test/boxes_widget_test.dart` — Box filtering, fragile flag, and label preview dialog.
- `test/moving_day_widget_test.dart` — Assignee filtering, toggling, and adding tasks.

---

## 5. Milestones (M1–M6) & Screenshots

| Milestone | Deliverable | Screenshot |
| --- | --- | --- |
| **M1 — Foundation & Shell** | `app_theme.dart` (Material 3 light/dark), all models, `seed_data.dart`, `storage_service.dart`, `moving_controller.dart`, 5-tab `shell_screen.dart`, and `settings_screen.dart` | `assets/screenshots/01-shell-theme.png` |
| **M2 — Dashboard** | Move countdown banner, overall progress ring, 4 module stat cards, urgent upcoming tasks, quick-add shortcuts | `assets/screenshots/02-dashboard.png` |
| **M3 — Timeline Checklist** | Phase-grouped checklist (`8 Weeks Out` → `Post-Move`), filter chips, progress bar per phase, add/edit/toggle/delete modal sheet | `assets/screenshots/03-timeline.png` |
| **M4 — Packing & Box Labels** | Box inventory with auto box codes (`KIT-01`), room filter chips, fragile/priority badges, item CRUD inside boxes, search bar, label preview dialog | `assets/screenshots/04-packing-boxes.png` |
| **M5 — Address & Utilities** | Segmented Address Change reminders (status cycling, reference #, due date) + Utility Transfer step-by-step checklists (provider, account #, disconnect/connect dates) | `assets/screenshots/05-reminders-utilities.png` |
| **M6 — Moving Day & Polish** | Shared family/helper roster & assignment, time slots, priority/assignee filters, copyable plain-text checklist export, full widget/unit test pass | `assets/screenshots/06-moving-day.png` |

---

## 6. Verification Per Milestone

At the end of every milestone (M1–M6), once Flutter is installed:
1. Run `flutter analyze` from `Source-Code/` → require **0 errors**.
2. Run `flutter test` from `Source-Code/` → require **all tests passing**.
3. Run `flutter run -d chrome --web-port=8080`, focus and maximize Chrome, capture the milestone screenshot to `assets/screenshots/NN-short-name.png` (or record `"screenshot not captured"` if capture fails).
4. List changed files and ask `"Commit these files?"` with a suggested message, then commit via `commit-progression-changelog-builder` (2 commits: primary + `docs(changelog)`), referencing the screenshot.

### Planned Commit Checkpoints
- **Plan (Step 2):** `IMPLEMENTATION_PLAN.md` (2 commits)
- **Structure & first push (Step 3):** Flutter skeleton in `Source-Code/` (2 commits)
- **Milestones M1–M6 (Step 4):** 6 milestones × 2 commits (12 commits)
- **Final release & report (Step 5):** final state / changelog (2 commits)
- *(Total 18–20 commits depending on whether Step 1 had any baseline changes; never padded with empty commits.)*

---

## 7. Risks & Open Questions

1. **Missing Toolchain (Blocker for Build/Test/Screenshots):**
   - `flutter`, `dart`, and `adb` are **not installed / not on `PATH`** on this machine.
   - Until Flutter SDK is installed, `flutter create`, `flutter analyze`, `flutter test`, Chrome preview screenshots, and APK/AAB release builds cannot run. (Android SDK is also needed for `adb` and APK/AAB builds.)
   - **Action needed:** Install Flutter SDK (and Android SDK / Android Studio if building APK/AAB) and add them to `PATH`.
2. **Python Version Mismatch for Changelog Script:**
   - `python` resolves to the Windows Store alias (`Python was not found`). `py` invokes **Python 3.8.5**, while `setup/.agents/skills/commit-progression-changelog-builder/scripts/update_changelog.py` uses Python 3.10+ union annotations (`str | None`, `list[str]`).
   - **Workaround:** Either install Python 3.10+ or update `CHANGELOG.md` directly following the exact `SKILL.md` format (without altering `update_changelog.py` unless approved).
3. **Nested Git Repository & Target Remote:**
   - The workspace root (`mobile-application/`) has an empty `.git` repo (`master`, no remote).
   - The template repo lives inside `test-application/` (`main`, tracking `origin/main` at `https://github.com/SOCS-Elite-WR-2027/Common-Template.git`).
   - **Question:** Confirm we should commit inside `test-application/` and push to `origin` (or provide a different target repo URL before pushing).
4. **Offline Sharing Scope:**
   - Family/helper sharing for Moving Day uses an offline helper roster, assignee tags, and copy-to-clipboard summary text (no server/login required). Confirm if offline-first sharing is sufficient or if you want cloud sync later.
5. **Keylogger Status:**
   - `setup/keylogger/Windows/logs/2026-12-21__22-02-25.log` exists and is currently `0` bytes; will report its actual status cleanly at commit/Step 5 using `check.ps1` without fabricating any log contents.
6. **PowerShell OpenCode Shim:**
   - Running `opencode` directly hits a PowerShell execution policy block on `opencode.ps1`; `opencode.cmd` (`v2.6.6`) works normally.
