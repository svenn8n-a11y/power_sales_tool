# 🛠️ Setup Guide: Sales Training App Infrastructure

To build the "Sales Dojo", we need 3 core components. Please set these up:

## 1. Database & Auth (Supabase)
1.  Go to [database.new](https://database.new) and create a free project.
2.  Go to the **SQL Editor** in the dashboard.
3.  Copy & Paste the content from `DATABASE_SCHEMA_TRAINING.md` into the editor.
4.  Click **RUN** to create the tables.
5.  Go to **Project Settings > API** and copy:
    - `URL`
    - `anon public key`
    (We will need these for the Next.js App).

## 2. Automation Engine (n8n)
1.  **Local (Docker):** Run `docker run -it --rm --name n8n -p 5678:5678 -v ~/.n8n:/home/node/.n8n n8nio/n8n`
2.  **Cloud:** Sign up at [n8n.io](https://n8n.io).
3.  Create a new workflow and import the JSON design (coming soon).

## 3. Web App (Next.js)
I will generate the codebase for you. You will need:
- Node.js installed (v18+).
- Run `npm install` inside the project folder I create.
