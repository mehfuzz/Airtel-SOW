# Airtel SCM - SOW Form with AI Validation

## Problem Statement
Create a SOW (Statement of Work) form for users to submit to buyers at Airtel SCM, with mandatory AI check to ensure necessary fields are complete and make sense before submission.

## Architecture
- **Frontend**: React + Tailwind + Shadcn UI + Framer Motion + Phosphor Icons
- **Backend**: FastAPI + MongoDB + emergentintegrations (Claude Sonnet 4.5)
- **Database**: MongoDB (sow_documents collection)
- **AI**: Claude Sonnet 4.5 via Emergent Universal Key

## User Personas
- **SCM Procurement Staff**: Fills SOW forms to submit to Airtel buyers
- **Buyers**: Reviews submitted SOWs (future)

## Core Requirements
- Multi-section SOW form (Project, Vendor, Scope, Deliverables, Timeline, Budget, Terms)
- Mandatory AI validation before submission (completeness, logical consistency, business context)
- Dashboard to view submitted SOWs
- Detail view for individual SOWs

## What's Been Implemented (2026-04-17)
- [x] Full SOW form with 7 sections and dynamic deliverables
- [x] AI validation via Claude Sonnet 4.5 (real, not mocked)
- [x] Split-screen layout: form left, AI terminal right
- [x] Submit button only enabled after AI validation passes
- [x] Dashboard listing all submitted SOWs
- [x] SOW detail page with validation results
- [x] Navigation between Create SOW and Dashboard
- [x] All backend APIs: validate, submit, list, detail

## Prioritized Backlog
### P0 (Critical) - DONE
- SOW form + AI validation + submission

### P1 (Important)
- Authentication (JWT-based for Airtel staff)
- PDF export of SOW
- SOW status workflow (draft, submitted, approved, rejected)

### P2 (Nice to Have)
- Email notifications on SOW submission
- SOW revision history/versioning
- Search & filter on dashboard
- Bulk export

## Next Tasks
- Add user authentication
- Add PDF export functionality
- Add SOW status workflow with approval chain
