# Upload MediBook to GitHub

1. Create an empty repository on github.com named `MediBook` (do not add a README or .gitignore there).
2. In the project root run:

```bash
git init
git add .
git status                 # confirm .env and node_modules are NOT listed
git commit -m "Initial commit: MediBook full-stack appointment booking system"
git branch -M main
git remote add origin https://github.com/<your-username>/MediBook.git
git push -u origin main
```

3. Later changes:

```bash
git add .
git commit -m "Describe your change"
git push
```

Never commit `.env`. It is already listed in `.gitignore`; only `.env.example` is uploaded.
If you ever pushed a secret by mistake, change that password/secret immediately.
