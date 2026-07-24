# Deployment Guide

This document describes how to deploy Padhaku-Core to Cloudflare Workers staging and production environments.

---

## 1. Prerequisites
- Install Cloudflare Wrangler globally:
```bash
npm install -g wrangler
```
- Login to your Cloudflare account:
```bash
wrangler login
```

## 2. Deploying Staging & Production Profiles

```bash
# 1. Deploy Staging
wrangler deploy --env staging

# 2. Deploy Production
wrangler deploy --env production
```

## 3. Database Migrations
Run D1 migration commands:
```bash
wrangler d1 migrations apply DB --remote
```
