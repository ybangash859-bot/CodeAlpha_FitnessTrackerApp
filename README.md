# CodeAlpha_FitnessTrackerApp

A React Native (Expo) fitness tracking app built as part of the **CodeAlpha App Development Internship**.

## ✨ Features
- Log daily fitness activities: exercise type, duration (minutes), calories burned, and steps.
- Dashboard with animated progress bars for today's steps, calories, and workout minutes vs daily goals.
- Weekly calories bar chart (last 7 days).
- Delete any logged activity.
- Data persisted locally on-device using `AsyncStorage` — works fully offline.
- Clean, card-based, minimal UI.

## 🛠️ Tech Stack
- React Native
- Expo
- @react-native-async-storage/async-storage

## 🚀 How to Run
1. Install [Node.js](https://nodejs.org) and Expo CLI:
   ```bash
   npm install -g expo-cli
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npx expo start
   ```
4. Scan the QR code with the **Expo Go** app (Android/iOS) or press `w` to run in a browser.

## 📁 Project Structure
```
CodeAlpha_FitnessTrackerApp/
├── App.js            # Main app component (UI + logic)
├── app.json          # Expo app configuration
├── babel.config.js    # Babel configuration
├── package.json       # Dependencies
└── README.md
```

## 📸 Task Requirements Covered
- [x] Track daily fitness activities (steps, workouts, calories)
- [x] Manually add/log fitness data
- [x] Dashboard/summary screen with daily & weekly progress
- [x] Simple, clean UI with progress bars and a bar chart
- [x] Local data storage (AsyncStorage)

---
Built for **CodeAlpha App Development Internship** — Task 3: Fitness Tracker App
