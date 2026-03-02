Lab 4 README

- Full Name: Nicholas Steven
- CSID: nsteven
- Course: CSCI 3172 (Winter 2026)
- Lab: Lab 4 - User Login and Registration System

URLs
- Timberlea URL: https://web.cs.dal.ca/~nsteven/csci3172/labs/lab4/
- GitLab Repo URL: https://git.cs.dal.ca/nsteven/nicholasstevencsci3172/-/tree/main/labs/lab4

Files and Structure
- index.html: Registration page
- login.html: Login page
- css/style.css: Shared styling and visual feedback states
- js/data.js: JSON user database loading/saving, normalization helpers, custom error class, login-attempt persistence
- js/validation.js: Custom validation functions (email, username, password, confirm password, login fields)
- js/ui.js: Shared DOM feedback helpers
- js/register.js: Registration form behavior and JSON object update flow
- js/login.js: Login flow, credential checks, unsuccessful/successful login simulation, temporary lockout

Implementation Logic and Reasoning
1. JSON object data handling
- The user database is represented as a JSON object in JavaScript memory and loaded from localStorage into memory on each action.
- This keeps the lab front-end only (no external JSON file and no backend) while allowing updates from registration to be available on login page reload.

2. Arrow functions
- Arrow functions are used throughout the JavaScript files for event handlers, validation rules, UI updates, and data helper functions.

3. Destructuring assignment
- Form values are extracted using destructuring from `Object.fromEntries(new FormData(form).entries())`.
- Destructuring is also used when unpacking validation context and values for better readability.

4. Maps and Sets usage
- `Map` is used for:
  - validation rule collections (field -> validation function)
  - user lookup by normalized username
  - login-attempt tracking records
- `Set` is used for:
  - unique email tracking
  - unique registration error message collection
  - normalized registered username collection after updates
- Reasoning: `Map` and `Set` provide clear intent and efficient lookups for keyed and unique data, which is central to registration/login validation.

5. Error handling techniques
- `try-catch` is used in registration and login submit flows.
- A custom `LabValidationError` class is thrown for expected validation failures and handled separately from unexpected runtime failures.
- JSON parsing and localStorage interaction are protected with safe parsing and fallback recovery.

6. Validation and UX behavior
- Registration checks:
  - Email format with TLD length 2-8 and uniqueness
  - Username rules (no starting digit, no special chars/spaces, uniqueness)
  - Password rules (>=12 chars, uppercase/lowercase/number/special, additional safety checks)
  - Confirm Password match
- Login checks:
  - Successful and unsuccessful login simulation against the JSON user database
  - Temporary lockout after repeated failures
- DOM event listeners provide real-time field feedback and clear banner messages.

Testing Summary
- Manual browser testing performed for:
  - valid/invalid registration combinations
  - duplicate username/email rejection
  - successful registration and console success logs
  - successful and unsuccessful login attempts
  - lockout messaging after repeated login failures
  - both pages loading with shared CSS and script modules

Sources / Attribution
- No external code or images were used.
