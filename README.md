<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# MathMarker AI

An AI-powered math grading tool built with Google Gemini and React.

View your app in AI Studio: https://ai.studio/apps/drive/1Yj0m-g6_hH7xbnJmCEUvdUITlfThyLe_

## 🚀 Deploy to GitHub Pages

Follow these steps to get a public URL you can embed in Google Sites.

### Step 1: Create a GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click **"New repository"** and name it exactly: `mathmarker-ai`
3. Set it to **Public** and click **"Create repository"**

### Step 2: Push this folder to GitHub

Open a terminal in this folder and run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mathmarker-ai.git
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3: Add your Gemini API Key as a Secret

1. In your GitHub repo → **Settings → Secrets and variables → Actions**
2. Click **"New repository secret"**
3. Name: `GEMINI_API_KEY`, Value: your key from [Google AI Studio](https://aistudio.google.com)
4. Click **"Add secret"**

### Step 4: Enable GitHub Pages

1. In your GitHub repo → **Settings → Pages**
2. Under **Source**, select **"GitHub Actions"**
3. Save — the app will auto-deploy on every push to `main`

### Step 5: Your Live URL

```
https://YOUR_USERNAME.github.io/mathmarker-ai/
```

### Step 6: Embed in Google Sites

1. Open your Google Site in edit mode
2. Click **Insert → Embed** and paste your GitHub Pages URL
3. Click **Insert**

---

## 🛠️ Run Locally

**Prerequisites:** Node.js

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY`
3. Run the app: `npm run dev`
