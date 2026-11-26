# Role Switching Feature - Visual Guide

## 🎯 Feature Location

```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo] Legacy Keeper              [Role Pill ▼] [🔔] [👤 User] │ ← TOP BAR
└─────────────────────────────────────────────────────────────────┘
                                            ↑
                                    ROLE SWITCHER HERE
```

## 📱 Role Switcher UI

### Default State (User Role)
```
┌──────────────────────┐
│ [User] John Doe  [▼] │ ← Click to open dropdown
└──────────────────────┘
```

### Dropdown Open
```
┌──────────────────────────────┐
│ [User] John Doe          [▼] │
└──────────────────────────────┘
  ↓
┌──────────────────────────────┐
│ John Doe                  ✓  │ ← Currently selected
│ User                         │
├──────────────────────────────┤
│ Alice Smith                  │ ← Click to switch
│ Nominee                      │
├──────────────────────────────┤
│ Bob Johnson                  │ ← Click to switch
│ Trustee                      │
└──────────────────────────────┘
```

### After Switching to Nominee
```
┌────────────────────────────────┐
│ [Nominee For] Alice Smith  [▼] │
└────────────────────────────────┘
```

## 🗂️ Sidebar Changes by Role

### User Role - Full Access
```
┌─────────────────────┐
│ 📊 Dashboard        │
│                     │
│ FINANCE             │
│ 💳 Transactions     │
│ 🏦 Debts & Loans    │
│ 📈 Deposits         │
│ 📄 Documents        │
│                     │
│ FAMILY              │
│ 🛡️ Insurance        │
│ 🏥 Health Records   │
│ 👨‍👩‍👧 Family Vaults   │
│ 📱 Digital Accounts │
│                     │
│ FINANCIAL PLANNING  │
│ 📜 Will             │
│ 💼 Business Plans   │
└─────────────────────┘
```

### Nominee Role - Limited Access (Finance Only)
```
┌─────────────────────┐
│ 📊 Dashboard        │
│                     │
│ FINANCE             │
│ 💳 Transactions     │ ← Only Finance
│ 🏦 Debts & Loans    │    section visible
│ 📈 Deposits         │
│ 📄 Documents        │
│                     │
│ (Family hidden)     │
│ (Planning hidden)   │
└─────────────────────┘
```

### Trustee Role - Minimal Access
```
┌─────────────────────┐
│ 📊 Dashboard        │ ← Only Dashboard
│                     │
│ (All other links    │
│  redirect to        │
│  /registration)     │
└─────────────────────┘
```

## 📄 Dashboard Content by Role

### User Role Dashboard
```
┌─────────────────────────────────────────────────────┐
│ Welcome back, John Doe!                             │
│                                                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│ │ 5 Pending│ │ 3 Trustees│ │ 2 Nominees│            │
│ │ Requests │ │          │ │          │            │
│ └─────────┘ └─────────┘ └─────────┘              │
│                                                     │
│ 📊 Financial Chart                                  │
│ ┌─────────────────────────────────────────────┐   │
│ │ [Chart showing transactions]                 │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ 📋 Recent Transactions                              │
│ ┌─────────────────────────────────────────────┐   │
│ │ Transaction 1 | $100 | 2024-01-15          │   │
│ │ Transaction 2 | $200 | 2024-01-14          │   │
│ └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### Nominee Role Dashboard (with Finance access)
```
┌─────────────────────────────────────────────────────┐
│ Viewing data shared by Alice Smith                  │
│                                                     │
│ 📊 Financial Chart (Alice's data)                   │
│ ┌─────────────────────────────────────────────┐   │
│ │ [Chart showing Alice's transactions]         │   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ 📋 Recent Transactions (Alice's)                    │
│ ┌─────────────────────────────────────────────┐   │
│ │ Transaction 1 | $100 | 2024-01-15          │   │
│ │ Transaction 2 | $200 | 2024-01-14          │   │
│ └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### Nominee Role Dashboard (no access)
```
┌─────────────────────────────────────────────────────┐
│ 🔒 Legacy Data Not Yet Available                    │
│                                                     │
│ The legacy protocol has not been activated for      │
│ this account. Legacy data will become accessible    │
│ once the protocol has been fully verified and       │
│ released.                                           │
└─────────────────────────────────────────────────────┘
```

### Trustee Role Dashboard
```
┌─────────────────────────────────────────────────────┐
│ Welcome, John Doe (Trustee for Bob Johnson)         │
│                                                     │
│ 📋 Trustee Requests                                 │
│ ┌─────────────────────────────────────────────┐   │
│ │ Request 1 | Pending | 2024-01-15           │   │
│ │ Request 2 | Approved | 2024-01-14          │   │
│ └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## 🔄 Role Switching Flow

### Step-by-Step Visual

```
1. USER SEES CURRENT ROLE
   ┌──────────────────────┐
   │ [User] John Doe  [▼] │
   └──────────────────────┘

2. USER CLICKS DROPDOWN
   ┌──────────────────────┐
   │ [User] John Doe  [▼] │
   └──────────────────────┘
     ↓
   ┌──────────────────────┐
   │ John Doe          ✓  │
   │ Alice Smith          │ ← User clicks here
   │ Bob Johnson          │
   └──────────────────────┘

3. PAGE RELOADS
   ⏳ Loading...

4. NEW ROLE ACTIVE
   ┌────────────────────────────────┐
   │ [Nominee For] Alice Smith  [▼] │
   └────────────────────────────────┘

5. SIDEBAR UPDATES
   ┌─────────────────────┐
   │ 📊 Dashboard        │
   │ FINANCE             │ ← Only Finance
   │ 💳 Transactions     │   visible now
   │ 🏦 Debts & Loans    │
   └─────────────────────┘

6. CONTENT UPDATES
   Shows Alice's data instead of John's
```

## 🎨 Visual States

### Role Pill States

#### User Role
```
┌──────────────────────┐
│ [User] John Doe  [▼] │  ← Green badge
└──────────────────────┘
```

#### Nominee Role
```
┌────────────────────────────────┐
│ [Nominee For] Alice Smith  [▼] │  ← Green badge
└────────────────────────────────┘
```

#### Trustee Role
```
┌────────────────────────────────┐
│ [Trustee For] Bob Johnson  [▼] │  ← Green badge
└────────────────────────────────┘
```

## 🚫 Permission Errors

### When Nominee Tries to Access Restricted Page

```
┌─────────────────────────────────────────────────────┐
│ 🔒 Permission Required                              │
│                                                     │
│ You don't have access to this section.             │
│                                                     │
│ Missing access to: Family                          │
│                                                     │
│ Please contact Alice Smith to request access.      │
└─────────────────────────────────────────────────────┘
```

## 📊 Data Fetching Logic

### Visual Representation

```
┌─────────────────────────────────────────────────────┐
│                  ROLE SWITCHING                     │
└─────────────────────────────────────────────────────┘
                        ↓
        ┌───────────────┴───────────────┐
        │                               │
    USER ROLE                      NOMINEE ROLE
        │                               │
        ↓                               ↓
  Fetch John's data              Fetch Alice's data
        │                               │
        ↓                               ↓
┌───────────────┐              ┌───────────────┐
│ Transactions  │              │ Transactions  │
│ - John's      │              │ - Alice's     │
│ Insurance     │              │ Insurance     │
│ - John's      │              │ - Alice's     │
│ Documents     │              │ Documents     │
│ - John's      │              │ - Alice's     │
└───────────────┘              └───────────────┘
```

## 🔐 Security Flow

```
┌─────────────────────────────────────────────────────┐
│ 1. User selects role                                │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 2. Validate role belongs to user                    │
│    - Check user email matches                       │
│    - Check role exists in database                  │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 3. Store role in sessionStorage + cookie            │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 4. Reload page                                      │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 5. Server reads role from cookie                    │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 6. Check access permissions                         │
│    - User: Full access                              │
│    - Nominee: Check accessCategories                │
│    - Trustee: Limited access                        │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 7. Fetch appropriate data                           │
│    - User: Own data                                 │
│    - Nominee: Owner's data                          │
│    - Trustee: Trustee-specific data                 │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│ 8. Render UI with role-based content                │
└─────────────────────────────────────────────────────┘
```

## ✅ Feature Checklist

- [x] Role switcher visible in top bar
- [x] Dropdown shows all available roles
- [x] Clicking role switches to it
- [x] Page reloads with new role
- [x] Sidebar updates based on role
- [x] Dashboard content changes
- [x] Data fetched for correct user
- [x] Permissions enforced
- [x] Role persists across navigation
- [x] Role resets on logout
- [x] Security validations in place

## 🎉 Conclusion

The role switching feature is **fully functional** and provides a seamless experience for users with multiple roles. The UI is intuitive, the permissions are enforced, and the data fetching is correct.

**No fixes needed - feature works perfectly!**
