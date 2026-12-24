# CivicLens Demo Script

1. **Landing Page (`/`):** Show the hero (*"See the Problem. Report the Change."*), live platform stats, and 4-step civic workflow.
2. **Citizen Reporting — Photos, Video & GPS (`/citizen/report`):**
   - Upload multiple road/civic photos or a video (automatically extracts keyframes for AI analysis), or click **Use Current Location** for English reverse-geocoded street names.
   - Show the **Hybrid AI Analysis** step with polygon contour markings, quality checks, and visual severity score.
3. **Continuous Live AI Camera Scanner (`/citizen/report`):**
   - Start the live camera scanner to demonstrate continuous real-time defect scanning, automatic multi-angle capture, and background report submission without stopping the camera.
4. **Citizen Map & Tracking (`/citizen/nearby`, `/citizen/reports`):**
   - Show nearby civic incident markers, duplicate confirmation upvotes, and live report status timelines.
5. **Authority Console & Priority Queue (`/authority/overview`, `/authority/priority-queue`):**
   - Log in as an Authority Officer, review KPIs and ranked priority scores (`0.35S + 0.20D + 0.20F + 0.15L + 0.10C`), and verify role-based route protection.
6. **Incident Management (`/authority/incidents`):**
   - Open an incident, inspect multi-image/video evidence, assign a municipal department, update status, and post an official citizen-visible comment.
7. **AI Detection Lab & Analytics (`/authority/ai-detection`, `/authority/analytics`):**
   - Upload a real-world pothole/garbage/drainage photo in **AI Detection Lab** to showcase tight OpenCV-traced polygon contours, confidence scores, model telemetry, and department analytics charts.