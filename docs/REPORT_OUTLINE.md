# Project Report Outline

Your report must follow the **prescribed Sai University project-report format**. Copy this content into that template (cover page, certificate, declaration, etc. come from the university format).

## 1. Introduction and Objectives
Problem: students lose belongings on campus and finders cannot locate owners. Objectives: build a responsive, database-driven portal to report, search, claim and track items.

## 2. System Design
- Architecture: browser (HTML/CSS/JS modules) -> Express REST API -> MongoDB.
- Users: visitor, registered user, admin. Use-case and data-flow diagrams (draw in draw.io).
- Page list: Home, Browse, Post item, Item detail (claim + comments), Login, Register, Dashboard, Admin.

## 3. Implementation
- Frontend: semantic HTML5, form validation, responsive CSS grid/flex, ES modules, Fetch API, async/await, DOM building without innerHTML (XSS safe).
- Backend: Express routers, middleware (helmet, rate limit, JWT auth, role checks, multer, error handler).
- Security: bcrypt hashing, JWT, authorization checks per route, regex escaping in search, file type and size limits.
- Custom feature: duplicate-item alert and date sorting.

## 4. Database Design
Collections: users, items, claims, comments. Include a table of fields, types and relations (item.owner -> user, claim.item/claimant, comment.item/author) and the unique index on (item, claimant).

## 5. Screenshots
Home, Browse with filters, Post form with duplicate alert, Item detail with comments, Claim flow, User dashboard, Admin dashboard, mobile view.

## 6. Testing
Postman: table of the 26 test cases (ID, endpoint, input, expected, actual, pass/fail) plus runner screenshot. Mention manual responsive testing.

## 7. Deployment
Platform (Render + Atlas), environment variables, live URL, GitHub link.

## 8. Results and Conclusion
Requirements met, limitations (no email notifications, images capped at 2 MB), future work (notifications, campus map, image matching).

## 9. References
Express, MongoDB/Mongoose, MDN, JWT, Render docs, Postman docs.

## 10. AI-Use Disclosure
State which parts were AI-assisted and what you changed or verified yourself.
