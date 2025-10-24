# Twenty CRM Railway Deployment Guide

## Project Information

- **Project Name**: twenty-crm
- **Project ID**: cda9fd62-f906-45fd-9c42-73561a5f319c
- **Service Name**: Twenty
- **Service ID**: 1b704fbb-440a-4aaa-b81a-3c871db81617
- **Environment**: production (68ad21bb-fe42-4071-8fc8-8d2cd0cea428)
- **Domain**: https://test.crm.angadi.ai
- **Wildcard Domain**: *.crm.angadi.ai

## Railway CLI Setup

### Authentication
```bash
# Railway CLI version
railway --version  # v4.6.3

# Config location
~/.railway/config.json

# Current authentication token
# Token: 9270f09f-5aed-4d62-9f8f-c69538a8f613
```

### Basic Commands
```bash
# Check project status
railway status

# View environment variables
railway variables
railway variables --kv  # Key-value format
railway variables --json  # JSON format

# Set environment variables
railway variables --set "KEY=VALUE"

# View logs
railway logs  # Deployment logs
railway logs --build  # Build logs

# Deploy application
railway up  # Deploy with logs
railway up --detach  # Deploy without logs

# Check domain configuration
railway domain

# Link project to directory
railway link --project <PROJECT_ID> --environment <ENV_ID> --service <SERVICE_ID>
```

## Issue Resolution (September 30, 2025)

### Problem
The frontend at `https://test.crm.angadi.ai` was showing "backend unreachable" error because it was trying to connect to `https://twenty-production-3e99.up.railway.app`, which returned a 404 "Application not found" error.

### Root Cause
The `REACT_APP_SERVER_BASE_URL` build-time environment variable was not configured in Railway, causing the frontend to use an incorrect backend URL during the Docker build process.

### Solution Applied
1. Set `REACT_APP_SERVER_BASE_URL=https://test.crm.angadi.ai`
2. Updated `SERVER_URL=https://test.crm.angadi.ai` (previously was using wildcard `*.crm.angadi.ai`)
3. Triggered new deployment to rebuild frontend with correct configuration

### Commands Used
```bash
# Set environment variables
railway variables --set "SERVER_URL=https://test.crm.angadi.ai" --set "REACT_APP_SERVER_BASE_URL=https://test.crm.angadi.ai"

# Verify changes
railway variables --kv | grep -E "SERVER_URL|REACT_APP"

# Trigger deployment
railway up --detach
```

## Environment Variables Configuration

### Required Variables

#### Database Configuration
```bash
PG_DATABASE_URL=postgres://postgres:sKtveckpRTEDynHHYGTWDTFlcZmXJGKe@postgres.railway.internal:5432/postgres
REDIS_URL=redis://default:kNEJDnRpdHAqSBbZalKXceHIeWOsKfcG@redis.railway.internal:6379?family=0
```

#### Application Secrets
```bash
APP_SECRET=ERgHqBsMoiDoNPnnqyomDyKIzCiJtaHd
```

#### Server Configuration
```bash
NODE_PORT=3000
PORT=3000
SERVER_URL=https://test.crm.angadi.ai
REACT_APP_SERVER_BASE_URL=https://test.crm.angadi.ai
```

#### Storage Configuration
```bash
STORAGE_TYPE=local
STORAGE_LOCAL_PATH=data
RAILWAY_VOLUME_ID=53c15716-cc1f-4a09-a2cc-489b9ddf4d96
RAILWAY_VOLUME_MOUNT_PATH=/app/packages/twenty/data
RAILWAY_VOLUME_NAME=twenty-volume
```

#### Feature Flags
```bash
IS_MULTIWORKSPACE_ENABLED=true
DISABLE_CRON_JOBS_REGISTRATION=false
DISABLE_DB_MIGRATIONS=false
ENABLE_ALPINE_PRIVATE_NETWORKING=true
```

#### Railway System Variables (Auto-generated)
```bash
RAILWAY_ENVIRONMENT=production
RAILWAY_ENVIRONMENT_ID=68ad21bb-fe42-4071-8fc8-8d2cd0cea428
RAILWAY_ENVIRONMENT_NAME=production
RAILWAY_PRIVATE_DOMAIN=twenty.railway.internal
RAILWAY_PROJECT_ID=cda9fd62-f906-45fd-9c42-73561a5f319c
RAILWAY_PROJECT_NAME=twenty-crm
RAILWAY_PUBLIC_DOMAIN=*.crm.angadi.ai
RAILWAY_SERVICE_ID=1b704fbb-440a-4aaa-b81a-3c871db81617
RAILWAY_SERVICE_NAME=Twenty
RAILWAY_SERVICE_TWENTY_URL=*.crm.angadi.ai
RAILWAY_STATIC_URL=*.crm.angadi.ai
```

### Complete Variables List
```bash
APP_SECRET=ERgHqBsMoiDoNPnnqyomDyKIzCiJtaHd
DISABLE_CRON_JOBS_REGISTRATION=false
DISABLE_DB_MIGRATIONS=false
ENABLE_ALPINE_PRIVATE_NETWORKING=true
IS_MULTIWORKSPACE_ENABLED=true
NODE_PORT=3000
PG_DATABASE_URL=postgres://postgres:sKtveckpRTEDynHHYGTWDTFlcZmXJGKe@postgres.railway.internal:5432/postgres
PORT=3000
REACT_APP_SERVER_BASE_URL=https://test.crm.angadi.ai
REDIS_URL=redis://default:kNEJDnRpdHAqSBbZalKXceHIeWOsKfcG@redis.railway.internal:6379?family=0
SERVER_URL=https://test.crm.angadi.ai
STORAGE_LOCAL_PATH=data
STORAGE_TYPE=local
```

## Docker Build Configuration

### Build Arguments
The Dockerfile uses `REACT_APP_SERVER_BASE_URL` as a build argument that must be set during the build process:

```dockerfile
# Build the front
FROM common-deps AS twenty-front-build

ARG REACT_APP_SERVER_BASE_URL

COPY ./packages/twenty-front /app/packages/twenty-front
COPY ./packages/twenty-ui /app/packages/twenty-ui
COPY ./packages/twenty-shared /app/packages/twenty-shared
RUN npx nx build twenty-front

# Final stage
FROM node:24-alpine AS twenty

ARG REACT_APP_SERVER_BASE_URL
ENV REACT_APP_SERVER_BASE_URL=$REACT_APP_SERVER_BASE_URL
```

**Important**: `REACT_APP_SERVER_BASE_URL` is a build-time variable. Any changes require a rebuild and redeployment.

## Health Check

### Backend Health Endpoint
```bash
curl https://test.crm.angadi.ai/healthz
# Response: {"status":"ok","info":{},"error":{},"details":{}}
```

### Check Service Status
```bash
# HTTP headers
curl -I https://test.crm.angadi.ai/api

# Full health check
curl -s https://test.crm.angadi.ai/healthz | jq .
```

## Using Twenty CRM

### Access URLs
- **Frontend**: https://test.crm.angadi.ai
- **Backend API**: https://test.crm.angadi.ai/api
- **GraphQL Playground**: https://test.crm.angadi.ai/graphql
- **Health Check**: https://test.crm.angadi.ai/healthz

### First Time Setup

1. **Access the application**
   - Navigate to https://test.crm.angadi.ai
   - Ensure JavaScript is enabled in your browser

2. **Create an account**
   - Multi-workspace is enabled (`IS_MULTIWORKSPACE_ENABLED=true`)
   - Follow the onboarding process

3. **Configure your workspace**
   - Set up your organization details
   - Invite team members
   - Configure integrations (if needed)

### Features Available

#### Core CRM Features
- **Contacts Management**: Manage people and companies
- **Opportunities Pipeline**: Track deals and sales
- **Tasks & Activities**: Organize your work
- **Notes**: Capture important information
- **Custom Objects**: Create custom data models

#### Integrations
- Email sync (if configured)
- Calendar integration (if configured)
- Messaging providers (Gmail, Microsoft - if enabled)

#### Workflow Automation
- Background job processing with BullMQ
- Cron job scheduling (16 jobs registered):
  - MessagingMessagesImport
  - MessagingMessageListFetch
  - MessagingOngoingStale
  - CalendarEventListFetch
  - CalendarEventsImport
  - CalendarOngoingStale
  - CleanupOrphanedFiles
  - CheckCustomDomainValidRecords
  - CheckPublicDomainsValidRecords
  - WorkflowCronTrigger
  - WorkflowRunEnqueue
  - WorkflowHandleStaledRuns
  - WorkflowCleanWorkflowRuns
  - CronTrigger
  - CleanSuspendedWorkspaces
  - CleanOnboardingWorkspaces

### Data Storage
- **Database**: PostgreSQL (managed by Railway)
- **Cache**: Redis (managed by Railway)
- **File Storage**: Local storage on volume mount at `/app/packages/twenty/data`
- **Volume**: `twenty-volume` (53c15716-cc1f-4a09-a2cc-489b9ddf4d96)

## Deployment Process

### Automatic Deployments
Railway automatically deploys when:
- Code is pushed to the connected repository
- Environment variables are updated (if they affect build)
- Manual deployment is triggered

### Manual Deployment
```bash
# From project directory
cd /Users/jsphdnl/ai-free/several-routes/twenty

# Deploy with logs
railway up

# Deploy in background
railway up --detach

# Check deployment status
railway status

# View deployment logs
railway logs

# View build logs
railway logs --build
```

### Build Process
1. **Common Dependencies** (node:24-alpine)
   - Install dependencies with Yarn
   - Reset Nx cache

2. **Backend Build** (twenty-server-build)
   - Build twenty-server package
   - Focus production dependencies

3. **Frontend Build** (twenty-front-build)
   - Build twenty-front package with `REACT_APP_SERVER_BASE_URL`
   - Build twenty-ui components

4. **Final Image** (node:24-alpine)
   - Combine backend and frontend builds
   - Serve frontend from backend's static files
   - Run migrations and start server

### Deployment Timeline
- Typical build time: 5-10 minutes
- Includes dependency installation, compilation, and Docker image creation

## Troubleshooting

### Backend Unreachable Error
**Symptoms**: Frontend shows "backend unreachable" or connection errors

**Solution**:
1. Check `REACT_APP_SERVER_BASE_URL` is set correctly
2. Verify `SERVER_URL` matches your domain
3. Trigger rebuild: `railway up --detach`
4. Wait for build to complete (5-10 minutes)

### Check Variables
```bash
# View all variables
railway variables --kv

# Check specific variables
railway variables --kv | grep -E "SERVER_URL|REACT_APP"
```

### Check Logs
```bash
# Recent deployment logs
railway logs | tail -50

# Build logs
railway logs --build

# Filter logs
railway logs | grep -i error
```

### Database Connection Issues
**Symptoms**: Application fails to start, database connection errors in logs

**Solution**:
1. Verify `PG_DATABASE_URL` is correct
2. Check PostgreSQL service is running in Railway dashboard
3. Verify internal networking is enabled: `ENABLE_ALPINE_PRIVATE_NETWORKING=true`

### Redis Connection Issues
**Symptoms**: Caching errors, session issues

**Solution**:
1. Verify `REDIS_URL` is correct
2. Check Redis service is running in Railway dashboard
3. Test connection: `redis-cli -u $REDIS_URL ping`

## Monitoring

### Check Application Status
```bash
# Service status
railway status

# Health check
curl https://test.crm.angadi.ai/healthz

# API availability
curl -I https://test.crm.angadi.ai/api
```

### View Logs
```bash
# Real-time logs
railway logs

# Last 50 lines
railway logs | tail -50

# Search logs
railway logs | grep "ERROR"
```

### Railway Dashboard
View detailed metrics and logs at:
https://railway.com/project/cda9fd62-f906-45fd-9c42-73561a5f319c/service/1b704fbb-440a-4aaa-b81a-3c871db81617

## Additional Configuration

### Optional Environment Variables

For production use, you may want to configure:

```bash
# Authentication Providers
AUTH_GOOGLE_ENABLED=false
AUTH_GOOGLE_CLIENT_ID=your_client_id
AUTH_GOOGLE_CLIENT_SECRET=your_client_secret
AUTH_GOOGLE_CALLBACK_URL=https://test.crm.angadi.ai/auth/google/redirect

AUTH_MICROSOFT_ENABLED=false
AUTH_MICROSOFT_CLIENT_ID=your_client_id
AUTH_MICROSOFT_CLIENT_SECRET=your_client_secret
AUTH_MICROSOFT_CALLBACK_URL=https://test.crm.angadi.ai/auth/microsoft/redirect

# Email Configuration
EMAIL_DRIVER=smtp
EMAIL_FROM_ADDRESS=noreply@angadi.ai
EMAIL_SMTP_HOST=your_smtp_host
EMAIL_SMTP_PORT=587
EMAIL_SMTP_USER=your_smtp_user
EMAIL_SMTP_PASSWORD=your_smtp_password

# Security
IS_EMAIL_VERIFICATION_REQUIRED=true
AUTH_PASSWORD_ENABLED=true

# Monitoring
SENTRY_DSN=your_sentry_dsn
SENTRY_ENVIRONMENT=production

# Rate Limiting
API_RATE_LIMITING_TTL=60
API_RATE_LIMITING_LIMIT=100
```

## Security Notes

1. **Secrets**: All secrets in this document should be rotated if this file is shared publicly
2. **Database**: PostgreSQL credentials are for Railway internal networking only
3. **Redis**: Redis credentials are for Railway internal networking only
4. **APP_SECRET**: Used for encryption and signing - must be kept secure
5. **Tokens**: Railway CLI token should be kept secure and not committed to git

## Support & Resources

- **Twenty Documentation**: https://docs.twenty.com
- **Railway Documentation**: https://docs.railway.app
- **GitHub Repository**: https://github.com/twentyhq/twenty
- **Railway Project**: https://railway.com/project/cda9fd62-f906-45fd-9c42-73561a5f319c

## MinIO S3 Storage Configuration

### Persistent Bucket Storage
To ensure MinIO persists bucket metadata across restarts:

**Environment Variables**:
```bash
# MinIO Credentials
MINIO_ROOT_USER=twentycrm
MINIO_ROOT_PASSWORD=QuwTi0fCFqxPPNLH

# Railway Configuration
PORT=9000
MINIO_VOLUMES=/data
MINIO_BROWSER=on

# Optional: Override start command
RAILWAY_RUN_COMMAND=minio server /data --console-address ':9001'
```

**Volume Configuration**:
- Volume Name: `minio-volume`
- Mount Path: `/data`
- Purpose: Stores both bucket data and metadata

**Twenty CRM S3 Configuration**:
```bash
STORAGE_TYPE=s3
STORAGE_S3_REGION=us-east-1
STORAGE_S3_ENDPOINT=https://minio-production-7a1c.up.railway.app
STORAGE_S3_NAME=twenty
STORAGE_S3_ACCESS_KEY_ID=twentycrm
STORAGE_S3_SECRET_ACCESS_KEY=QuwTi0fCFqxPPNLH
```

### Creating MinIO Bucket
After MinIO deployment:
```bash
# Install MinIO client
curl -O https://dl.min.io/client/mc/release/darwin-arm64/mc
chmod +x mc

# Configure MinIO alias
./mc alias set minio https://minio-production-7a1c.up.railway.app twentycrm QuwTi0fCFqxPPNLH

# Create bucket
./mc mb minio/twenty --ignore-existing

# Set bucket policy (optional)
./mc anonymous set download minio/twenty
```

## Changelog

### 2025-10-24
- Fixed MinIO bucket persistence issue by setting `MINIO_VOLUMES=/data`
- Added `PORT=9000` for Railway proxy compatibility
- Configured persistent volume mount at `/data` for bucket metadata
- Added MinIO S3 storage configuration documentation

### 2025-09-30
- Fixed "backend unreachable" error by setting `REACT_APP_SERVER_BASE_URL`
- Updated `SERVER_URL` from wildcard to specific domain
- Triggered fresh deployment with correct build configuration
- Documented complete Railway setup and configuration
