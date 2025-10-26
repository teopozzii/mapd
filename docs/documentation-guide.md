# Documentation Overview

This directory contains comprehensive documentation for the Trip Manager application to support effective RAG (Retrieval-Augmented Generation) and maintain code quality as the project grows.

## Documentation Files

### For LLMs (Technical Context)
- **`log.md`** - Complete development history and technical implementation details
- **`architecture.md`** - System architecture, dependencies, and breaking change risk areas
- **`component-contracts.md`** - Detailed contracts for all components, required patterns, and interfaces
- **`change-checklist.md`** - Comprehensive checklist to prevent breaking changes

### For Humans (User Guide)
- **`guide.md`** - Beginner-friendly guide for running, understanding, and modifying the app

## How to Use This Documentation

### Before Making Changes
1. **Read `change-checklist.md`** - Follow the checklist for your type of change
2. **Check `architecture.md`** - Understand which components might be affected
3. **Review `component-contracts.md`** - Ensure you're following established patterns

### After Making Changes
1. **Update relevant documentation** - Keep docs in sync with code changes
2. **Run through testing checklist** - Verify nothing broke
3. **Commit documentation updates** - Include doc updates in the same commit

### For New Features
1. **Follow existing patterns** from `component-contracts.md`
2. **Update `architecture.md`** if adding new dependencies
3. **Add to `change-checklist.md`** if creating new patterns
4. **Update both `log.md` and `guide.md`**

## Documentation Maintenance Commitment

**Every code change, no matter how small, should include documentation updates.**

This ensures:
- RAG remains effective as the codebase grows
- Breaking changes are prevented through systematic checks
- New developers (human or AI) can quickly understand the system
- The project remains maintainable long-term

## Quick Reference

### High-Risk Change Areas (Require Extra Care)
- `TripContext.jsx` - Central state management
- Multi-itinerary selection logic
- Modal z-index system
- Date sorting logic

### Safe Change Areas
- Individual page styling
- Static content
- Icon changes
- Adding new form fields (following patterns)

### Emergency Contacts
- Check `change-checklist.md` for rollback procedures
- All breaking change risks documented in `architecture.md`
- Component interfaces documented in `component-contracts.md`