const popup = document.getElementById('popup');
const registrationModal = document.getElementById('registrationModal');
const clubModal = document.getElementById('clubModal');
const joinRequestModal = document.getElementById('joinRequestModal');
const registrationForm = document.getElementById('registrationForm');
const clubRequestForm = document.getElementById('clubRequestForm');
const joinRequestForm = document.getElementById('joinRequestForm');
const eventInput = document.getElementById('eventName');
const skillSelect = document.getElementById('skillSelect');
const recommendationResult = document.getElementById('recommendationResult');
const themeToggle = document.getElementById('themeToggle');
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
const revealItems = Array.from(document.querySelectorAll('.reveal'));
const clubModalTitle = document.getElementById('clubModalTitle');
const clubModalDescription = document.getElementById('clubModalDescription');
const clubDetailBox = document.getElementById('clubDetailBox');
const clubNameInput = document.getElementById('clubNameInput');
const projectModalTitle = document.getElementById('projectModalTitle');
const projectModalDescription = document.getElementById('projectModalDescription');
const projectDetailBox = document.getElementById('projectDetailBox');
const projectTitleInput = document.getElementById('projectTitleInput');

let currentEventName = '';

function showPopup(message, type = 'success') {
  popup.innerHTML = `<span class="toast-icon">${type === 'success' ? '✓' : '•'}</span><span>${message}</span>`;
  popup.className = `popup show ${type}`;
  clearTimeout(showPopup.timeoutId);
  showPopup.timeoutId = setTimeout(closePopup, 2600);
}

function closePopup() {
  popup.classList.remove('show');
}

function setLoading(button, isLoading, loadingText = 'Submitting...') {
  if (!button) return;
  button.disabled = isLoading;
  button.classList.toggle('loading', isLoading);
  button.innerHTML = isLoading ? `<span class="spinner"></span> ${loadingText}` : button.dataset.defaultText || button.textContent;
}

function openRegistration(eventName) {
  currentEventName = eventName;
  eventInput.value = eventName;
  registrationModal.classList.add('open');
  registrationModal.setAttribute('aria-hidden', 'false');
}

function closeRegistration() {
  registrationModal.classList.remove('open');
  registrationModal.setAttribute('aria-hidden', 'true');
  registrationForm.reset();
  eventInput.value = currentEventName;
}

function openClubJoinModal(clubName, description, activities, skills) {
  clubModalTitle.textContent = clubName;
  clubModalDescription.textContent = description;
  clubNameInput.value = clubName;
  clubDetailBox.innerHTML = `
    <h4>${clubName}</h4>
    <p><strong>Activities</strong></p>
    <ul>${activities.map((item) => `<li>${item}</li>`).join('')}</ul>
    <p><strong>Required skills</strong></p>
    <ul>${skills.map((item) => `<li>${item}</li>`).join('')}</ul>
  `;
  clubModal.classList.add('open');
  clubModal.setAttribute('aria-hidden', 'false');
}

function closeClubModal() {
  clubModal.classList.remove('open');
  clubModal.setAttribute('aria-hidden', 'true');
  clubRequestForm.reset();
  clubNameInput.value = '';
}

function openProjectModal(projectTitle, description, skills, category) {
  projectModalTitle.textContent = projectTitle;
  projectModalDescription.textContent = description;
  projectTitleInput.value = projectTitle;
  projectDetailBox.innerHTML = `
    <h4>${projectTitle}</h4>
    <p><strong>Category</strong>: ${category}</p>
    <p><strong>Suggested skills</strong>: ${skills.join(', ')}</p>
  `;
  joinRequestModal.classList.add('open');
  joinRequestModal.setAttribute('aria-hidden', 'false');
}

function closeProjectModal() {
  joinRequestModal.classList.remove('open');
  joinRequestModal.setAttribute('aria-hidden', 'true');
  joinRequestForm.reset();
  projectTitleInput.value = '';
}

function submitRegistration() {
  const formData = new FormData(registrationForm);
  const data = Object.fromEntries(formData.entries());
  const submitButton = registrationForm.querySelector('.submit-btn');

  if (!data.name || !data.dept || !data.email || !data.phone || !data.event) {
    showPopup('Please complete all fields before registering.');
    return;
  }

  submitButton.dataset.defaultText = submitButton.textContent;
  setLoading(submitButton, true, 'Registering...');

  fetch('/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: data.name,
      dept: data.dept,
      email: data.email,
      phone: data.phone,
      event: data.event
    })
  })
    .then(async (response) => {
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Registration failed.');
      }
      showPopup(result.message || 'Registration saved successfully.');
      closeRegistration();
    })
    .catch((error) => {
      showPopup(error.message || 'Could not connect to the server.');
    })
    .finally(() => {
      setLoading(submitButton, false);
    });
}

function submitClubRequest() {
  const formData = new FormData(clubRequestForm);
  const data = Object.fromEntries(formData.entries());
  const submitButton = clubRequestForm.querySelector('.submit-btn');

  if (!data.name || !data.department || !data.year || !data.email || !data.clubName) {
    showPopup('Please complete the club request form before sending.');
    return;
  }

  submitButton.dataset.defaultText = submitButton.textContent;
  setLoading(submitButton, true, 'Sending...');

  fetch('/club-request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: data.name,
      department: data.department,
      year: data.year,
      email: data.email,
      message: data.message || '',
      clubName: data.clubName
    })
  })
    .then(async (response) => {
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Club request failed.');
      }
      showPopup('Request Sent Successfully');
      closeClubModal();
    })
    .catch((error) => {
      showPopup(error.message || 'Could not connect to the server.');
    })
    .finally(() => {
      setLoading(submitButton, false);
    });
}

function submitJoinRequest() {
  const formData = new FormData(joinRequestForm);
  const data = Object.fromEntries(formData.entries());
  const submitButton = joinRequestForm.querySelector('.submit-btn');

  if (!data.name || !data.department || !data.skills || !data.email || !data.message || !data.projectTitle) {
    showPopup('Please complete the join request form before sending.');
    return;
  }

  submitButton.dataset.defaultText = submitButton.textContent;
  setLoading(submitButton, true, 'Sending...');

  fetch('/join-request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: data.name,
      department: data.department,
      skills: data.skills,
      email: data.email,
      message: data.message,
      projectTitle: data.projectTitle
    })
  })
    .then(async (response) => {
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Join request failed.');
      }
      showPopup('Request Sent Successfully');
      closeProjectModal();
    })
    .catch((error) => {
      showPopup(error.message || 'Could not connect to the server.');
    })
    .finally(() => {
      setLoading(submitButton, false);
    });
}

function recommendProject() {
  const skill = skillSelect.value;
  const recommendations = {
    Python: [
      { title: 'AI Study Buddy', description: 'A smart assistant that organizes study plans and notes.' },
      { title: 'Data Insight Lab', description: 'A dashboard for campus performance and trends.' },
      { title: 'ML Research Sprint', description: 'A collaborative tool for internship and project matching.' },
      { title: 'Vision App Studio', description: 'A computer vision app for event scanning and recognition.' },
      { title: 'Prompt Engineering Hub', description: 'A prompt playground for student innovation projects.' }
    ],
    Java: [
      { title: 'Backend Systems Lab', description: 'A robust platform for campus service integrations.' },
      { title: 'Microservices Sprint', description: 'Design modular services for a student portal.' },
      { title: 'Enterprise API Hub', description: 'Create secure APIs for club and event workflows.' },
      { title: 'Cloud Builder', description: 'Deploy and manage backend services for campus apps.' },
      { title: 'DevOps Playground', description: 'Automate delivery and improve team workflows.' }
    ],
    'UI/UX': [
      { title: 'Wellness Design Studio', description: 'Craft a calm experience for student support tools.' },
      { title: 'Campus Onboarding Flow', description: 'Design a polished first-run experience for newcomers.' },
      { title: 'Design Systems Lab', description: 'Build consistent UI patterns for student apps.' },
      { title: 'Interactive Dashboard', description: 'Create a data-rich experience for campus insights.' },
      { title: 'Accessibility Workshop', description: 'Shape inclusive interfaces with strong UX research.' }
    ],
    Frontend: [
      { title: 'Responsive Campus Hub', description: 'Build a stunning dashboard for events and clubs.' },
      { title: 'Interactive Learning Space', description: 'Deliver a modern experience for shared learning.' },
      { title: 'Portfolio Builder', description: 'Design a strong student portfolio experience.' },
      { title: 'Community Platform', description: 'Create a vibrant digital home for student communities.' },
      { title: 'Visual Story Lab', description: 'Turn ideas into elegant experiences with rich UI.' }
    ],
    'Data Science': [
      { title: 'Campus Trend Analyzer', description: 'Explore patterns in student engagement and attendance.' },
      { title: 'Predictive Event Tool', description: 'Forecast turnout and optimize event planning.' },
      { title: 'Research Match Engine', description: 'Connect students with project opportunities using insights.' },
      { title: 'Impact Dashboard', description: 'Visualize student and club outcomes with data.' },
      { title: 'Social Insights Lab', description: 'Uncover trends in community participation.' }
    ]
  };

  if (!skill) {
    recommendationResult.innerHTML = '<div class="recommendation-box">Pick a skill to see five tailored project ideas.</div>';
    showPopup('Please select a skill first.');
    return;
  }

  const items = recommendations[skill] || [];
  recommendationResult.innerHTML = `
    <div class="recommendation-grid">
      ${items.map((item) => `<div class="recommendation-item"><h4>${item.title}</h4><p>${item.description}</p></div>`).join('')}
    </div>
  `;
  showPopup(`Showing ${items.length} project ideas for ${skill}.`);
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
}

function initTheme() {
  const savedTheme = localStorage.getItem('campus-theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('campus-theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? '☀️' : '🌿';
    showPopup(isDark ? 'Dark mode enabled.' : 'Light mode enabled.');
  });
}

function initActiveNav() {
  const sections = document.querySelectorAll('main section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.toggle('active', link.dataset.nav === entry.target.id));
      }
    });
  }, { threshold: 0.45 });

  sections.forEach((section) => observer.observe(section));
}

window.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initTheme();
  initActiveNav();

  document.querySelectorAll('.modal').forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeRegistration();
      closeClubModal();
      closeProjectModal();
    }
  });
});


function showLogin(){
    document.getElementById("loginForm").style.display="block";
    document.getElementById("signupForm").style.display="none";
}

function showSignup(){
    document.getElementById("loginForm").style.display="none";
    document.getElementById("signupForm").style.display="block";
}

function signupUser(){

    localStorage.setItem(
        "email",
        document.getElementById("signupEmail").value
    );

    localStorage.setItem(
        "password",
        document.getElementById("signupPassword").value
    );

    alert("Account Created Successfully");
    showLogin();
}

function loginUser(){

    let email=document.getElementById("loginEmail").value;
    let password=document.getElementById("loginPassword").value;

    if(
      email===localStorage.getItem("email") &&
      password===localStorage.getItem("password")
    ){

        document.getElementById("authPage").style.display="none";
        document.getElementById("mainSite").style.display="block";

    }else{

        alert("Invalid Email or Password");

    }
}

function togglePassword(){

    const password =
    document.getElementById("loginPassword");

    if(password.type==="password"){
        password.type="text";
    }else{
        password.type="password";
    }

}

function forgotPassword(){

    const email =
    prompt("Enter your registered email");

    if(
      email ===
      localStorage.getItem("email")
    ){

        alert(
          "Your Password is: " +
          localStorage.getItem("password")
        );

    }else{

        alert("Email not found");

    }

}

