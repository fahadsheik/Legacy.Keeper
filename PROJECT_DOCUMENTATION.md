# Legacy Keeper - Project Documentation

## 1. Requirements Analysis

### 2.1 Stakeholder Requirements
The Legacy Keeper platform serves multiple distinct stakeholders, each with specific needs:
*   **Regular Users:** Require a highly secure, centralized platform to store, manage, and optionally share personal, financial, family, and health records. They need mechanisms to assign trusted individuals (nominees/trustees) to access their digital legacy.
*   **System Administrators:** Need a segregated, secure dashboard to manage the platform comprehensively. This includes overseeing operations, managing affiliate programs, and auditing system activity.
*   **Nominees and Trustees:** Require intuitive workflows to receive invitations, verify their identity, and access specific user records upon receiving appropriate permissions.
*   **Affiliates / Partners:** Need an automated system to track their referrals, monitor commission earnings, and request payouts.
*   **Operations Team:** Requires tools to manage assigned user support tasks, system maintenance, and content moderation.

### 2.2 Functional Requirements
*   **Separated Authentication and Routing:** Distinct login pages (`/` for users, `/admin/login` for admins) with dedicated, isolated dashboards (`/dashboard` and `/admin/dashboard`).
*   **User Dashboard Modules:** Comprehensive modules for:
    *   **Finance:** Transactions, Debts & Loans, Deposits & Investments, Documents Store.
    *   **Family & Health:** Insurance, Health Records, Family Vaults, Digital Accounts.
    *   **Financial Planning:** Wills & Successions, Business Plans.
    *   **Trust Management:** Reminders, Requests, Nominees, and Trustees management.
    *   **Communication:** Special messages broadcast between users.
*   **Admin Dashboard Modules:**
    *   **Affiliate Management:** Generating referral codes, tracking referrals, computing commissions, and handling payout approvals.
    *   **Operations Management:** Assigning operational tasks, updating task statuses, and tracking time spent.
    *   **Team Management:** Role assignment (Super Admin, Operations Manager, Affiliate Manager, Support Agent).
*   **Notifications:** Real-time updates for system alerts and invitations.
*   **Activity Logging:** Comprehensive audit trails for all administrative and operational actions.

### 2.3 Non-Functional Requirements
*   **Security:** Enforced via Supabase Row Level Security (RLS) policies ensuring users only access their own data. Protected application routes and robust API middleware to restrict unauthorized access.
*   **Performance:** Proper database indexing (e.g., UUID primary keys, indexed emails and foreign keys) for rapid querying. Lazy loading and optimized API handlers on the frontend to ensure a responsive UI.
*   **Scalability:** Extensible PostgreSQL database schema designed to support large user bases, high volumes of file attachments, and complex relationship mapping.
*   **Usability:** A consistent, responsive UI (desktop and mobile) featuring standardized color-coding for data states (e.g., Green for active, Red for suspended) and intuitive tabbed interfaces using Radix UI/Tailwind CSS.

---

## 3. Methodology

### 3.1 Key Components and Workflow
The platform is built using a modern stack consisting of a **Next.js** frontend and a **Supabase (PostgreSQL)** backend.

*   **Architecture Workflow:** 
    1.  **Client Interaction:** Users interact with Next.js React components (e.g., filling out a transaction form or approving a payout).
    2.  **API/Server Action:** The frontend triggers secure API routes or Next.js server actions.
    3.  **Middleware & Validation:** The system verifies the user's session and checks their specific role/permissions in the `admin_user_roles` or `user_roles` junction tables.
    4.  **Database Transaction:** Queries are executed against Supabase. RLS policies act as the final defense layer to ensure data security.
    5.  **UI Update:** Database responses flow back, updating the user interface in real-time.
*   **Affiliate Workflow:** When a new user signs up via an affiliate link, a Postgres function matches the `referral_code`. The `affiliate_referrals` table logs the conversion, and database triggers automatically update the total commission earned for the affiliate. Admins then review and approve payouts via the Admin Dashboard.
*   **Task Management Workflow:** Operations Managers create tasks assigning them to specific `user_id`s with expected due dates and priorities. Operators update the status from 'pending' to 'in_progress' and eventually to 'completed', with every state change recorded in the `operations_activity_log`.

### 3.2 Additional Services
*   **Automated Postgres Functions & Triggers:** Used to generate unique alphanumeric referral codes natively in the database and automatically synchronize affiliate statistic counters (e.g., `update_affiliate_stats()`).
*   **Robust Notification System:** Handles asynchronous alerts such as 'invitation_sent' or 'invitation_received', storing rich JSON payloads for detailed rendering.
*   **Data Integrity Mechanisms:** Structured foreign-key constraints with `ON DELETE CASCADE` features to prevent orphaned records if a user deletes their account.
*   **File Storage Management:** Utilization of database paths (`attachment_url`, `government_id_url`) to map securely to cloud-stored documents and images.

---

## 5. Results and Discussions

The implementation of Legacy Keeper successfully bridges the gap between personal legacy management and an enterprise-grade administrative backbone. 
*   **Absolute Separation of Concerns:** By engineering completely independent UI flows and authentication middleware for users and admins, the system mitigates the risk of privilege escalation.
*   **Flexible Access Control:** The implementation of the Nominee/Trustee invitation system acts efficiently to share highly sensitive data (like Wills, Digital Accounts, and Health Records) only when specific conditions are met, fulfilling the core promise of a "Legacy Vault".
*   **Operational Efficiency:** Incorporating the Operations and Affiliate programs directly into the same database ecosystem avoids the need for external tooling, reducing overhead. The Operations team has a unified view of support tickets, and Affiliates can transparently track their growth.
*   **Security Posture:** With Supabase RLS policies effectively walling off data at the row level, the system successfully ensures that user privacy is cryptographically enforced at the database level rather than just the application layer.

---

## 6. Future Work - Admin Dashboard

While the current Admin Dashboard is fully functional and secure, the roadmap for future enhancements includes:
*   **Advanced Analytics & Reporting:** Developing comprehensive data visualization charts to track sign-up velocity, demographic statistics, and affiliate conversion rates over time.
*   **Automated Workflows:** Implementing scheduled cron tasks for autonomous system maintenance, automated reminder emails for pending operations tasks, and threshold-based alerts (e.g., warning when payout requests exceed a specific amount).
*   **API Integrations:** Building secure webhooks and REST endpoints to integrate the Admin Dashboard with third-party tools (e.g., CRM systems to manage affiliate communications, or external payment gateways for automated payout execution).
*   **Bulk Actions Framework:** Designing UI flows that allow Super Admins to perform bulk status updates (e.g., suspending a batch of fraudulent affiliate accounts or bulk-assigning support tickets) to increase efficiency.
*   **Native Mobile Admin App:** Developing a streamlined mobile application specifically for Operations Managers to track and act on high-priority system alerts on the go.

---

## 7. Additional Contributions

During the lifecycle of this project development, several additional technical contributions were embedded into the foundations of the system:
*   **Resilient Database Migration Scripts:** Creation of comprehensive `.sql` scripts (such as `CREATE_ADMIN_USER.sql` and operations migration schemas) allowing for rapid, reproducible staging and production deployments.
*   **Activity Logging Standard:** Establishment of a universal `operations_activity_log` tracking model that captures 'old' and 'new' JSON state differences alongside IP Address and User Agents for stringent compliance audits.
*   **Design System & UX Patterns:** Strict adherence to color-coded status badges, responsive mobile-first layouts, and lazy-loaded tables resulting in a highly polished, premium user interface utilizing Radix UI and Tailwind CSS.
*   **Thorough Documentation Ecosystem:** Extensive documentation covering the database structure, operational requirements, and a quick-reference guide drastically reducing the onboarding time for new developers and administrators.

---

## 8. Conclusion

Legacy Keeper represents a comprehensive, secure, and thoughtfully engineered platform combining digital legacy planning with extensive operational management. By heavily leveraging Next.js for a snappy frontend and Supabase for robust, policy-driven backend storage, the system adeptly handles complex relational data—spanning personal finances, health records, and will management. 

Furthermore, the dedicated administrative interface establishes a scalable framework for managing the platform's growth through its Affiliate and Operations team tools. With a strong architectural foundation rooted in strict access controls and performance optimization, Legacy Keeper is well-positioned for future scaling and advanced feature integration.
