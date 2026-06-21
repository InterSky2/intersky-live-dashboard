# InterSky Live Workspace Dashboard Hub

This repository contains the complete codebase for the script-connected live-updating Workspace Dashboard built on the Gumloop platform. It connects to your active Gmail and GitHub accounts to provide a live feed and handle direct write actions.

## 📂 Project Structure

- `index.html`: The structural template of the dashboard featuring responsive sidebar, modals, loading animations, theme support, and a custom toast notification alert system.
- `styles.css`: Custom responsive utilities (Tailwind CSS loaded dynamically on the frontend).
- `app.js`: Master controller that toggles between tabs, fetches live feed data, queries custom search terms, and dispatches form payloads to the server-side Python scripts.
- `scripts/`:
  - `get_emails.py`: Fetches the 10 most recent inbox emails from Gmail using standard search queries.
  - `get_issues.py`: Fetches the 10 most recent open issues from GitHub.
  - `search_emails.py`: Live search action script for customizable Gmail inbox search.
  - `search_issues.py`: Live search action script for customizable GitHub issues search.
  - `send_email.py`: Secure email-dispatching action script that integrates with Gmail's `send_email` tool.
  - `create_issue.py`: Secure issue-creation action script that integrates with GitHub's `create_issue` tool.

---
*Created automatically by InterSky Codex Workspace.*
