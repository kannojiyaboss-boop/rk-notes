RK NOTES — STARTER WEBSITE

WHAT IS INCLUDED
- Dark, responsive student-facing website
- Class -> Subject -> Chapter -> Resource navigation
- No search bar (as requested)
- Resource buttons open the destination URL in a new tab
- Sample content for Class 10, 11 and 12
- Netlify configuration

IMPORTANT
This is the first front-end prototype. It does NOT yet include:
- Admin login
- Supabase database
- Secure content management
- Real resource links

The sample resource URLs use example.com. Replace them with your real links only when testing your own content.

PHONE-FRIENDLY DEPLOYMENT
1. Download and extract this ZIP.
2. Create a new GitHub repository named rk-notes.
3. Upload all files inside this folder to the repository root:
   index.html, styles.css, data.js, app.js, netlify.toml
4. In Netlify, choose Add new site -> Import an existing project.
5. Connect GitHub and select rk-notes.
6. For this static starter, leave Build command empty and set Publish directory to ".".
7. Deploy the site.

EDITING SAMPLE CONTENT
Open data.js in GitHub and edit the class/subject/chapter/resource information.
Each resource has a url field. Replace the example URL with the destination you control.
Commit the changes; Netlify will redeploy automatically after GitHub is connected.

NEXT DEVELOPMENT STAGE
We will connect Supabase Auth + database with Row Level Security (RLS), restrict admin access to your approved email, and build a private admin dashboard. Do not put passwords, Supabase service-role keys, or other secrets in frontend files.
