# Emergency Email Notification Guide (Matru-Sneh Android)

This guide outlines how to implement the automated email alert system for the Matru-Sneh Android app when high-risk danger signs are detected.

---

## 1. Backend: Firebase Cloud Function (Node.js)

Using **Nodemailer** with an SMTP service (like SendGrid or Gmail) is the most flexible approach.

### `functions/index.js`
```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

admin.initializeApp();

// Configure the email transport using environment variables
// Set these via: firebase functions:config:set mail.user="YOUR_EMAIL" mail.pass="YOUR_API_KEY"
const transporter = nodemailer.createTransport({
    service: 'SendGrid', // or 'gmail'
    auth: {
        user: functions.config().mail.user,
        pass: functions.config().mail.pass,
    },
});

exports.sendDangerSignAlert = functions.https.onCall(async (data, context) => {
    // Check if user is authenticated
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be signed in.');
    }

    const { uid, dangerSigns, timestamp, doctorEmail } = data;

    const mailOptions = {
        from: 'Matru-Sneh Emergency <alerts@matrusneh.app>',
        to: doctorEmail, // Send to the registered doctor
        subject: `EMERGENCY: High Risk Detected - User ${uid}`,
        html: `
            <h3>Emergency Alert from Matru-Sneh</h3>
            <p><strong>Patient UID:</strong> ${uid}</p>
            <p><strong>Time:</strong> ${new Date(timestamp).toLocaleString()}</p>
            <p><strong>Danger Signs Reported:</strong></p>
            <ul>
                ${dangerSigns.map(sign => `<li>${sign}</li>`).join('')}
            </ul>
            <hr>
            <p>Please contact the patient immediately.</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true, message: 'Alert sent successfully' };
    } catch (error) {
        console.error('Error sending email:', error);
        throw new functions.https.HttpsError('internal', 'Email delivery failed.');
    }
});
```

---

## 2. Android Frontend: Kotlin NotificationRepository

### `NotificationRepository.kt`
```kotlin
import com.google.firebase.functions.FirebaseFunctions
import com.google.firebase.functions.ktx.functions
import com.google.firebase.ktx.Firebase
import kotlinx.coroutines.tasks.await

class NotificationRepository {
    private val functions: FirebaseFunctions = Firebase.functions

    suspend fun sendEmergencyAlert(
        uid: String, 
        signs: List<String>, 
        doctorEmail: String
    ): Result<String> {
        val data = hashMapOf(
            "uid" to uid,
            "dangerSigns" to signs,
            "timestamp" to System.currentTimeMillis(),
            "doctorEmail" to doctorEmail
        )

        return try {
            val result = functions
                .getHttpsCallable("sendDangerSignAlert")
                .call(data)
                .await()
            
            val successMessage = result.data as? Map<*, *>
            Result.success(successMessage?.get("message") as String)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
```

---

## 3. Trigger Logic: HealthAlertViewModel

In your ViewModel, ensure the high-risk check is performed before calling the repository.

### `HealthAlertViewModel.kt`
```kotlin
class HealthAlertViewModel(private val repository: NotificationRepository) : ViewModel() {

    fun onDangerSignsSelected(selectedSigns: List<String>, userUid: String, doctorContact: String) {
        // Only trigger for severe signs (e.g., Bleeding, Convulsions)
        val highRiskSigns = listOf("Bleeding", "Convulsions", "Severe Headache")
        val hasHighRisk = selectedSigns.any { it in highRiskSigns }

        if (hasHighRisk) {
            viewModelScope.launch {
                val result = repository.sendEmergencyAlert(userUid, selectedSigns, doctorContact)
                if (result.isSuccess) {
                    _uiState.value = NotificationState.AlertSent
                } else {
                    _uiState.value = NotificationState.Error("Failed to notify doctor")
                }
            }
        }
    }
}
```

---

## 4. Security & Best Practices

### Secret Management
**NEVER** hardcode API keys in `NotificationRepository.kt`. 
1. **Firebase Config:** Use `firebase functions:config:set` to store keys on the server.
2. **Accessing in Function:** Access via `functions.config().service.key`.
3. **App Secrets:** If you must have local keys, use `secrets.properties` and hide them with the **Secrets Gradle Plugin for Android**.

### Full-Stack Flow
1. **User Action:** Patient checkmarks "Vaginal Bleeding" in the Android UI.
2. **ViewModel:** `onDangerSignsSelected` detects "Bleeding" (High Risk).
3. **Repository:** Invokes the `sendDangerSignAlert` Firebase Callable Function.
4. **Cloud Function:** Receives the data, logs it, and uses **Nodemailer** + **SendGrid** to dispatch the email.
5. **Callback:** Android app receives a `Success` response and shows a "Doctor Notified" confirmation in the UI.
