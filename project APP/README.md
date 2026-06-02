# OptiLogixMD - DR AKASH GUPTA EYE CLINIC

OptiLogixMD is a comprehensive Eye Clinic Management System (ECMS) designed for modern optometric practices. It streamlines patient records, examinations, and clinic workflow with integrated AI insights.

## Core Features

- **Digital Clinical Pad**: A professional, standardized interface for recording essential metrics including Visual Acuity (VN), Pinhole (PH), Near Vision (NV), Retino/AR, and Intraocular Pressure (IOP).
- **Automatic Patient ID Generation**: Automated sequential ID assignment (e.g., AGEC-0001) for consistent and reliable patient archiving using Firestore transactions.
- **Final Glass Prescription**: Dedicated module for recording refractive errors, diagnosis, and medications with a professional layout.
- **GenAI Clinical Synthesis**: Integrated AI to synthesize clinical insights and provide personalized patient advice based on examination data.
- **Appointment & Follow-up Tracking**: Real-time management of daily clinic flow and patient review alerts via Firestore.
- **WhatsApp Integration**: Instant sharing of digital prescriptions and follow-up reminders directly to patient mobile numbers.
- **Print-Ready Design**: Optimized CSS for single-page A4 prescription printing, ensuring a professional physical output.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: Firebase Firestore (Real-time sync)
- **Authentication**: Firebase Authentication
- **AI Engine**: Genkit with Google Gemini
- **Styling**: Tailwind CSS & ShadCN UI
- **Icons**: Lucide React

## Local Development Setup

If you have downloaded this project as a ZIP file, follow these steps to run it locally:

1. **Extract the ZIP**: Unzip the files into a folder on your computer.
2. **Install Dependencies**: Open your terminal in that folder and run:
   ```bash
   npm install
   ```
3. **Set Up Environment Variables**: Create a `.env.local` file in the root directory and add your Firebase configuration:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   GOOGLE_GENAI_API_KEY=your_gemini_api_key
   ```
4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
5. **Open the App**: Navigate to [http://localhost:9002](http://localhost:9002) in your browser.

## GitHub Deployment

To push this project to your GitHub repository, run the following commands in your local terminal:

```bash
# Initialize git
git init

# Add the remote repository
git remote add origin https://github.com/grajgupta398-ops/OptiLogixMD

# Stage and commit files
git add .
git commit -m "Initial commit: Complete OptiLogixMD Clinic Management System"

# Push to main branch
git branch -M main
git push -u origin main
```