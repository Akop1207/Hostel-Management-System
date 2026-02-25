# 🏥 Hostel Management System (HMS) - End-to-End Workflow

Welcome to the **HMS Workflow Manual**. This document outlines the step-by-step lifecycle of users and data within the system, from registration to checkout.

---

## 1. 🔑 Authentication & Onboarding
The journey starts with user identity management.
- **Registration**: New students sign up with their basic details. By default, they are assigned the `student` role.
- **Profile Completion**: Upon first login, students are encouraged to complete their profiles in the **Update Profile** section. 
    - *Required Fields*: Emergency contact, Guardian info (Name, Relation, Phone), and Permanent Address.
    - *Why?* This data is critical for Warden records and emergency situations.
- **Role Management**: Admins and Wardens are pre-configured in the database or promoted by existing Admins.

## 2. 🏠 Room & Inventory Management (Warden/Admin)
Before students can move in, the hostel must be configured.
- **Creating Rooms**: Wardens use the **Create Room** portal to add rooms.
    - *Attributes*: Room Number, Type (Single/Double/Triple), AC/Non-AC, and Monthly Rent.
- **Capacity Tracking**: The system automatically tracks `occupiedBeds` vs `capacity`. Rooms are marked `available`, `maintenance`, or `occupied`.

## 3. 🛌 Room Assignment (The Core Workflow)
This is the bridge between a registered user and an official resident.
1. **Student Selection**: Warden browses the **Available Students** registry (students without an active booking).
2. **Assignment**: Warden selects a room and a specific bed for the student.
3. **Automated Billing**: Upon clicking "Assign", the system performs three actions simultaneously:
    - **Security Deposit**: Generates a one-month security deposit record.
    - **Rent Schedule**: Generates monthly rent records for the entire `stayMonths` duration.
    - **Real-time Alert**: Student receives a socket notification and an in-app alert about their new room.

## 4. 💳 Payment Lifecycle & Warden Verification
The system enforces strict financial discipline.
- **Status Flow**: `pending` → `completed` (or `cancelled`/`failed`).
- **Payment Methods**:
    - **Online**: Integrated with **Razorpay**. Students pay via UPI/Card, and status updates to `completed` instantly via Webhooks/Verification.
    - **Cash / COD**: Student opts to pay in person. Warden must manually click **Confirm** in the `Manage Payments` ledger after receiving physical cash.
- **Late Payment Rule**:
    - If a payment is **> 1 day overdue**, the student's dashboard locks specific features and prompts for a **Delay Reason**.
    - **Warden Review**: Warden sees the reason and can **Grant Extension** (postponing the effective due date with a custom message) or **Cancel Admission**.

## 5. 📢 Notice Board & Communication
- **Broadcasting**: Wardens create "Notices" with priority levels (Low, Medium, High).
- **Visibility**: Notices appear on the student's **Notice Board** in real-time. High-priority notices are visually distinct.

## 6. 🛠️ Complaint Resolution Hub
- **Lodge**: Students raise complaints (Plumbing, Electrical, Food, etc.) with descriptions.
- **Track**: Wardens view a consolidated dashboard of complaints.
- **Resolve**: Wardens update the status (`Pending` → `In Progress` → `Resolved`). Students are notified immediately of every status change.

## 7. 🔔 Real-Time Intelligence (Sockets)
The entire platform is powered by **Socket.io**.
- **Self-Updating Dashboards**: When a student pays, the Warden's "Collected Amount" card on the dashboard updates *without a page refresh*.
- **Admin Pulse**: Any room status change, new user registration, or complaint instantly updates the Admin Dashboard's "Registry Pulse" table.

## 8. 🚪 Checkout & Termination
- **Completion**: When a student's stay ends, the Warden marks the booking as `completed`.
- **Cancellation**: If admission is cancelled due to non-payment, the system:
    - Frees up the room bed.
    - Marks all future pending payments as `cancelled`.
    - Updates room availability status in real-time.

---
*HMS – Built for efficiency, transparency, and real-time reliability.*
