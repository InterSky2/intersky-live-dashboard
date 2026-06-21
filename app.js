document.addEventListener('DOMContentLoaded', function () {
  // Global States
  let currentTab = 'gmail';
  let emailsData = [];
  let issuesData = [];

  // DOM Elements
  const tabGmail = document.getElementById('tab-gmail');
  const tabGithub = document.getElementById('tab-github');
  const panelGmail = document.getElementById('panel-gmail');
  const panelGithub = document.getElementById('panel-github');

  // Gmail UI Elements
  const gmailLoading = document.getElementById('gmail-loading');
  const gmailError = document.getElementById('gmail-error');
  const gmailErrorText = document.getElementById('gmail-error-text');
  const gmailEmpty = document.getElementById('gmail-empty');
  const gmailList = document.getElementById('gmail-list');
  const gmailSearchForm = document.getElementById('gmail-search-form');
  const gmailSearchInput = document.getElementById('gmail-search-input');
  const btnRefreshGmail = document.getElementById('btn-refresh-gmail');
  const btnRetryGmail = document.getElementById('btn-retry-gmail');

  // Compose Email Elements
  const btnOpenCompose = document.getElementById('btn-open-compose');
  const btnCloseCompose = document.getElementById('btn-close-compose');
  const btnCancelCompose = document.getElementById('btn-cancel-compose');
  const gmailComposeCard = document.getElementById('gmail-compose-card');
  const gmailComposeForm = document.getElementById('gmail-compose-form');
  const btnSubmitCompose = document.getElementById('btn-submit-compose');

  // GitHub UI Elements
  const githubLoading = document.getElementById('github-loading');
  const githubError = document.getElementById('github-error');
  const githubErrorText = document.getElementById('github-error-text');
  const githubEmpty = document.getElementById('github-empty');
  const githubList = document.getElementById('github-list');
  const githubSearchForm = document.getElementById('github-search-form');
  const githubSearchInput = document.getElementById('github-search-input');
  const btnRefreshGithub = document.getElementById('btn-refresh-github');
  const btnRetryGithub = document.getElementById('btn-retry-github');

  // Create GitHub Issue Elements
  const btnOpenCreateIssue = document.getElementById('btn-open-create-issue');
  const btnCloseCreateIssue = document.getElementById('btn-close-create-issue');
  const btnCancelCreateIssue = document.getElementById('btn-cancel-create-issue');
  const githubCreateCard = document.getElementById('github-create-card');
  const githubCreateForm = document.getElementById('github-create-form');
  const btnSubmitCreateIssue = document.getElementById('btn-submit-create-issue');

  // Toast Container
  const toastContainer = document.getElementById('toast-container');

  // ==========================================
  // Toast Helper
  // ==========================================
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg transition-all duration-300 transform translate-y-2 opacity-0 ${
      type === 'success' 
        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300' 
        : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-300'
    }`;
    
    const icon = type === 'success' 
      ? `<svg class="h-5 w-5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`
      : `<svg class="h-5 w-5 text-rose-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`;

    toast.innerHTML = `
      ${icon}
      <span class="text-xs font-semibold flex-1">${message}</span>
      <button class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
    `;

    toastContainer.appendChild(toast);

    // Close button event
    toast.querySelector('button').addEventListener('click', () => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    });

    // Animation trigger
    requestAnimationFrame(() => {
      toast.classList.remove('opacity-0', 'translate-y-2');
    });

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }
    }, 5000);
  }

  // ==========================================
  // Contrast color utility for github labels
  // ==========================================
  function getContrastColor(hexColor) {
    if (!hexColor) return '#ffffff';
    // Hex to RGB
    const r = parseInt(hexColor.substr(0, 2), 16);
    const g = parseInt(hexColor.substr(2, 2), 16);
    const b = parseInt(hexColor.substr(4, 2), 16);
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#0f172a' : '#ffffff'; // Dark slate vs White
  }

  // ==========================================
  // Tab Switching Logic
  // ==========================================
  function switchTab(tab) {
    currentTab = tab;
    if (tab === 'gmail') {
      tabGmail.className = "flex-1 md:flex-initial flex items-center gap-3 px-4 py-3 rounded-lg text-left font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border border-blue-100/50 dark:border-blue-900/30 transition-all cursor-pointer";
      tabGithub.className = "flex-1 md:flex-initial flex items-center gap-3 px-4 py-3 rounded-lg text-left font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer";
      panelGmail.classList.remove('hidden');
      panelGithub.classList.add('hidden');
      if (emailsData.length === 0) {
        fetchEmails();
      }
    } else {
      tabGithub.className = "flex-1 md:flex-initial flex items-center gap-3 px-4 py-3 rounded-lg text-left font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border border-blue-100/50 dark:border-blue-900/30 transition-all cursor-pointer";
      tabGmail.className = "flex-1 md:flex-initial flex items-center gap-3 px-4 py-3 rounded-lg text-left font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer";
      panelGithub.classList.remove('hidden');
      panelGmail.classList.add('hidden');
      if (issuesData.length === 0) {
        fetchIssues();
      }
    }
  }

  tabGmail.addEventListener('click', () => switchTab('gmail'));
  tabGithub.addEventListener('click', () => switchTab('github'));

  // ==========================================
  // Data Fetching: Gmail
  // ==========================================
  function fetchEmails(query = '') {
    gmailLoading.classList.remove('hidden');
    gmailError.classList.add('hidden');
    gmailEmpty.classList.add('hidden');
    gmailList.classList.add('hidden');

    const url = query ? '/gumloop/action/search_emails' : '/gumloop/data/emails';
    const fetchOptions = query 
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: query, max_results: 10 })
        }
      : { method: 'GET' };

    fetch(url, fetchOptions)
      .then(r => {
        if (!r.ok) throw new Error('Network error loading emails.');
        return r.json();
      })
      .then(res => {
        if (res.status === 'error') {
          throw new Error(res.message);
        }
        renderEmails(res.data || []);
      })
      .catch(err => {
        gmailLoading.classList.add('hidden');
        gmailErrorText.textContent = err.message || 'Unknown error occurred.';
        gmailError.classList.remove('hidden');
        showToast('Failed to load Gmail feed: ' + err.message, 'error');
      });
  }

  function renderEmails(emails) {
    emailsData = emails;
    gmailLoading.classList.add('hidden');
    
    if (emails.length === 0) {
      gmailEmpty.classList.remove('hidden');
      return;
    }

    gmailList.innerHTML = '';
    emails.forEach(email => {
      const emailDiv = document.createElement('div');
      emailDiv.className = 'px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors flex flex-col gap-1.5';
      
      // Extract clean sender
      let sender = email.from || 'Unknown Sender';
      sender = sender.replace(/<.*>/, '').trim();

      const attachmentBadge = email.hasAttachments 
        ? `<span class="shrink-0 flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/50">
            <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
            Attachment
           </span>`
        : '';

      emailDiv.innerHTML = `
        <div class="flex items-center justify-between gap-4">
          <span class="font-bold text-slate-900 dark:text-white text-xs tracking-tight">${sender}</span>
          <span class="text-[10px] text-slate-400 dark:text-slate-550 shrink-0 font-medium">${email.date || ''}</span>
        </div>
        <div class="flex items-start justify-between gap-3">
          <span class="font-semibold text-slate-800 dark:text-slate-200 text-sm leading-tight line-clamp-1 flex-1">${email.subject || '(No Subject)'}</span>
          ${attachmentBadge}
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-405 line-clamp-2 leading-relaxed mt-0.5">${email.body || ''}</p>
      `;
      gmailList.appendChild(emailDiv);
    });

    gmailList.classList.remove('hidden');
  }

  // Gmail event handlers
  btnRefreshGmail.addEventListener('click', () => fetchEmails(gmailSearchInput.value));
  btnRetryGmail.addEventListener('click', () => fetchEmails(gmailSearchInput.value));
  gmailSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    fetchEmails(gmailSearchInput.value);
  });

  // ==========================================
  // Data Fetching: GitHub
  // ==========================================
  function fetchIssues(query = '') {
    githubLoading.classList.remove('hidden');
    githubError.classList.add('hidden');
    githubEmpty.classList.add('hidden');
    githubList.classList.add('hidden');

    const url = query ? '/gumloop/action/search_issues' : '/gumloop/data/issues';
    const fetchOptions = query 
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: query, max_results: 10 })
        }
      : { method: 'GET' };

    fetch(url, fetchOptions)
      .then(r => {
        if (!r.ok) throw new Error('Network error loading issues.');
        return r.json();
      })
      .then(res => {
        if (res.status === 'error') {
          throw new Error(res.message);
        }
        renderIssues(res.data || []);
      })
      .catch(err => {
        githubLoading.classList.add('hidden');
        githubErrorText.textContent = err.message || 'Unknown error occurred.';
        githubError.classList.remove('hidden');
        showToast('Failed to load GitHub issues: ' + err.message, 'error');
      });
  }

  function renderIssues(issues) {
    issuesData = issues;
    githubLoading.classList.add('hidden');
    
    if (issues.length === 0) {
      githubEmpty.classList.remove('hidden');
      return;
    }

    githubList.innerHTML = '';
    issues.forEach(issue => {
      const issueDiv = document.createElement('div');
      issueDiv.className = 'px-6 py-5 hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors flex gap-4';
      
      // Build author avatar or placeholder
      const avatarHtml = issue.author && issue.author.avatarUrl
        ? `<img class="h-9 w-9 rounded-full bg-slate-200 shrink-0 border border-slate-100 dark:border-slate-800" src="${issue.author.avatarUrl}" alt="${issue.author.login}">`
        : `<div class="h-9 w-9 rounded-full bg-slate-300 dark:bg-slate-700 shrink-0 flex items-center justify-center font-bold text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800">U</div>`;

      // Build labels badges
      let labelsHtml = '';
      if (issue.labels && issue.labels.length > 0) {
        labelsHtml = `<div class="flex flex-wrap gap-1.5 mt-2">`;
        issue.labels.forEach(label => {
          const textColor = getContrastColor(label.color);
          labelsHtml += `<span class="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide border border-transparent" style="background-color: #${label.color}; color: ${textColor}">${label.name}</span>`;
        });
        labelsHtml += `</div>`;
      }

      // Build comment counter
      const commentCounter = issue.comments > 0
        ? `<div class="flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800/60 border border-slate-200/20">
            <svg class="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            ${issue.comments}
           </div>`
        : '';

      issueDiv.innerHTML = `
        ${avatarHtml}
        <div class="flex-1 min-w-0 flex flex-col gap-0.5">
          <div class="flex items-center justify-between gap-4">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-450 truncate">${issue.repository || 'Unknown Repository'} #${issue.number || ''}</span>
            <span class="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-medium">${issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : ''}</span>
          </div>
          <a href="${issue.url || '#'}" target="_blank" class="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-sm leading-snug line-clamp-1 transition-colors mt-0.5">${issue.title || '(No Title)'}</a>
          <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">${issue.body || 'No description provided.'}</p>
          ${labelsHtml}
        </div>
        <div class="shrink-0 flex items-start mt-4">
          ${commentCounter}
        </div>
      `;
      githubList.appendChild(issueDiv);
    });

    githubList.classList.remove('hidden');
  }

  // GitHub event handlers
  btnRefreshGithub.addEventListener('click', () => fetchIssues(githubSearchInput.value));
  btnRetryGithub.addEventListener('click', () => fetchIssues(githubSearchInput.value));
  githubSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    fetchIssues(githubSearchInput.value);
  });

  // ==========================================
  // Compose Email: Popup Toggle & Submit
  // ==========================================
  btnOpenCompose.addEventListener('click', () => {
    gmailComposeCard.classList.remove('hidden');
    btnOpenCompose.classList.add('hidden');
    // Scroll compose form into view
    gmailComposeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function closeCompose() {
    gmailComposeCard.classList.add('hidden');
    btnOpenCompose.classList.remove('hidden');
    gmailComposeForm.reset();
  }

  btnCloseCompose.addEventListener('click', closeCompose);
  btnCancelCompose.addEventListener('click', closeCompose);

  gmailComposeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Toggle submit loading state
    const submitBtn = btnSubmitCompose;
    const origText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="animate-spin h-4 w-4 text-white shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
      Sending...
    `;

    const payload = {
      to: document.getElementById('gmail-to').value,
      subject: document.getElementById('gmail-subject').value,
      body: document.getElementById('gmail-body').value
    };

    fetch('/gumloop/action/send_email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(r => {
      if (!r.ok) throw new Error('API request failed');
      return r.json();
    })
    .then(res => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;

      if (res.status === 'success') {
        showToast('Email sent successfully!');
        closeCompose();
        // Refresh feed after small delay
        setTimeout(() => fetchEmails(gmailSearchInput.value), 1000);
      } else {
        throw new Error(res.message);
      }
    })
    .catch(err => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;
      showToast('Failed to send email: ' + err.message, 'error');
    });
  });

  // ==========================================
  // Create Issue: Form Toggle & Submit
  // ==========================================
  btnOpenCreateIssue.addEventListener('click', () => {
    githubCreateCard.classList.remove('hidden');
    btnOpenCreateIssue.classList.add('hidden');
    githubCreateCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function closeCreateIssue() {
    githubCreateCard.classList.add('hidden');
    btnOpenCreateIssue.classList.remove('hidden');
    githubCreateForm.reset();
  }

  btnCloseCreateIssue.addEventListener('click', closeCreateIssue);
  btnCancelCreateIssue.addEventListener('click', closeCreateIssue);

  githubCreateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = btnSubmitCreateIssue;
    const origText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="animate-spin h-4 w-4 text-white shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
      Creating...
    `;

    const payload = {
      owner: document.getElementById('github-owner').value,
      repo_name: document.getElementById('github-repo').value,
      title: document.getElementById('github-title').value,
      body: document.getElementById('github-body').value
    };

    fetch('/gumloop/action/create_issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(r => {
      if (!r.ok) throw new Error('API request failed');
      return r.json();
    })
    .then(res => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;

      if (res.status === 'success') {
        showToast('GitHub issue created successfully!');
        closeCreateIssue();
        // Refresh feed
        setTimeout(() => fetchIssues(githubSearchInput.value), 1000);
      } else {
        throw new Error(res.message);
      }
    })
    .catch(err => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origText;
      showToast('Failed to create issue: ' + err.message, 'error');
    });
  });

  // ==========================================
  // Initialization
  // ==========================================
  // Kickstart Gmail data load
  fetchEmails();
});
