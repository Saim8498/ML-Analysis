# Anxiety-associated gene expression research dashboard

Deploy-ready static website reconstructed from the saved project archive. No dependencies or API keys required. The scientific content and interactive data are unchanged.

## Deploy with Vercel

1. Extract this ZIP, preserving the public folder.
2. Upload the extracted contents to a new GitHub repository (private is recommended for source management), with vercel.json at the repository root.
3. In Vercel, create a project from that GitHub repository.
4. Keep Framework Preset = Other; Build Command = empty; Output Directory = public. The vercel.json already specifies these settings.
5. Deploy a preview, verify the data and links, and only make publicly accessible if you intend to disclose these unpublished research results.

Alternatively, with Node.js installed, run `npx vercel` from the folder for a preview and `npx vercel --prod` when ready for production. Authentication to your Vercel account is required.

## Data
The public folder contains the complete dashboard, verified aggregate CSV summaries and a workflow text file. No source notebook, manuscript, raw participant-level matrix or credentials are included. Public deployment exposes these included summaries and their downloadable data.
