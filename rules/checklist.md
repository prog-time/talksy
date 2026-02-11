# Checklist & Roadmap

## Pre-Publish Checklist

- [ ] All dependencies in package.json are up to date
- [ ] TypeScript types are correct and exported
- [ ] README.md is complete and clear
- [ ] .env.example is created with placeholder values
- [ ] SQL migrations are tested on a fresh Supabase project
- [ ] Widget builds without errors (`npm run build`)
- [ ] Bundle size is under 100KB gzipped
- [ ] RLS policies are configured and tested
- [ ] Realtime subscriptions work reliably
- [ ] Integration tested on a real website
- [ ] MIT license file is present
- [ ] .gitignore excludes .env, node_modules, dist
- [ ] GitHub Actions for CI/CD (optional)

## Future Improvements

### 1. Comment Moderation
- Admin panel for moderation
- Automatic spam filter
- Report system

### 2. Reply Functionality
- Threaded comment structure
- User mentions (@mentions)
- Reply notifications

### 3. Extended Authentication
- OAuth via GitHub
- Anonymous comments with CAPTCHA
- Two-factor authentication

### 4. Analytics
- Comment counter
- Activity statistics
- Data export

### 5. Integrations
- Webhooks for events
- REST API for external applications
- Plugins for popular CMS platforms (WordPress, Webflow)
