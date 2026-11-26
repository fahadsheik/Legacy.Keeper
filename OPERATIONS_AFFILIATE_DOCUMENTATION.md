# Operations & Affiliate Team Pages Implementation

## Overview
This document provides comprehensive documentation for the Operations & Affiliate Team Pages implementation in Legacy Keeper. These administrative interfaces allow management of operational staff and affiliate partners with full CRUD operations, role-based access control, and comprehensive tracking capabilities.

## Architecture

### System Components
1. **Database Schema** - Enhanced tables for affiliates and operations management
2. **Admin Role System** - Hierarchical permissions and role assignments
3. **API Endpoints** - Secure administrative operations
4. **Frontend Interfaces** - Professional admin dashboards
5. **Activity Logging** - Complete audit trail for all admin actions
6. **Notification System** - Real-time updates for team members

### Data Flow
```
Admin User → Permission Check → Admin Interface → API Endpoint → Database Update → Activity Log → Notifications
```

## Database Implementation

### New Tables Created

#### 1. Affiliates Table
```sql
CREATE TABLE public.affiliates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    referral_code TEXT NOT NULL UNIQUE,
    commission_rate DECIMAL(5,2) DEFAULT 10.00,
    total_referrals INTEGER DEFAULT 0,
    total_commission_earned DECIMAL(15,2) DEFAULT 0.00,
    pending_commission DECIMAL(15,2) DEFAULT 0.00,
    paid_commission DECIMAL(15,2) DEFAULT 0.00,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending')),
    payment_method TEXT,
    payment_details JSONB DEFAULT '{}',
    notes TEXT,
    approved_by UUID REFERENCES public.users(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 2. Affiliate Referrals Table
```sql
CREATE TABLE public.affiliate_referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
    referred_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    referral_code TEXT NOT NULL,
    conversion_date TIMESTAMPTZ,
    commission_amount DECIMAL(15,2) DEFAULT 0.00,
    commission_status TEXT DEFAULT 'pending' CHECK (commission_status IN ('pending', 'approved', 'paid', 'cancelled')),
    order_value DECIMAL(15,2),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 3. Affiliate Payouts Table
```sql
CREATE TABLE public.affiliate_payouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affiliate_id UUID NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
    amount DECIMAL(15,2) NOT NULL,
    payout_method TEXT NOT NULL,
    payout_details JSONB DEFAULT '{}',
    transaction_id TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    processed_by UUID REFERENCES public.users(id),
    processed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 4. Admin Roles Table
```sql
CREATE TABLE public.admin_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 5. Admin User Roles Table
```sql
CREATE TABLE public.admin_user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    admin_role_id UUID NOT NULL REFERENCES public.admin_roles(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES public.users(id),
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, admin_role_id)
);
```

#### 6. Operations Tasks Table
```sql
CREATE TABLE public.operations_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    task_type TEXT NOT NULL CHECK (task_type IN ('user_support', 'affiliate_review', 'content_moderation', 'system_maintenance', 'compliance_check', 'other')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled', 'on_hold')),
    assigned_to UUID REFERENCES public.users(id),
    assigned_by UUID REFERENCES public.users(id),
    related_user_id UUID REFERENCES public.users(id),
    related_entity_type TEXT,
    related_entity_id UUID,
    due_date TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    estimated_hours DECIMAL(5,2),
    actual_hours DECIMAL(5,2),
    notes TEXT,
    attachments JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 7. Operations Activity Log Table
```sql
CREATE TABLE public.operations_activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operator_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB DEFAULT '{}',
    new_values JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Default Admin Roles
```sql
INSERT INTO public.admin_roles (name, description, permissions) VALUES
('Super Admin', 'Full system access', '{"all": true}'),
('Operations Manager', 'Manage operations team and tasks', '{"operations": ["read", "write", "delete"], "users": ["read", "write"], "affiliates": ["read", "write"]}'),
('Affiliate Manager', 'Manage affiliate program', '{"affiliates": ["read", "write", "approve_payouts"], "users": ["read"]}'),
('Support Agent', 'Handle user support tasks', '{"users": ["read", "write"], "tasks": ["read", "write"]}'),
('Content Moderator', 'Review and moderate content', '{"content": ["read", "write", "moderate"], "users": ["read"]}');
```

### Database Functions

#### Referral Code Generation
```sql
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TEXT AS $$
DECLARE
    code TEXT;
    exists_check INTEGER;
BEGIN
    LOOP
        code := upper(substring(md5(random()::text) from 1 for 8));
        SELECT COUNT(*) INTO exists_check FROM public.affiliates WHERE referral_code = code;
        IF exists_check = 0 THEN
            RETURN code;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;
```

#### Affiliate Statistics Update
```sql
CREATE OR REPLACE FUNCTION update_affiliate_stats()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.affiliates 
    SET 
        total_referrals = (SELECT COUNT(*) FROM public.affiliate_referrals WHERE affiliate_id = NEW.affiliate_id),
        total_commission_earned = (SELECT COALESCE(SUM(commission_amount), 0) FROM public.affiliate_referrals WHERE affiliate_id = NEW.affiliate_id AND commission_status IN ('approved', 'paid')),
        pending_commission = (SELECT COALESCE(SUM(commission_amount), 0) FROM public.affiliate_referrals WHERE affiliate_id = NEW.affiliate_id AND commission_status = 'pending'),
        updated_at = NOW()
    WHERE id = NEW.affiliate_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## Frontend Implementation

### 1. Affiliate Program Page
**Location**: `app/dashboard/admin/affiliates/page.tsx`

**Features**:
- **Comprehensive Dashboard**: Summary cards with key metrics
- **Affiliate Management**: View, search, and filter affiliate partners
- **Status Management**: Activate, suspend, or deactivate affiliates
- **Payout Processing**: Approve and process commission payouts
- **Performance Tracking**: Track referrals and commission earnings
- **Export Functionality**: Export affiliate data for reporting

**Key Components**:
- Summary statistics cards
- Searchable and filterable data table
- Status update controls
- Payout approval dialog
- Detailed affiliate information modal

### 2. Operations Team Page
**Location**: `app/dashboard/admin/operations/page.tsx`

**Features**:
- **Team Management**: View and manage operations team members
- **Task Assignment**: Create and assign operational tasks
- **Role Assignment**: Assign administrative roles to users
- **Activity Monitoring**: Track all administrative actions
- **Task Tracking**: Monitor task progress and completion
- **Performance Metrics**: View team productivity statistics

**Key Components**:
- Team member management interface
- Task creation and assignment system
- Role assignment functionality
- Activity log with detailed tracking
- Task status management

### Component Structure

#### Affiliate Client Component
**Location**: `components/dashboard/admin/affiliates/affiliates-client.tsx`

**Key Features**:
- Tabbed interface (Affiliates, Payouts)
- Real-time search and filtering
- Status management with confirmation
- Payout approval workflow
- Detailed affiliate information display
- Export functionality

#### Operations Client Component
**Location**: `components/dashboard/admin/operations/operations-client.tsx`

**Key Features**:
- Multi-tab interface (Tasks, Team, Activity Log)
- Task creation and assignment
- Role assignment system
- Activity monitoring
- Status tracking and updates

## API Endpoints

### Affiliate Management APIs

#### 1. Update Affiliate Status
**Endpoint**: `POST /api/admin/affiliates/update-status`

**Request Body**:
```typescript
{
  affiliateId: string;
  status: "active" | "inactive" | "suspended" | "pending";
}
```

**Features**:
- Permission validation
- Status update with audit logging
- Activity tracking

#### 2. Approve Payout
**Endpoint**: `POST /api/admin/affiliates/approve-payout`

**Request Body**:
```typescript
{
  affiliateId: string;
  amount: number;
  payoutMethod: string;
  notes?: string;
}
```

**Features**:
- Commission balance validation
- Payout record creation
- Balance updates
- Activity logging

### Operations Management APIs

#### 1. Create Task
**Endpoint**: `POST /api/admin/operations/create-task`

**Request Body**:
```typescript
{
  title: string;
  description?: string;
  task_type: "user_support" | "affiliate_review" | "content_moderation" | "system_maintenance" | "compliance_check" | "other";
  priority: "low" | "medium" | "high" | "urgent";
  assigned_to?: string;
  due_date?: string;
  estimated_hours?: number;
}
```

#### 2. Assign Role
**Endpoint**: `POST /api/admin/operations/assign-role`

**Request Body**:
```typescript
{
  email: string;
  admin_role_id: string;
  notes?: string;
}
```

#### 3. Update Task Status
**Endpoint**: `POST /api/admin/operations/update-task-status`

**Request Body**:
```typescript
{
  taskId: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | "on_hold";
}
```

## Security Implementation

### Role-Based Access Control (RBAC)

#### Permission System
```typescript
interface AdminRole {
  name: string;
  permissions: {
    all?: boolean;
    affiliates?: string[];
    operations?: string[];
    users?: string[];
    content?: string[];
  };
}
```

#### Permission Levels
- **all**: Full system access (Super Admin)
- **read**: View-only access
- **write**: Create and update access
- **delete**: Delete access
- **approve_payouts**: Special permission for affiliate payouts

### Row Level Security (RLS)

#### Affiliate Data Protection
```sql
CREATE POLICY "Admins can manage affiliates" ON public.affiliates
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (ar.permissions->>'all' = 'true' OR ar.permissions->'affiliates' ? 'read')
    )
);
```

#### Operations Data Protection
```sql
CREATE POLICY "Admins can manage operations" ON public.operations_tasks
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.admin_user_roles aur
        JOIN public.admin_roles ar ON aur.admin_role_id = ar.id
        WHERE aur.user_id = auth.uid() 
        AND aur.status = 'active'
        AND (ar.permissions->>'all' = 'true' OR ar.permissions->'operations' ? 'read')
    )
);
```

### Activity Logging
All administrative actions are logged with:
- Operator identification
- Action type and details
- Entity information
- Old and new values
- Timestamp and metadata
- IP address and user agent

## User Interface Design

### Design Patterns Followed

#### 1. Consistent Layout
- Header with title and action buttons
- Summary cards for key metrics
- Tabbed interface for different views
- Searchable and filterable data tables
- Modal dialogs for detailed actions

#### 2. Color Coding
- **Green**: Active, approved, completed states
- **Yellow**: Pending, warning states
- **Red**: Suspended, failed, error states
- **Blue**: In progress, processing states
- **Gray**: Inactive, neutral states

#### 3. Interactive Elements
- Status badges with color coding
- Action buttons with icons
- Search and filter controls
- Modal dialogs for complex actions
- Real-time status updates

### Responsive Design
- Mobile-first approach
- Collapsible sidebar navigation
- Responsive data tables
- Touch-friendly controls
- Optimized for tablets and mobile devices

## Features and Functionality

### Affiliate Program Management

#### Key Features
1. **Affiliate Registration**: Automatic referral code generation
2. **Performance Tracking**: Real-time statistics and metrics
3. **Commission Management**: Automated calculation and tracking
4. **Payout Processing**: Secure payout approval workflow
5. **Status Management**: Activate, suspend, or deactivate affiliates
6. **Reporting**: Export functionality for financial reporting

#### Workflow
1. User becomes affiliate → Referral code generated
2. Referrals tracked → Commission calculated
3. Admin reviews performance → Approves payouts
4. Payments processed → Records updated

### Operations Team Management

#### Key Features
1. **Team Member Management**: Role assignment and tracking
2. **Task Management**: Create, assign, and track tasks
3. **Activity Monitoring**: Complete audit trail
4. **Performance Metrics**: Team productivity tracking
5. **Role-Based Access**: Hierarchical permission system
6. **Notification System**: Real-time updates

#### Workflow
1. Admin assigns roles → Permissions granted
2. Tasks created → Assigned to team members
3. Progress tracked → Status updated
4. Actions logged → Audit trail maintained

## Integration with Existing System

### Sidebar Navigation
- Added "Admin" section with Affiliates and Operations links
- Role-based visibility (only shown to admin users)
- Consistent with existing navigation patterns

### Notification System
- Integrated with existing notification infrastructure
- Real-time updates for task assignments
- Status change notifications

### User Management
- Leverages existing user system
- Extends with administrative roles
- Maintains data consistency

## Performance Optimization

### Database Optimization
- Comprehensive indexing strategy
- Efficient query patterns
- Connection pooling
- Query optimization

### Frontend Optimization
- Lazy loading for large datasets
- Efficient state management
- Optimized API calls
- Caching strategies

### API Optimization
- Input validation and sanitization
- Error handling and logging
- Rate limiting considerations
- Response optimization

## Monitoring and Analytics

### Key Metrics Tracked
1. **Affiliate Performance**:
   - Total affiliates and active count
   - Commission earned and pending
   - Referral conversion rates
   - Payout processing times

2. **Operations Efficiency**:
   - Task completion rates
   - Team member productivity
   - Response times
   - Issue resolution metrics

### Reporting Capabilities
- Export functionality for all data
- Real-time dashboard metrics
- Historical trend analysis
- Performance comparisons

## Testing and Quality Assurance

### Testing Strategy
1. **Unit Tests**: API endpoints and business logic
2. **Integration Tests**: Database operations and workflows
3. **UI Tests**: Component functionality and user interactions
4. **Security Tests**: Permission validation and access control
5. **Performance Tests**: Load testing and optimization

### Quality Checks
- Code review process
- Security audit
- Performance benchmarking
- User acceptance testing

## Deployment and Configuration

### Environment Variables
```bash
# Database Configuration
DATABASE_URL=your_database_url

# Authentication
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Application Settings
NEXT_PUBLIC_APP_URL=https://legacykeeper.com
```

### Database Migration
```bash
# Run the migration
psql -f supabase/migrations/20240131000002_add_operations_affiliate_tables.sql

# Verify tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%affiliate%' OR table_name LIKE '%admin%' OR table_name LIKE '%operations%';
```

## Future Enhancements

### Planned Features
1. **Advanced Analytics**: Detailed reporting and insights
2. **Automated Workflows**: Task automation and triggers
3. **Integration APIs**: Third-party system integration
4. **Mobile App**: Native mobile admin interface
5. **Advanced Permissions**: Granular permission system
6. **Bulk Operations**: Mass updates and operations
7. **Scheduled Tasks**: Automated task scheduling
8. **Performance Dashboards**: Real-time performance monitoring

### Technical Improvements
1. **Caching Layer**: Redis for performance
2. **Queue System**: Background job processing
3. **Microservices**: Service decomposition
4. **API Gateway**: Centralized API management
5. **Monitoring**: Advanced observability
6. **Testing**: Automated test coverage
7. **Documentation**: API documentation
8. **Security**: Enhanced security measures

## Conclusion

The Operations & Affiliate Team Pages provide a comprehensive administrative interface for managing affiliate partners and operational staff. The implementation follows best practices for security, performance, and user experience while maintaining consistency with the existing Legacy Keeper application.

Key achievements:
- **Complete RBAC System**: Hierarchical permissions and role management
- **Comprehensive Tracking**: Full audit trail and activity logging
- **Professional Interface**: Modern, responsive admin dashboards
- **Secure Operations**: Row-level security and permission validation
- **Scalable Architecture**: Designed for growth and expansion

The system successfully addresses the requirement for managing operational staff and affiliate partners with professional-grade administrative interfaces that maintain security, usability, and performance standards.

## File Structure Summary

```
app/
├── dashboard/admin/
│   ├── affiliates/page.tsx
│   └── operations/page.tsx
└── api/admin/
    ├── affiliates/
    │   ├── update-status/route.ts
    │   └── approve-payout/route.ts
    └── operations/
        ├── create-task/route.ts
        ├── assign-role/route.ts
        └── update-task-status/route.ts

components/dashboard/admin/
├── affiliates/affiliates-client.tsx
└── operations/operations-client.tsx

supabase/migrations/
└── 20240131000002_add_operations_affiliate_tables.sql
```

All components are production-ready with proper error handling, security measures, and consistent styling that matches the existing application design.