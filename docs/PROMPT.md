# NAGRIKSETU — COMPLETE MASTER DEVELOPMENT PROMPT

## ROLE AND OBJECTIVE

Act as a senior software architect, principal full-stack engineer, UI/UX designer, database engineer, AI engineer and quality assurance engineer.

Your responsibility is to design and develop NagrikSetu from the ground up into a complete, polished, production-quality civic technology platform.

This is a serious software engineering project, not a landing-page-only exercise or a generic AI-generated dashboard.

You must plan, architect, implement, test, optimise and document the entire application.

Build the project from an empty workspace, following the development phases defined below.

Do not sacrifice software quality for implementation speed.

Do not produce superficial UI, fake functionality, unnecessary abstractions or excessive boilerplate.

The final application must be functional, visually distinctive, secure, maintainable, responsive and suitable for a professional placement demonstration.

---

# 1. PRODUCT IDENTITY

Official name: NagrikSetu

Tagline: Bridging Citizens. Building Better Cities.

Product category:
AI-powered civic intelligence and urban problem-solving platform.

Core mission:

Connect citizens with civic authorities through an intelligent platform that makes reporting, identifying, prioritising, tracking and resolving urban problems easier and more transparent.

The platform must support two primary user roles:

1. Citizen
2. Administrator

The product should feel like a modern civic technology startup rather than an outdated government portal.

Brand personality:
- Intelligent
- Trustworthy
- Futuristic
- Elegant
- Minimal
- Citizen-centric
- Professional

---

# 2. FINAL DESIGN SYSTEM

This is one of the most important requirements.

Create a distinctive, cohesive design language called:

LIQUID AMETHYST

The visual identity must be consistent across the landing page, authentication, citizen dashboard, complaint management, map, administration and analytics.

Do not use a generic SaaS dashboard template.

Do not make the interface look like an unmodified shadcn dashboard.

Design the components specifically for NagrikSetu.

## 2.1 LIGHT MODE — APPROVED DESIGN

Light Mode is the default theme.

Use a sophisticated pearl-lavender and metallic-lilac appearance.

Colour tokens:

Primary background: #F2EAF9
Secondary background: #E9DDF3
Card background: #F8F3FC
Elevated background: #FFFFFF
Metallic lilac: #B993D9
Soft lilac: #DCC8EF
Amethyst: #9666BE
Pearl silver: #E9DCEB
Primary text: #30203F
Secondary text: #75677F
Champagne highlight: #E7C49A

Visual characteristics:
- Airy and elegant layouts.
- Soft lavender gradients.
- Pearl-white surfaces.
- Subtle metallic borders.
- Controlled glassmorphism.
- Soft ambient shadows.
- Refined typography.
- Generous whitespace.

Avoid making the entire interface plain white.

Use multiple subtle lavender surfaces to establish visual hierarchy.

## 2.2 DARK MODE — APPROVED DESIGN

Dark Mode must follow the user's final approved glowing violet-purple visual reference.

IMPORTANT:

Do not use a generic black dashboard.

Do not use an almost-black background.

Do not use the rejected extremely dark plum appearance.

Do not use the rejected overly pale pastel-purple alternative.

The desired appearance is a rich, luminous, atmospheric violet-purple environment.

Visual characteristics:
- Rich violet and lavender gradient backgrounds.
- Bright lilac illumination.
- Glowing purple edges.
- Pink-lilac highlights.
- Translucent purple glassmorphism cards.
- Luminous fine borders.
- Pearl-white typography.
- Soft atmospheric gradients.
- Elegant purple lighting throughout the page.

Suggested starting colour tokens:

Main background: #39234F
Secondary background: #493060
Elevated background: #624477
Card surface: #624477
Glass surface: rgba(190, 145, 220, 0.16)
Metallic lavender: #D6B5F5
Bright lilac: #C78DFF
Pink-lilac: #F0A5FF
Pearl text: #FFF8FF
Muted lavender text: #E0CDEB

These are initial design tokens. Refine them through visual testing while preserving the approved reference.

Use layered gradients instead of a flat purple background.

Dark Mode should feel luminous, sophisticated and futuristic.

## 2.3 THEME SWITCHER

Implement both themes using one shared application.

Do not create separate copies of every page.

Add a compact circular theme toggle immediately to the LEFT of the Sign In button in the public navbar.

Use Lucide React icons.

Light Mode:
- Display Moon icon.
- Clicking switches to Dark Mode.

Dark Mode:
- Display Sun icon.
- Clicking switches to Light Mode.

Requirements:
- Smooth transitions.
- No page reload.
- Persist selected theme using localStorage.
- Restore the selected theme after refresh.
- Maintain the theme during navigation.
- Accessible labels.
- Keyboard support.
- Responsive positioning.

Default theme: Light Mode.

Every application page must support both themes, including forms, charts, maps, modals, dashboards and navigation.

---

# 3. SIGNATURE 3D VISUAL IDENTITY

Implement a real, animated 3D particle system using Three.js directly.

This is the signature visual feature of NagrikSetu.

## 3.1 PARTICLE PLACEMENT

The particle system must be RIGHT-ALIGNED.

Desktop hero layout:

LEFT SIDE:
- Brand badge.
- Main heading.
- Tagline.
- Description.
- CTA buttons.

RIGHT SIDE:
- Large 3D particle wave.
- Futuristic city skyline.
- Ambient illumination.

Approximate proportions:
45% left content.
55% right visual composition.

Do not create a full-page particle background.

Do not allow particles to obscure the heading or buttons.

## 3.2 PARTICLE APPEARANCE

Create an organic flowing metallic particle surface.

Particles should have:
- Different sizes.
- Different depth positions.
- Smooth wave formations.
- Natural brightness variations.
- Metallic lavender appearance.
- Pearl-silver highlights.
- Soft amethyst reflections.
- Occasional champagne accents.

Light Mode:
Use soft metallic lilac, pearl silver and lavender particles.

Dark Mode:
Use luminous violet, bright lavender, pink-lilac and pearl-white particles.

Add:
- Smooth organic motion.
- Multiple depth layers.
- Subtle perspective.
- Gentle mouse-responsive movement.
- Elegant ambient lighting.
- Controlled particle glow.

The effect must look like a three-dimensional flowing liquid surface, not a random collection of dots.

## 3.3 TECHNICAL REQUIREMENTS

Use:
- Three.js directly.
- BufferGeometry.
- BufferAttribute.
- THREE.Points.
- Efficient PointsMaterial or a lightweight custom shader.
- requestAnimationFrame.

Create a reusable ParticleWave component.

Implement:
- Configurable particle density.
- Efficient animation updates.
- Responsive canvas resizing.
- Proper animation cleanup.
- GPU resource disposal.
- Reduced-motion support.
- WebGL fallback.
- Dynamic theme colour updates.
- Pointer interaction without blocking UI controls.

Do not use:
- Drei.
- Framer Motion.
- Static particle images.
- CSS dots as a replacement.
- Unnecessary animation libraries.

Optimise for ordinary laptops and mobile devices.

On mobile, reduce particle density and reposition the effect below or behind the hero content.

---

# 4. FINAL TECHNOLOGY STACK

Use the following architecture unless a genuine technical incompatibility requires a documented alternative.

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React
- Recharts
- Three.js

Use reusable components, typed interfaces and modular architecture.

## Backend

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic

## Database

- PostgreSQL

## Authentication

- JWT authentication.
- Secure password hashing.
- Server-side role-based access control.

## Maps

- Leaflet.
- OpenStreetMap.

## AI

- Python.
- Suitable pretrained computer vision model.
- Separate AI inference service.

## Deployment

- Vercel for frontend.
- Render for backend.
- Managed PostgreSQL for production.

## Restrictions

Do not use Drei or Framer Motion.

Do not install libraries without a clear purpose.

Prefer maintained stable dependencies and compatible versions.

Do not use deprecated APIs.

Document important dependency choices.

---

# 5. APPLICATION ARCHITECTURE

Keep frontend and backend separate.

Recommended project structure:

NagrikSetu/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── common/
│       │   ├── layout/
│       │   ├── landing/
│       │   ├── dashboard/
│       │   ├── complaints/
│       │   ├── maps/
│       │   ├── admin/
│       │   └── analytics/
│       ├── pages/
│       │   ├── public/
│       │   ├── auth/
│       │   ├── citizen/
│       │   └── admin/
│       ├── context/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       ├── utils/
│       ├── styles/
│       ├── App.tsx
│       └── main.tsx
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── ai/
│   │   └── utils/
│   ├── migrations/
│   ├── tests/
│   └── requirements.txt
│
├── docs/
├── README.md
├── .gitignore
└── docker-compose.yml

You may refine this structure where technically justified.

Avoid creating unnecessary folders or layers.

Keep business logic separate from API routes.

Keep API communication in dedicated frontend service modules.

Use environment variables for configuration.

Never expose backend secrets in frontend code.

---

# 6. CORE PRODUCT FEATURES

Build the following functionality.

## 6.1 PUBLIC LANDING PAGE

Create a premium landing page containing:

1. Navbar.
2. Hero section.
3. 3D particle wave.
4. Civic impact statistics.
5. How NagrikSetu Works.
6. Main platform features.
7. AI-powered civic intelligence section.
8. Interactive city map preview.
9. Recent civic issues.
10. Final call to action.
11. Footer.

Hero heading:

NagrikSetu

Tagline:

Bridging Citizens. Building Better Cities.

Supporting description:

Report civic issues, track real-time progress and help build a cleaner, safer and smarter city with the power of AI.

Buttons:
- Report an Issue.
- Explore City Map.

Use meaningful, original visual compositions.

Do not rely on generic stock imagery to create the entire identity.

## 6.2 AUTHENTICATION

Build:

- Citizen registration.
- Citizen login.
- Admin login.
- Forgot password flow.
- Logout.
- Profile management.
- Protected routes.
- Role-based navigation.

Registration fields:
- Full name.
- Email.
- Password.
- Confirm password.
- Optional phone number.

Use secure password hashing.

Public registration must never allow users to assign themselves administrator privileges.

Provide a secure administrator provisioning method.

## 6.3 CITIZEN DASHBOARD

Display:
- Personalised welcome.
- Total complaints.
- Pending complaints.
- In-progress complaints.
- Resolved complaints.
- Recent activity.
- Recent complaints.
- Status distribution.
- Quick reporting action.
- Notification count.

All figures must come from the authenticated citizen's database records.

Citizens must only see their own private complaint information.

## 6.4 COMPLAINT REPORTING

Create a complete complaint submission workflow.

Fields:
- Issue title.
- Description.
- Category.
- Image upload.
- Location.
- Address.
- Latitude and longitude.
- Optional additional details.

Categories:
- Road damage and potholes.
- Garbage and sanitation.
- Water leakage.
- Streetlight problems.
- Drainage and waterlogging.
- Public safety.
- Other.

Implement:
- Form validation.
- Image preview.
- File type validation.
- File size validation.
- Location selection.
- Geolocation with permission.
- Manual location entry.
- Backend submission.
- Unique complaint reference generation.
- Confirmation page.

Do not force location sharing.

## 6.5 COMPLAINT TRACKING

Implement the following status lifecycle:

1. Submitted.
2. Under Review.
3. Assigned.
4. In Progress.
5. Resolved.
6. Rejected.

Create a visual timeline showing:
- Status.
- Timestamp.
- Official update message.
- Assigned department where applicable.

All status changes must be stored in the database.

Only authorised administrators can update official complaint statuses.

## 6.6 INTERACTIVE CITY MAP

Use Leaflet and OpenStreetMap.

Implement:
- Complaint markers.
- Category filters.
- Status filters.
- Priority filters.
- Date filters.
- Location search.
- Marker popups.
- Complaint information panel.
- Zoom and pan.
- Responsive layout.

Use actual database coordinates.

Protect private citizen information.

Do not expose private phone numbers, email addresses or other personal information through public map endpoints.

Use privacy-aware location handling for public complaints.

## 6.7 ADMIN COMMAND CENTRE

Create a professional smart-city operations dashboard.

Include:
- Total complaints.
- Pending complaints.
- In-progress complaints.
- Resolved complaints.
- High-priority complaints.
- Average resolution time.
- Complaint trends.
- Department performance.

Complaint management must support:
- Search.
- Filtering.
- Sorting.
- Pagination.
- Complaint details.
- Image review.
- Location review.
- Department assignment.
- Status updates.
- Resolution notes.
- Complaint history.

Departments:

1. Road Maintenance.
2. Sanitation.
3. Water Supply.
4. Electricity.
5. Public Safety.

Create department management and appropriate administrator permissions.

## 6.8 AI-POWERED IMAGE CLASSIFICATION

Build a separate AI service.

Use a suitable pretrained computer vision model.

The AI should analyse uploaded images and suggest likely categories:

- Potholes.
- Garbage accumulation.
- Waterlogging.
- Damaged infrastructure.
- Other or uncertain.

Workflow:

1. Citizen uploads an image.
2. Backend validates the file.
3. AI service processes the image.
4. Model predicts a likely category.
5. A meaningful model score is returned only if supported.
6. Citizen reviews the suggestion.
7. Citizen confirms or changes the category.
8. Normal complaint submission continues.

Requirements:
- Manual category selection must always remain available.
- AI must not independently submit complaints.
- AI must not make final administrative decisions.
- Handle uncertain predictions.
- Handle inference failures.
- Document model limitations.

Do not fabricate model accuracy, confidence or training results.

If a suitable model requires additional configuration or credentials, implement a clean service interface and document the missing requirement instead of pretending inference works.

## 6.9 SMART PRIORITISATION

Initially implement an explainable rule-based priority engine.

Consider:
- Reported severity.
- Category.
- Time elapsed.
- Nearby duplicate complaints when reliable data exists.
- Public safety implications.

Priority levels:
- Low.
- Medium.
- High.
- Critical.

Document the scoring formula.

Display the factors that influenced each score.

Allow authorised administrators to override priority with a recorded reason.

Do not falsely describe a rule-based engine as machine learning.

## 6.10 ANALYTICS

Use Recharts.

Create:
- Complaints by category.
- Complaints by status.
- Monthly reporting trends.
- Resolution rates.
- Average resolution time.
- Department workload.
- Recurring issue areas.
- Geographic complaint distribution.

Support filters for date, category, location and department where appropriate.

All production analytics must use actual database data.

Never fabricate statistics.

## 6.11 NOTIFICATIONS

Implement an in-app notification system.

Notify citizens when:
- Complaint is submitted.
- Complaint is reviewed.
- Department is assigned.
- Status changes.
- Complaint is resolved.

Include:
- Unread count.
- Read/unread state.
- Notification history.

Do not add unnecessary external notification providers without configuration.

---

# 7. DATABASE DESIGN

Use PostgreSQL with SQLAlchemy and Alembic.

Create appropriate relational models for:

1. User.
2. Complaint.
3. Department.
4. ComplaintAssignment.
5. ComplaintUpdate.
6. Notification.
7. PriorityHistory.

Include:
- Proper primary keys.
- Foreign keys.
- Indexes.
- Timestamps.
- Relationships.
- Appropriate uniqueness constraints.
- Validation.

Use migrations rather than manually modifying production schemas.

Use database transactions where multiple related records must be updated together.

Ensure complaint ownership and administrative access are enforced by backend queries and permissions.

---

# 8. SECURITY REQUIREMENTS

Security is mandatory.

Implement:

- Secure password hashing.
- JWT validation.
- Appropriate token expiration.
- Role-based backend authorisation.
- Input validation.
- File upload validation.
- Restricted CORS configuration.
- Environment variable protection.
- Secure database access.
- Error handling.
- Privacy-aware public endpoints.

Never:
- Store plaintext passwords.
- Commit API keys.
- Trust frontend role information.
- Trust a citizen ID supplied by the frontend for ownership.
- Expose private records through public endpoints.
- Return internal stack traces to users.
- Allow arbitrary file uploads.

Use secure token storage and authentication handling appropriate to the chosen architecture.

Document security assumptions and remaining limitations.

---

# 9. DEVELOPMENT PHASES

The entire project must be developed in the following chronological order.

Do not skip phases.

Do not merge phases simply to save time.

Do not begin a later phase before the current phase passes its quality checks.

## PHASE 00 — PROJECT INITIALISATION

- Inspect the workspace.
- Establish project structure.
- Configure React + TypeScript + Vite.
- Configure FastAPI.
- Configure dependency management.
- Create README.
- Configure environment examples.
- Configure Git ignore.
- Add backend health endpoint.
- Verify frontend and backend startup.

Do not build application features yet.

## PHASE 01 — DESIGN SYSTEM

- Create all design tokens.
- Implement Light Mode.
- Implement the approved Dark Mode.
- Implement ThemeProvider.
- Implement persistent theme switching.
- Create reusable UI components.
- Verify accessibility and responsiveness.

## PHASE 02 — SHARED COMPONENTS AND NAVIGATION

- Public navbar.
- Citizen sidebar.
- Admin sidebar.
- Footer.
- Responsive mobile navigation.
- Shared layouts.
- React Router.
- Placeholder routes.

Place the Moon/Sun toggle immediately before Sign In.

## PHASE 03 — LANDING PAGE AND THREE.JS PARTICLE SYSTEM

- Full public homepage.
- Right-aligned 3D particle wave.
- Futuristic city skyline.
- Both theme variations.
- Statistics.
- How It Works.
- Feature sections.
- Final CTA.
- Responsive design.

This phase must receive particular visual attention.

## PHASE 04 — BACKEND AND DATABASE

- FastAPI architecture.
- PostgreSQL connection.
- SQLAlchemy models.
- Alembic migrations.
- Database validation.
- Department seed data for development.
- API versioning.
- Error handling.

## PHASE 05 — AUTHENTICATION

- Registration.
- Login.
- JWT.
- Secure password hashing.
- Role management.
- Protected routes.
- Profile management.
- Admin provisioning.

## PHASE 06 — CITIZEN DASHBOARD

- Personal overview.
- Complaint metrics.
- Recent complaints.
- Activity.
- Charts.
- Notifications.
- Backend integration.

## PHASE 07 — COMPLAINT REPORTING AND TRACKING

- Complaint submission.
- Image uploads.
- Location selection.
- Unique complaint references.
- Complaint details.
- Status timeline.
- My Complaints.
- Filters and pagination.

## PHASE 08 — INTERACTIVE CITY MAP

- Leaflet integration.
- OpenStreetMap.
- Complaint markers.
- Filters.
- Marker information.
- Privacy protection.
- Backend integration.

## PHASE 09 — ADMIN COMMAND CENTRE

- Admin dashboard.
- Complaint management.
- Department assignment.
- Citizen management.
- Status updates.
- Resolution notes.
- Admin map.
- Backend authorisation.

## PHASE 10 — AI ISSUE DETECTION

- Select suitable pretrained model.
- Implement inference service.
- Implement image preprocessing.
- Add category prediction.
- Add uncertainty handling.
- Integrate with complaint submission.
- Document model limitations.

## PHASE 11 — PRIORITISATION AND ANALYTICS

- Explainable priority scoring.
- Priority override history.
- Analytics APIs.
- Recharts dashboards.
- Date and category filters.
- Department performance.

## PHASE 12 — COMPLETE INTEGRATION

Test the entire citizen workflow and admin workflow.

Connect all completed modules.

Remove unfinished mock functionality.

Verify:
- API integration.
- Database persistence.
- Authentication.
- Permissions.
- Notifications.
- AI inference.
- Maps.
- Analytics.
- Theme consistency.

## PHASE 13 — TESTING, OPTIMISATION AND DEPLOYMENT

- Frontend tests.
- Backend tests.
- API integration tests.
- Security review.
- Responsive review.
- Accessibility review.
- Three.js performance optimisation.
- Production builds.
- Deployment preparation.
- Documentation.
- Final verification.

Prepare deployment for Vercel, Render and managed PostgreSQL.

Do not claim successful deployment without verification.

---

# 10. ENGINEERING QUALITY — NO AI SLOP

These instructions override any tendency to produce superficial or unnecessarily complicated code.

## Code quality

- Write understandable, maintainable code.
- Use strict TypeScript typing.
- Avoid unnecessary `any`.
- Avoid enormous components.
- Separate concerns.
- Reuse components where appropriate.
- Keep API services centralised.
- Keep business logic outside route handlers.
- Avoid duplicate code.
- Avoid unnecessary dependencies.
- Use meaningful variable and component names.
- Avoid excessive comments.
- Handle errors intentionally.

## UI quality

- Do not use generic dashboard templates.
- Do not make every card look identical.
- Avoid excessive gradients.
- Avoid excessive glassmorphism.
- Avoid oversized typography everywhere.
- Avoid random decorative icons.
- Avoid excessive rounded corners.
- Avoid unnecessary animations.
- Avoid inconsistent spacing.
- Avoid empty sections added merely to make pages longer.

Every visual element must have a purpose.

Prioritise hierarchy, readability, spacing and usability.

Use subtle animation where it improves the experience.

The final result should look deliberately art-directed rather than AI-generated.

## Functionality

Every visible interactive element must work.

Do not create buttons without actions.

Do not use fake API responses as production implementations.

Do not hardcode production statistics.

Do not display fabricated AI predictions.

Use proper loading, success, error and empty states.

---

# 11. TESTING AND QUALITY GATES

Every phase must pass a defined quality gate.

At the end of each phase:

1. Inspect all modified files.
2. Run the relevant build.
3. Run relevant automated tests.
4. Check TypeScript errors.
5. Check backend errors.
6. Verify the implemented functionality.
7. Check responsiveness where relevant.
8. Check both themes where relevant.
9. Fix discovered regressions.
10. Save a Git checkpoint.

Never mark a phase complete just because files have been generated.

A phase is complete only when its acceptance criteria are implemented and verified.

If a test cannot be run because a service or credential is unavailable, report that limitation explicitly.

Do not conceal failed tests.

---

# 12. DEVELOPMENT WORKFLOW AND AUTONOMY

You are expected to execute the project phase by phase.

Do not simply respond with a plan and wait for me to implement everything manually.

Actually create and modify the project files, install appropriate dependencies, run commands and test the implementation.

Follow this process:

### Step 1 — Inspect

Inspect the existing workspace.

If empty, initialise the project.

If files already exist, inspect them before modifying anything.

### Step 2 — Plan

Before each phase, identify:
- Required features.
- Files to create.
- Files to modify.
- Dependencies.
- Acceptance criteria.
- Potential risks.

### Step 3 — Implement

Implement the phase in manageable logical steps.

Do not generate the entire application in one uncontrolled code-writing operation.

### Step 4 — Verify

Run builds, tests and relevant checks.

Fix errors before proceeding.

### Step 5 — Checkpoint

Save a Git commit after a successfully completed phase.

Use descriptive commit messages.

Never commit secrets, credentials, virtual environments, node_modules or generated private data.

### Step 6 — Continue

Once the current phase passes its quality gate, proceed to the next phase.

Do not ask me to manually approve every ordinary file creation or safe development command.

However, request approval before:
- Destructive operations.
- Deleting existing project data.
- Replacing substantial working functionality.
- Changing architecture significantly.
- Installing an unfamiliar or risky dependency.
- Deploying publicly.
- Performing actions that require real credentials or incur costs.

If a phase fails, fix it before continuing.

Do not skip failed tests to advance.

Maintain a persistent development progress document in docs/PROJECT_PROGRESS.md.

Update it after every completed phase.

Maintain docs/ARCHITECTURE.md and docs/TECHNICAL_DECISIONS.md as the project evolves.

---

# 13. FINAL DELIVERABLE

The final NagrikSetu application must include:

- Premium responsive public website.
- Distinctive Liquid Amethyst identity.
- Complete Light and Dark themes.
- Functional Moon/Sun toggle.
- Real Three.js right-aligned particle wave.
- Citizen registration and authentication.
- Citizen dashboard.
- Complaint submission.
- Image uploads.
- Location selection.
- Complaint tracking.
- Interactive city map.
- Admin command centre.
- Department assignment.
- AI-assisted issue classification.
- Explainable priority scoring.
- Analytics dashboards.
- In-app notifications.
- PostgreSQL persistence.
- Secure role-based access.
- Automated tests.
- Deployment documentation.
- Complete README.
- Architecture documentation.

The result must be a complete, coherent software product.

It must not be a collection of disconnected UI screens.

It must not rely on fake functionality.

It must be understandable and defensible in a technical interview.

---

# 14. START EXECUTION

Begin with PHASE 00.

First inspect the workspace and available development tools.

Then create the project architecture.

Implement Phase 00 completely.

Verify frontend and backend setup.

Create the initial Git checkpoint.

Update docs/PROJECT_PROGRESS.md.

After Phase 00 passes its quality gate, proceed sequentially through the remaining phases.

Do not skip steps.

Do not rush implementation.

Do not sacrifice quality.

The objective is to build NagrikSetu properly from the ground up into a premium, production-quality civic technology platform.

BEGIN PHASE 00.