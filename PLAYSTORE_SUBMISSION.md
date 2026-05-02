# Play Store Submission Workbook (MoodVerse)

Use this document while completing Play Console setup for the current app build.

## 1) Release Signing Secrets (keep local only)

Do not put passwords in repository files.
Use either:
- Environment variables in your shell session, or
- User-level Gradle properties at %USERPROFILE%/.gradle/gradle.properties

Required keys:
- MYAPP_UPLOAD_STORE_FILE
- MYAPP_UPLOAD_STORE_PASSWORD
- MYAPP_UPLOAD_KEY_ALIAS
- MYAPP_UPLOAD_KEY_PASSWORD

Example user-level Gradle properties entries:
MYAPP_UPLOAD_STORE_FILE=C:/Users/<you>/keystores/moodverse-upload.jks
MYAPP_UPLOAD_STORE_PASSWORD=<your password>
MYAPP_UPLOAD_KEY_ALIAS=<your alias>
MYAPP_UPLOAD_KEY_PASSWORD=<your password>

## 2) Build Release AAB

From android folder:
- gradlew.bat clean
- gradlew.bat bundleRelease

Expected output:
- android/app/build/outputs/bundle/release/app-release.aab

## 3) Play Console: Data Safety (for current app behavior)

Current app behavior in this codebase:
- Local mood entries only
- No account system
- No analytics SDK
- No ad SDK
- No network permissions requested

Suggested Data Safety answers (verify before submitting):
- Does your app collect or share user data? No
- Is all user data encrypted in transit? Not applicable
- Can users request data deletion? Not applicable

If you later add analytics, crash reporting, cloud sync, ads, login, or external APIs, update this section before release.

## 4) Play Console: App Content

Set:
- App category: Health & Fitness or Lifestyle (choose the best fit)
- Target audience: likely 13+ (confirm your intended audience)
- News app: No
- Ads: No (unless ad SDK is added)

## 5) Play Console: Content Rating

When answering questionnaire, describe current behavior accurately:
- User-generated text exists (private local notes)
- No social sharing
- No chat
- No gambling
- No sexual content, violence, or hate content

## 6) Privacy Policy URL

For the current offline, no-collection app, Play may not require one.
Provide a privacy policy URL if you add data collection or sharing.

Fastest publish option for this project:
- Host [privacy-policy.html](privacy-policy.html) with GitHub Pages.
- URL format after publishing: https://<your-github-username>.github.io/<your-repo-name>/privacy-policy.html

Minimum requirement for Play Console:
- Publicly accessible HTTPS URL
- No login required to view
- Policy text matches current app behavior

## 7) Store Listing Alignment

Your listing must match real app behavior.

Suggested short description (80 chars max target):
- Track your daily mood with quick notes and simple trends.

Suggested full description:
- MoodVerse helps you capture how you feel each day in seconds. Pick a mood, write a short note, and build a personal timeline of your emotional patterns. Your entries stay on your device in this version.

Screenshot checklist:
- Home screen with mood chips visible
- Note input and Save Entry button visible
- List showing at least 2 saved entries
- Stats row visible (Entries and Great days)

## 8) Certificate Fingerprints

**Active Certificate (as of Apr 10, 2026):**
- MD5: 97:49:3E:A9:6C:89:21:CB:6A:13:8C:14:43:7F:7C:CB
- SHA1: 88:0D:BF:4B:69:44:9D:3F:C4:31:A2:59:93:CA:E3:D9:17:0E:EB:61

These fingerprints are associated with the app package ID: `io.github.nicholas_henwood.twa`

**Note:** The upload key was reset on Apr 10, 2026 at 9:50 AM UTC. The new certificate became valid at that time. Use the signing key configured in your local Gradle properties (MYAPP_UPLOAD_STORE_FILE) to generate compliant APK/AAB bundles.

To verify your keystore fingerprints:
```bash
keytool -list -v -keystore path/to/release.keystore -alias your-key-alias
```

## 9) Pre-Submit Verification

Before pressing Send for review:
- versionCode increased from last upload
- Signed release AAB (not APK debug)
- Certificate fingerprints match Play Console (verify via above command)
- App opens without crash on real Android device
- No placeholder text, lorem ipsum, or unfinished features
- Data Safety answers match shipped binaries
