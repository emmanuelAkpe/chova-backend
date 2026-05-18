# CHOVA Backend — Project Overview

## What It Is

CHOVA backend is the service layer for the realtime dining platform. It provides REST APIs, Socket.IO event delivery, order queue lifecycle enforcement, and session management for the frontend.

## Users

- **Operator** — authenticates, manages restaurant menu, accepts and advances orders.
- **Guest** — enters a session via QR, places orders, receives realtime status updates.

## Core Flow

QR scan → session creation → order placement → queue lifecycle → realtime status events → session end.

## Scope

**In scope**
- REST API under `/api/v1/`
- Socket.IO room-based realtime delivery
- Order workflow and queue lifecycle enforcement
- Auth, capability checks, and error handling
- Zod validation at system boundaries

**Out of scope**
- Frontend UI implementation
- POS, delivery, or reservation workflows
- External payment or fulfillment integration
