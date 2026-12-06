# Chetali Choudhary AI/ML Portfolio

A responsive portfolio starter built with **Vite + Three.js + GSAP + Lenis**.

## Requirements
- Node.js 20.19+ or 22.12+
- VS Code

## Run locally
1. Extract this ZIP.
2. Open the extracted `lusion-style-portfolio` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the local URL shown in the terminal (usually `http://localhost:5173`).

## Personalize before publishing
Search the project for `YOUR_` and replace:
- `YOUR_EMAIL@example.com`
- `YOUR-LINKEDIN`
- `YOUR-GITHUB`
- `YOUR COLLEGE / UNIVERSITY NAME`
- `YOUR SCHOOL NAME`

Also review the education years, skills, project descriptions and availability text. Keep only skills you can genuinely discuss in an interview.

## Add PDF certificates
The portfolio displays certificate previews from files in `public/certificates/`:
- `ai-vision-chatbot-certificate.pdf`
- `microsoft-data-analysis-certificate.pdf`
- `simplilearn-ai-certificate.pdf`
- `futureskills-ai-certificate.png`

These public files are served with the deployed site. Only add documents you intend to share publicly.

## Add your resume
Copy your resume PDF into `public/` and add a link such as:
`<a href="/resume.pdf" target="_blank">Download Resume</a>`

## Build for deployment
```bash
npm run build
```
Vite creates the production website in the `dist/` folder.

## Deploy on Vercel
1. Push this project to a GitHub repository.
2. Sign in to Vercel and choose **Add New → Project**.
3. Import your GitHub repository.
4. Framework preset: **Vite** (usually detected automatically).
5. Build command: `npm run build`
6. Output directory: `dist`
7. Click **Deploy**.

## Important
- The 3D hero uses WebGL. On older devices, performance may be lower.
- Keep certificate PDFs and other public documents free of private information.
- Replace the sample education and contact details before sharing the link in your resume.
