# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

STR-Web (StrasTaRoute Web) is an Angular 20 application for managing and planning sporting events. It provides event organizers with interactive mapping, safety equipment management, team coordination, and data export features.

## Common Commands

```bash
# Development
npm start                 # Start dev server at http://localhost:4200

# Build
npm run build             # Production build (outputs to dist/)

# Testing
npm run test              # Run unit tests (headless Chrome, single run)
npm run test:cov          # Run tests with coverage report

# Code Quality
npm run lint              # Run ESLint
npm run lint:check        # Check linting (same as lint)
npm run format            # Format code with Prettier
npm run format:check      # Check formatting without fixing
```

## Architecture

### Path Aliases (tsconfig.json)
- `@app/*` → `src/app/*`
- `@services/*` → `src/app/services/*`
- `@interfaces/*` → `src/app/interfaces/*`
- `@env/*` → `src/environments/*`

### Application Structure

**Routes** (`app.routes.ts`):
- `/auth` - Authentication (login/signup)
- `/home/demonstration` - Event list view
- `/home/demonstration/:id` - Event detail with interactive map
- `/home/management/employees` - Employee management
- `/home/management/teams` - Team management

**Core Modules**:
- `authentication/` - Login/signup components
- `home/body/demonstration/` - Event management with interactive Leaflet/MapLibre map
- `home/body/teams/` - Team and employee management
- `modals/` - Shared modal dialogs (equipment placement, timeline, sync)
- `services/` - API services, authentication, interceptors

**Services Organization**:
- `services/API/` - Backend API calls (Equipment, POI endpoints)
- `services/Authentication/` - Auth state management
- `services/Interceptors/` - HTTP request interceptor and AuthGuard
- `services/Demonstration/` - Event state management
- `services/map/` - Map interaction logic
- `services/Teams/` - Team/employee state

### Key Data Types (`interfaces/response-types.ts`)
- `IDemonstration` - Event with routes, geometries, equipment placements, teams
- `IEquipment` / `IEquipmentPlacement` - Safety equipment and its map placement
- `IPointOfInterest` / `IWarningPoints` - Map markers
- `ITeam` / `ITeamMember` - Team structure

## Coding Conventions

- Component prefix: `app-` (kebab-case for elements)
- Directive prefix: `app` (camelCase)
- Styles: SCSS with Angular inline style language
- Strict TypeScript mode enabled
- ESLint with Angular recommended rules
- Prettier for formatting (100 char width, single quotes)

## Environment Setup

Create `src/environments/environment.ts` and `environment.prod.ts` with required API variables (see INSTALL.md). Environment variables are documented in the project's Notion.

## Testing

Tests use Karma with Jasmine, running in headless Chrome. Coverage reports output to `coverage/` in HTML and Cobertura formats.