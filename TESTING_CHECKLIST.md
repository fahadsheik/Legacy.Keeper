# Legacy Keeper - Comprehensive Testing Checklist

## Table of Contents
1. [Authentication & Onboarding](#authentication--onboarding)
2. [User Dashboard Pages](#user-dashboard-pages)
3. [Admin Dashboard Pages](#admin-dashboard-pages)
4. [Operations Dashboard Pages](#operations-dashboard-pages)
5. [Support Dashboard Pages](#support-dashboard-pages)
6. [Nominee & Trustee Pages](#nominee--trustee-pages)
7. [Landing & Public Pages](#landing--public-pages)
8. [Cross-Cutting Concerns](#cross-cutting-concerns)

---

## Testing Guidelines

### General Testing Approach
- **Visual Verification**: Check layout, alignment, spacing, colors
- **Data Integrity**: Verify all data displays correctly
- **Form Validation**: Test all input fields with valid/invalid data
- **Responsive Design**: Test on mobile (320px-767px), tablet (768px-1023px), desktop (1024px+)
- **Accessibility**: Keyboard navigation, screen reader compatibility, ARIA labels
- **Performance**: Page load times, smooth interactions
- **Error Handling**: Test error states and messages

### Test Data Requirements
- Valid user credentials
- Invalid credentials for negative testing
- Sample data for each module
- Edge cases (empty states, maximum values, special characters)

---


## 1. Authentication & Onboarding

### 1.1 Login Page (`/`)
**Page Elements:**
- [ ] Logo displays correctly
- [ ] Email input field present
- [ ] Password input field present
- [ ] "Remember me" checkbox
- [ ] "Forgot password?" link
- [ ] "Sign in" button
- [ ] "Don't have an account? Sign up" link

**Functionality Tests:**
- [ ] Valid email + valid password → successful login
- [ ] Invalid email format → error message displayed
- [ ] Empty email field → validation error
- [ ] Empty password field → validation error
- [ ] Wrong password → "Invalid credentials" error
- [ ] Non-existent email → "Invalid credentials" error
- [ ] "Remember me" persists session across browser restarts
- [ ] "Forgot password" link navigates to password reset
- [ ] "Sign up" link navigates to registration
- [ ] Password visibility toggle works
- [ ] Form submission on Enter key press
- [ ] Loading state during authentication
- [ ] Redirect to dashboard after successful login

**Responsive Design:**
- [ ] Mobile (320px-767px): Single column layout, full-width inputs
- [ ] Tablet (768px-1023px): Centered form, appropriate spacing
- [ ] Desktop (1024px+): Centered form with max-width

**Accessibility:**
- [ ] Tab navigation through all form fields
- [ ] Focus indicators visible on all interactive elements
- [ ] Screen reader announces form labels and errors
- [ ] ARIA labels present for all inputs
- [ ] Error messages associated with fields

---


### 1.2 Registration Page (`/registration`)
**Page Elements:**
- [ ] Full name input field
- [ ] Email input field
- [ ] Password input field
- [ ] Confirm password input field
- [ ] Terms & conditions checkbox
- [ ] Privacy policy checkbox
- [ ] "Create Account" button
- [ ] "Already have an account? Sign in" link

**Functionality Tests:**
- [ ] Valid data → account created successfully
- [ ] Duplicate email → "Email already exists" error
- [ ] Password mismatch → "Passwords don't match" error
- [ ] Weak password → strength indicator shows weak
- [ ] Strong password → strength indicator shows strong
- [ ] Unchecked terms → validation error
- [ ] Unchecked privacy → validation error
- [ ] Email format validation (test@test, test@, @test.com)
- [ ] Name field accepts letters, spaces, hyphens
- [ ] Name field rejects numbers and special characters
- [ ] Password minimum length validation (8 characters)
- [ ] Password requires uppercase, lowercase, number, special char
- [ ] Confirmation email sent after registration
- [ ] Redirect to email verification page
- [ ] Loading state during registration

**Field Validations:**
- [ ] Full Name: Min 2 chars, max 100 chars
- [ ] Email: Valid email format, max 255 chars
- [ ] Password: Min 8 chars, max 128 chars
- [ ] All fields: Trim whitespace

**Responsive Design:**
- [ ] Mobile: Stacked fields, full-width buttons
- [ ] Tablet: Two-column layout for name fields
- [ ] Desktop: Centered form with optimal width

**Accessibility:**
- [ ] Keyboard navigation works
- [ ] Password strength announced to screen readers
- [ ] Error messages read by screen readers
- [ ] Focus management after errors

---


### 1.3 Forgot Password Page (`/auth/forgot-password`)
**Page Elements:**
- [ ] Email input field
- [ ] "Send Reset Link" button
- [ ] "Back to login" link
- [ ] Instructions text

**Functionality Tests:**
- [ ] Valid email → reset link sent confirmation
- [ ] Invalid email format → validation error
- [ ] Non-existent email → generic success message (security)
- [ ] Empty email → validation error
- [ ] Rate limiting after multiple attempts
- [ ] Email delivery verification
- [ ] Loading state during submission

**Responsive Design:**
- [ ] Mobile: Full-width form
- [ ] Tablet/Desktop: Centered form

**Accessibility:**
- [ ] Keyboard accessible
- [ ] Screen reader compatible
- [ ] Focus indicators visible

---

### 1.4 Reset Password Page (`/auth/reset-password`)
**Page Elements:**
- [ ] New password input field
- [ ] Confirm password input field
- [ ] Password strength indicator
- [ ] "Reset Password" button
- [ ] Token validation message

**Functionality Tests:**
- [ ] Valid token + matching passwords → password reset successful
- [ ] Expired token → "Token expired" error
- [ ] Invalid token → "Invalid token" error
- [ ] Password mismatch → validation error
- [ ] Weak password → strength indicator + error
- [ ] Used token → "Token already used" error
- [ ] Redirect to login after successful reset
- [ ] Loading state during submission

**Field Validations:**
- [ ] Password: Min 8 chars, complexity requirements
- [ ] Confirm password: Must match new password

**Responsive Design:**
- [ ] Mobile/Tablet/Desktop: Centered form

**Accessibility:**
- [ ] Full keyboard navigation
- [ ] Screen reader announcements
- [ ] Focus management

---


## 2. User Dashboard Pages

### 2.1 Dashboard Home (`/dashboard`)
**Page Elements:**
- [ ] Welcome message with user name
- [ ] Summary cards (4 cards showing key metrics)
- [ ] Financial chart (transactions over time)
- [ ] Recent transactions table (last 5-10 transactions)
- [ ] Quick action buttons
- [ ] Sidebar navigation
- [ ] Top bar with notifications and profile

**Summary Cards:**
- [ ] Total Assets card displays correct amount
- [ ] Total Liabilities card displays correct amount
- [ ] Net Worth card displays correct calculation
- [ ] Documents Count card displays correct number
- [ ] Cards show loading state while fetching data
- [ ] Cards show error state if data fetch fails
- [ ] Cards are clickable and navigate to respective pages

**Financial Chart:**
- [ ] Chart displays last 6-12 months of data
- [ ] X-axis shows months correctly
- [ ] Y-axis shows amounts correctly
- [ ] Hover tooltip shows exact values
- [ ] Chart is responsive to screen size
- [ ] Loading skeleton while data loads
- [ ] Empty state if no data available

**Recent Transactions Table:**
- [ ] Displays transaction date
- [ ] Displays transaction description
- [ ] Displays transaction category
- [ ] Displays transaction amount
- [ ] Income shown in green, expenses in red
- [ ] "View All" link navigates to transactions page
- [ ] Empty state if no transactions
- [ ] Loading state while fetching

**Quick Actions:**
- [ ] "Add Transaction" button opens modal
- [ ] "Add Document" button opens modal
- [ ] "Add Reminder" button opens modal
- [ ] All modals function correctly

**Functionality Tests:**
- [ ] Page loads within 2 seconds
- [ ] All data fetches complete successfully
- [ ] Real-time data updates (if applicable)
- [ ] Error handling for failed API calls
- [ ] Refresh functionality works

**Responsive Design:**
- [ ] Mobile: Cards stack vertically, chart scrollable
- [ ] Tablet: 2-column card layout
- [ ] Desktop: 4-column card layout, full chart

**Accessibility:**
- [ ] All cards keyboard accessible
- [ ] Chart data accessible via table alternative
- [ ] Screen reader announces card values
- [ ] Focus indicators on all interactive elements

---


### 2.2 Transactions Page (`/dashboard/transactions`)
**Page Elements:**
- [ ] Page header with title and count
- [ ] "Add Transaction" button
- [ ] Filter/search bar
- [ ] Category filter dropdown
- [ ] Date range picker
- [ ] Transactions table with columns: Date, Description, Category, Amount, Actions
- [ ] Pagination controls
- [ ] Export button (CSV/PDF)
- [ ] Tabs: All, Income, Expenses

**Add Transaction Modal:**
- [ ] Date picker field
- [ ] Description input (max 255 chars)
- [ ] Category dropdown (Income/Expense categories)
- [ ] Amount input (numeric, 2 decimal places)
- [ ] Notes textarea (optional, max 1000 chars)
- [ ] "Save" button
- [ ] "Cancel" button
- [ ] Close (X) button

**Functionality Tests:**
- [ ] Add new transaction with valid data → success
- [ ] Edit existing transaction → updates correctly
- [ ] Delete transaction → confirmation modal → deleted
- [ ] Search by description → filters results
- [ ] Filter by category → shows only selected category
- [ ] Filter by date range → shows transactions in range
- [ ] Tab switching (All/Income/Expenses) → filters correctly
- [ ] Pagination → navigates through pages
- [ ] Sort by date (ascending/descending)
- [ ] Sort by amount (ascending/descending)
- [ ] Export to CSV → downloads file with correct data
- [ ] Export to PDF → downloads formatted PDF

**Field Validations:**
- [ ] Date: Required, cannot be future date
- [ ] Description: Required, min 3 chars, max 255 chars
- [ ] Category: Required, must select from dropdown
- [ ] Amount: Required, must be positive number, max 2 decimals
- [ ] Notes: Optional, max 1000 chars

**Table Display:**
- [ ] Date formatted correctly (DD/MM/YYYY or MM/DD/YYYY)
- [ ] Amount formatted with currency symbol
- [ ] Income amounts in green
- [ ] Expense amounts in red
- [ ] Actions column shows Edit and Delete icons
- [ ] Empty state when no transactions
- [ ] Loading skeleton while fetching data

**Responsive Design:**
- [ ] Mobile: Card view instead of table, swipe actions
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table view

**Accessibility:**
- [ ] Table has proper headers
- [ ] Row selection keyboard accessible
- [ ] Modal keyboard trap works
- [ ] Screen reader announces table data
- [ ] Focus returns to trigger after modal close

---


### 2.3 Debts and Loans Page (`/dashboard/debts-loans`)
**Page Elements:**
- [ ] Page header with title and total count
- [ ] "Add Debt/Loan" button
- [ ] Filter tabs: All, Active, Paid Off
- [ ] Search bar
- [ ] Debts/Loans table with columns: Creditor/Lender, Type, Amount, Interest Rate, Due Date, Status, Actions
- [ ] Total outstanding amount summary
- [ ] Payment schedule view option

**Add Debt/Loan Modal:**
- [ ] Creditor/Lender name input
- [ ] Type dropdown (Personal Loan, Credit Card, Mortgage, Auto Loan, Student Loan, Other)
- [ ] Principal amount input
- [ ] Interest rate input (percentage)
- [ ] Start date picker
- [ ] Due date picker
- [ ] Payment frequency dropdown (Monthly, Quarterly, Annually)
- [ ] Payment amount input
- [ ] Account number input (optional)
- [ ] Notes textarea (optional)
- [ ] Document upload (optional)
- [ ] "Save" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add new debt/loan → saves successfully
- [ ] Edit existing debt/loan → updates correctly
- [ ] Delete debt/loan → confirmation → deleted
- [ ] Mark as paid off → status changes, moves to "Paid Off" tab
- [ ] View payment schedule → shows amortization table
- [ ] Search by creditor name → filters results
- [ ] Filter by type → shows only selected type
- [ ] Filter by status (Active/Paid Off) → filters correctly
- [ ] Calculate total interest paid
- [ ] Calculate remaining balance
- [ ] Upload supporting documents → file attached
- [ ] Download attached documents → file downloads

**Field Validations:**
- [ ] Creditor/Lender: Required, min 2 chars, max 255 chars
- [ ] Type: Required, must select from dropdown
- [ ] Principal Amount: Required, positive number, max 2 decimals
- [ ] Interest Rate: Required, 0-100%, max 2 decimals
- [ ] Start Date: Required, cannot be future date
- [ ] Due Date: Required, must be after start date
- [ ] Payment Frequency: Required
- [ ] Payment Amount: Required, positive number
- [ ] Account Number: Optional, alphanumeric
- [ ] Notes: Optional, max 1000 chars
- [ ] Document: Optional, max 10MB, PDF/JPG/PNG only

**Details Modal:**
- [ ] Shows all debt/loan information
- [ ] Payment history table
- [ ] Remaining balance calculation
- [ ] Next payment due date highlighted
- [ ] Interest paid to date
- [ ] Principal paid to date
- [ ] Attached documents list
- [ ] Edit button
- [ ] Close button

**Responsive Design:**
- [ ] Mobile: Card layout, collapsible details
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table with all columns

**Accessibility:**
- [ ] Keyboard navigation through table
- [ ] Screen reader announces amounts and dates
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.4 Deposits and Investments Page (`/dashboard/deposits-investments`)
**Page Elements:**
- [ ] Page header with title and count
- [ ] "Add Deposit/Investment" button
- [ ] Filter tabs: All, Deposits, Investments
- [ ] Search bar
- [ ] Table columns: Institution, Type, Amount, Interest/Return Rate, Maturity Date, Status, Actions
- [ ] Total portfolio value summary
- [ ] Performance chart

**Add Deposit/Investment Modal:**
- [ ] Institution name input
- [ ] Type dropdown (Savings Account, Fixed Deposit, Stocks, Bonds, Mutual Funds, Real Estate, Cryptocurrency, Other)
- [ ] Account/Reference number input
- [ ] Investment amount input
- [ ] Current value input
- [ ] Interest/Return rate input (percentage)
- [ ] Start date picker
- [ ] Maturity date picker (optional)
- [ ] Risk level dropdown (Low, Medium, High)
- [ ] Notes textarea (optional)
- [ ] Document upload (optional)
- [ ] "Save" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add new deposit/investment → saves successfully
- [ ] Edit existing entry → updates correctly
- [ ] Delete entry → confirmation → deleted
- [ ] View details → shows full information
- [ ] Search by institution → filters results
- [ ] Filter by type → shows only selected type
- [ ] Calculate total portfolio value
- [ ] Calculate total returns/gains
- [ ] Performance chart shows growth over time
- [ ] Upload documents → file attached
- [ ] Download documents → file downloads
- [ ] Sort by amount, return rate, maturity date

**Field Validations:**
- [ ] Institution: Required, min 2 chars, max 255 chars
- [ ] Type: Required, must select from dropdown
- [ ] Account Number: Optional, alphanumeric, max 50 chars
- [ ] Investment Amount: Required, positive number, max 2 decimals
- [ ] Current Value: Required, positive number, max 2 decimals
- [ ] Interest/Return Rate: Optional, -100% to 1000%, max 2 decimals
- [ ] Start Date: Required, cannot be future date
- [ ] Maturity Date: Optional, must be after start date
- [ ] Risk Level: Required
- [ ] Notes: Optional, max 1000 chars
- [ ] Document: Optional, max 10MB, PDF/JPG/PNG only

**Details Modal:**
- [ ] Shows all investment information
- [ ] Gain/Loss calculation (Current Value - Investment Amount)
- [ ] Percentage return calculation
- [ ] Time period (days/months/years)
- [ ] Annualized return rate
- [ ] Attached documents list
- [ ] Edit button
- [ ] Close button

**Performance Chart:**
- [ ] Shows portfolio value over time
- [ ] Hover tooltip shows exact values
- [ ] Toggle between different time periods (1M, 3M, 6M, 1Y, All)
- [ ] Loading state while fetching data
- [ ] Empty state if no data

**Responsive Design:**
- [ ] Mobile: Card layout, stacked information
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table with chart

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces values and percentages
- [ ] Chart data accessible via table
- [ ] Modal keyboard trap

---


### 2.5 Documents Store Page (`/dashboard/documents`)
**Page Elements:**
- [ ] Page header with title and document count
- [ ] "Upload Document" button
- [ ] Search bar
- [ ] Category filter dropdown
- [ ] Date filter (uploaded date)
- [ ] Grid/List view toggle
- [ ] Documents display (grid or list)
- [ ] Sort options (Name, Date, Size, Category)
- [ ] Storage usage indicator

**Upload Document Modal:**
- [ ] Document title input
- [ ] Category dropdown (Personal, Legal, Financial, Medical, Education, Property, Insurance, Tax, Other)
- [ ] File upload area (drag & drop or click)
- [ ] Description textarea (optional)
- [ ] Tags input (optional, comma-separated)
- [ ] Expiry date picker (optional)
- [ ] "Upload" button
- [ ] "Cancel" button
- [ ] Upload progress bar

**Document Card/Row Display:**
- [ ] Document icon (based on file type)
- [ ] Document title
- [ ] Category badge
- [ ] Upload date
- [ ] File size
- [ ] Actions: View, Download, Edit, Delete
- [ ] Thumbnail preview (for images/PDFs)

**Functionality Tests:**
- [ ] Upload single document → success
- [ ] Upload multiple documents → all uploaded
- [ ] Drag and drop file → uploads correctly
- [ ] Edit document details → updates successfully
- [ ] Delete document → confirmation → deleted
- [ ] View document → opens in viewer/new tab
- [ ] Download document → file downloads
- [ ] Search by title → filters results
- [ ] Filter by category → shows only selected category
- [ ] Filter by date range → shows documents in range
- [ ] Sort by name (A-Z, Z-A) → sorts correctly
- [ ] Sort by date (newest/oldest) → sorts correctly
- [ ] Sort by size (largest/smallest) → sorts correctly
- [ ] Grid/List view toggle → changes layout
- [ ] Storage usage updates after upload/delete

**Field Validations:**
- [ ] Title: Required, min 3 chars, max 255 chars
- [ ] Category: Required, must select from dropdown
- [ ] File: Required, max 10MB per file
- [ ] Supported formats: PDF, DOC, DOCX, JPG, PNG, XLSX, TXT
- [ ] Description: Optional, max 1000 chars
- [ ] Tags: Optional, max 10 tags, each max 50 chars
- [ ] Expiry Date: Optional, must be future date

**Document Viewer:**
- [ ] PDF files display in viewer
- [ ] Images display with zoom controls
- [ ] Download button available
- [ ] Close button returns to list
- [ ] Navigation between documents (prev/next)

**Empty State:**
- [ ] Shows when no documents uploaded
- [ ] Displays upload prompt
- [ ] Shows illustration/icon

**Responsive Design:**
- [ ] Mobile: Single column grid, bottom sheet for actions
- [ ] Tablet: 2-3 column grid
- [ ] Desktop: 4-5 column grid or full list view

**Accessibility:**
- [ ] Keyboard navigation through documents
- [ ] Screen reader announces document details
- [ ] File upload accessible via keyboard
- [ ] Focus management in modals

---


### 2.6 Insurance Page (`/dashboard/insurance`)
**Page Elements:**
- [ ] Page header with title and policy count
- [ ] "Add Insurance Policy" button
- [ ] Filter tabs: All, Active, Expired
- [ ] Search bar
- [ ] Table columns: Policy Name, Provider, Type, Coverage Amount, Premium, Renewal Date, Status, Actions
- [ ] Total coverage summary
- [ ] Upcoming renewals section

**Add Insurance Modal:**
- [ ] Policy name input
- [ ] Insurance provider input
- [ ] Policy type dropdown (Life, Health, Auto, Home, Travel, Business, Other)
- [ ] Policy number input
- [ ] Coverage amount input
- [ ] Premium amount input
- [ ] Premium frequency dropdown (Monthly, Quarterly, Semi-Annual, Annual)
- [ ] Start date picker
- [ ] Renewal/Expiry date picker
- [ ] Beneficiaries input (optional)
- [ ] Agent name input (optional)
- [ ] Agent contact input (optional)
- [ ] Notes textarea (optional)
- [ ] Document upload (policy document)
- [ ] "Save" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add new policy → saves successfully
- [ ] Edit existing policy → updates correctly
- [ ] Delete policy → confirmation → deleted
- [ ] View policy details → shows full information
- [ ] Search by policy name/provider → filters results
- [ ] Filter by type → shows only selected type
- [ ] Filter by status (Active/Expired) → filters correctly
- [ ] Calculate total coverage amount
- [ ] Calculate total annual premium
- [ ] Upcoming renewals shows policies expiring in 30/60/90 days
- [ ] Upload policy document → file attached
- [ ] Download policy document → file downloads
- [ ] Renewal reminder notification (if enabled)

**Field Validations:**
- [ ] Policy Name: Required, min 3 chars, max 255 chars
- [ ] Provider: Required, min 2 chars, max 255 chars
- [ ] Type: Required, must select from dropdown
- [ ] Policy Number: Required, alphanumeric, max 100 chars
- [ ] Coverage Amount: Required, positive number, max 2 decimals
- [ ] Premium Amount: Required, positive number, max 2 decimals
- [ ] Premium Frequency: Required
- [ ] Start Date: Required, cannot be future date
- [ ] Renewal Date: Required, must be after start date
- [ ] Beneficiaries: Optional, max 500 chars
- [ ] Agent Name: Optional, max 255 chars
- [ ] Agent Contact: Optional, phone/email format
- [ ] Notes: Optional, max 1000 chars
- [ ] Document: Optional, max 10MB, PDF/JPG/PNG only

**Details Modal:**
- [ ] Shows all policy information
- [ ] Coverage details
- [ ] Premium payment history
- [ ] Beneficiaries list
- [ ] Agent contact information
- [ ] Attached documents
- [ ] Days until renewal
- [ ] Edit button
- [ ] Close button

**Upcoming Renewals Section:**
- [ ] Shows policies expiring soon
- [ ] Sorted by renewal date (earliest first)
- [ ] Visual indicator for urgency (red for <30 days)
- [ ] Quick action to renew

**Responsive Design:**
- [ ] Mobile: Card layout with key information
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table view

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces amounts and dates
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.7 Health Records Page (`/dashboard/health-records`)
**Page Elements:**
- [ ] Page header with title
- [ ] "Add Family Member" button
- [ ] Family members list/cards
- [ ] Search bar
- [ ] Each member card shows: Name, Relationship, Age, Blood Type, Last Updated

**Add Family Member Modal:**
- [ ] Full name input
- [ ] Relationship dropdown (Self, Spouse, Child, Parent, Sibling, Other)
- [ ] Date of birth picker
- [ ] Blood type dropdown (A+, A-, B+, B-, AB+, AB-, O+, O-)
- [ ] Gender dropdown (Male, Female, Other, Prefer not to say)
- [ ] Height input (cm or ft/in)
- [ ] Weight input (kg or lbs)
- [ ] Emergency contact name input
- [ ] Emergency contact phone input
- [ ] Photo upload (optional)
- [ ] "Save" button
- [ ] "Cancel" button

**Member Detail Page (`/dashboard/health-records/[id]`):**
- [ ] Member profile section (photo, name, basic info)
- [ ] Tabs: Overview, Conditions, Medications, Allergies, Vaccinations, Documents
- [ ] Edit profile button
- [ ] Delete member button

**Overview Tab:**
- [ ] Basic information display
- [ ] Medical summary
- [ ] Recent updates
- [ ] Quick stats (conditions count, medications count, etc.)

**Conditions Tab:**
- [ ] "Add Condition" button
- [ ] Conditions list with: Name, Diagnosed Date, Status, Severity
- [ ] Each condition expandable for details

**Add Health Condition Modal:**
- [ ] Condition name input
- [ ] Diagnosis date picker
- [ ] Status dropdown (Active, Managed, Resolved)
- [ ] Severity dropdown (Mild, Moderate, Severe)
- [ ] Doctor name input (optional)
- [ ] Treatment notes textarea (optional)
- [ ] "Save" button
- [ ] "Cancel" button

**Medications Tab:**
- [ ] "Add Medication" button
- [ ] Medications list with: Name, Dosage, Frequency, Start Date
- [ ] Active/Discontinued filter

**Allergies Tab:**
- [ ] "Add Allergy" button
- [ ] Allergies list with: Allergen, Reaction, Severity
- [ ] Visual severity indicators

**Vaccinations Tab:**
- [ ] "Add Vaccination" button
- [ ] Vaccinations list with: Vaccine Name, Date Administered, Next Due Date
- [ ] Upcoming vaccinations highlighted

**Documents Tab:**
- [ ] "Upload Document" button
- [ ] Medical documents list
- [ ] Document categories (Lab Results, Prescriptions, Reports, X-rays, Other)
- [ ] View/Download actions

**Functionality Tests:**
- [ ] Add family member → saves successfully
- [ ] Edit member profile → updates correctly
- [ ] Delete member → confirmation → deleted
- [ ] Add health condition → saves successfully
- [ ] Edit condition → updates correctly
- [ ] Delete condition → confirmation → deleted
- [ ] Add medication → saves successfully
- [ ] Mark medication as discontinued → status changes
- [ ] Add allergy → saves successfully
- [ ] Add vaccination → saves successfully
- [ ] Upload medical document → file attached
- [ ] Download document → file downloads
- [ ] Search members → filters results
- [ ] Calculate age from date of birth
- [ ] BMI calculation from height/weight

**Field Validations:**
- [ ] Full Name: Required, min 2 chars, max 255 chars
- [ ] Relationship: Required
- [ ] Date of Birth: Required, must be past date, realistic age
- [ ] Blood Type: Optional
- [ ] Gender: Required
- [ ] Height: Optional, positive number, realistic range
- [ ] Weight: Optional, positive number, realistic range
- [ ] Emergency Contact: Optional, max 255 chars
- [ ] Emergency Phone: Optional, valid phone format
- [ ] Photo: Optional, max 5MB, JPG/PNG only

**Responsive Design:**
- [ ] Mobile: Stacked cards, bottom sheet for actions
- [ ] Tablet: 2-column layout
- [ ] Desktop: 3-column layout with sidebar

**Accessibility:**
- [ ] Keyboard navigation through members
- [ ] Screen reader announces health information
- [ ] Sensitive data handling
- [ ] Focus management

---


### 2.8 Family Vaults Page (`/dashboard/family-vaults`)
**Page Elements:**
- [ ] Page header with title and member count
- [ ] "Add Family Member" button
- [ ] Family members grid/list
- [ ] Search bar
- [ ] Each member card shows: Photo, Name, Relationship, Documents Count

**Add Family Member Modal:**
- [ ] Full name input
- [ ] Relationship dropdown
- [ ] Date of birth picker
- [ ] Email input (optional)
- [ ] Phone input (optional)
- [ ] Address textarea (optional)
- [ ] Photo upload (optional)
- [ ] Notes textarea (optional)
- [ ] "Save" button
- [ ] "Cancel" button

**Member Vault Page (`/dashboard/family-vaults/[id]`):**
- [ ] Member profile header (photo, name, relationship)
- [ ] "Edit Profile" button
- [ ] "Delete Member" button
- [ ] "Add Document" button
- [ ] Documents section with categories
- [ ] Document categories: Personal, Legal, Financial, Medical, Education, Other

**Add Document to Vault Modal:**
- [ ] Document title input
- [ ] Category dropdown
- [ ] File upload area
- [ ] Description textarea (optional)
- [ ] Issue date picker (optional)
- [ ] Expiry date picker (optional)
- [ ] "Upload" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add family member → saves successfully
- [ ] Edit member profile → updates correctly
- [ ] Delete member → confirmation → deleted
- [ ] View member vault → shows all documents
- [ ] Add document to vault → uploads successfully
- [ ] Edit document details → updates correctly
- [ ] Delete document → confirmation → deleted
- [ ] Download document → file downloads
- [ ] Search members → filters results
- [ ] Filter documents by category
- [ ] Sort documents by date/name
- [ ] Calculate total documents per member
- [ ] Photo upload and display

**Field Validations:**
- [ ] Full Name: Required, min 2 chars, max 255 chars
- [ ] Relationship: Required
- [ ] Date of Birth: Required, must be past date
- [ ] Email: Optional, valid email format
- [ ] Phone: Optional, valid phone format
- [ ] Address: Optional, max 500 chars
- [ ] Photo: Optional, max 5MB, JPG/PNG only
- [ ] Notes: Optional, max 1000 chars
- [ ] Document Title: Required, min 3 chars, max 255 chars
- [ ] Document Category: Required
- [ ] Document File: Required, max 10MB, PDF/JPG/PNG/DOC/DOCX
- [ ] Description: Optional, max 1000 chars

**Document Display:**
- [ ] Documents grouped by category
- [ ] Each document shows: Title, Upload Date, File Size
- [ ] Thumbnail preview for images
- [ ] Expiry date highlighted if approaching
- [ ] Actions: View, Download, Edit, Delete

**Responsive Design:**
- [ ] Mobile: Single column, card layout
- [ ] Tablet: 2-column grid
- [ ] Desktop: 3-4 column grid

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces member information
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.9 Digital Accounts and Subscriptions Page (`/dashboard/digital-accounts`)
**Page Elements:**
- [ ] Page header with title and account count
- [ ] "Add Account" button
- [ ] Filter tabs: All, Active, Inactive
- [ ] Search bar
- [ ] Category filter (Social Media, Email, Banking, Streaming, Shopping, Other)
- [ ] Accounts grid/list display
- [ ] Total monthly cost summary (for subscriptions)

**Add Account Modal:**
- [ ] Account name input
- [ ] Platform/Service input
- [ ] Category dropdown
- [ ] Username/Email input
- [ ] Password input (encrypted)
- [ ] Account URL input (optional)
- [ ] Account type dropdown (Free, Paid Subscription)
- [ ] Subscription cost input (if paid)
- [ ] Billing frequency dropdown (Monthly, Yearly)
- [ ] Renewal date picker (if paid)
- [ ] Recovery email input (optional)
- [ ] Recovery phone input (optional)
- [ ] Two-factor authentication toggle
- [ ] Notes textarea (optional)
- [ ] "Save" button
- [ ] "Cancel" button

**Account Card Display:**
- [ ] Platform logo/icon
- [ ] Account name
- [ ] Username/Email
- [ ] Category badge
- [ ] Subscription cost (if applicable)
- [ ] Next renewal date (if applicable)
- [ ] Status indicator (Active/Inactive)
- [ ] Actions: View, Edit, Delete

**Functionality Tests:**
- [ ] Add new account → saves successfully
- [ ] Edit existing account → updates correctly
- [ ] Delete account → confirmation → deleted
- [ ] View account details → shows full information (password masked)
- [ ] Reveal password → shows password temporarily
- [ ] Copy username → copies to clipboard
- [ ] Copy password → copies to clipboard
- [ ] Search by account name/platform → filters results
- [ ] Filter by category → shows only selected category
- [ ] Filter by status (Active/Inactive) → filters correctly
- [ ] Calculate total monthly subscription cost
- [ ] Calculate total yearly subscription cost
- [ ] Upcoming renewals notification
- [ ] Mark account as inactive → status changes

**Field Validations:**
- [ ] Account Name: Required, min 2 chars, max 255 chars
- [ ] Platform/Service: Required, min 2 chars, max 255 chars
- [ ] Category: Required
- [ ] Username/Email: Required, max 255 chars
- [ ] Password: Required, min 8 chars, encrypted storage
- [ ] Account URL: Optional, valid URL format
- [ ] Account Type: Required
- [ ] Subscription Cost: Required if Paid, positive number
- [ ] Billing Frequency: Required if Paid
- [ ] Renewal Date: Required if Paid, must be future date
- [ ] Recovery Email: Optional, valid email format
- [ ] Recovery Phone: Optional, valid phone format
- [ ] Notes: Optional, max 1000 chars

**Details Modal:**
- [ ] Shows all account information
- [ ] Password field with show/hide toggle
- [ ] Copy buttons for username and password
- [ ] Link to account URL (opens in new tab)
- [ ] Subscription details (if applicable)
- [ ] Days until renewal
- [ ] Edit button
- [ ] Close button

**Security Features:**
- [ ] Passwords encrypted in database
- [ ] Password strength indicator on add/edit
- [ ] Session timeout for sensitive data
- [ ] Audit log for password views

**Responsive Design:**
- [ ] Mobile: Single column, card layout
- [ ] Tablet: 2-3 column grid
- [ ] Desktop: 4 column grid

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces account details (password masked)
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.10 Will and Successions Page (`/dashboard/will`)
**Page Elements:**
- [ ] Page header with title
- [ ] Will status indicator (Draft, Completed, Notarized)
- [ ] "Create Will" or "Edit Will" button
- [ ] Will preview section
- [ ] Sections: Personal Information, Executors, Beneficiaries, Assets Distribution, Special Instructions
- [ ] "Download PDF" button
- [ ] "Print" button
- [ ] Last updated timestamp

**Create/Edit Will Form:**
- [ ] Personal Information section
  - [ ] Full legal name input
  - [ ] Date of birth picker
  - [ ] Address textarea
  - [ ] Marital status dropdown
  - [ ] Spouse name input (if married)
- [ ] Executors section
  - [ ] "Add Executor" button
  - [ ] Primary executor selection
  - [ ] Alternate executor selection
  - [ ] Executor details: Name, Relationship, Contact
- [ ] Beneficiaries section
  - [ ] "Add Beneficiary" button
  - [ ] Beneficiary details: Name, Relationship, Share Percentage
  - [ ] Total percentage validation (must equal 100%)
- [ ] Assets Distribution section
  - [ ] Specific bequests list
  - [ ] Residuary estate distribution
  - [ ] "Add Bequest" button
- [ ] Special Instructions section
  - [ ] Funeral arrangements textarea
  - [ ] Burial/Cremation preferences
  - [ ] Organ donation preferences
  - [ ] Other instructions textarea
- [ ] Witnesses section
  - [ ] Witness 1 details
  - [ ] Witness 2 details
- [ ] "Save as Draft" button
- [ ] "Mark as Complete" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Create new will → saves as draft
- [ ] Edit existing will → updates correctly
- [ ] Add executor → saves successfully
- [ ] Remove executor → confirmation → deleted
- [ ] Add beneficiary → saves successfully
- [ ] Edit beneficiary share → updates correctly
- [ ] Remove beneficiary → confirmation → deleted
- [ ] Beneficiary shares total validation (must = 100%)
- [ ] Add specific bequest → saves successfully
- [ ] Add special instructions → saves successfully
- [ ] Mark will as complete → status changes
- [ ] Download will as PDF → generates formatted PDF
- [ ] Print will → opens print dialog
- [ ] Version history tracking
- [ ] Notarization status update

**Field Validations:**
- [ ] Full Legal Name: Required, min 2 chars, max 255 chars
- [ ] Date of Birth: Required, must be past date, age 18+
- [ ] Address: Required, max 500 chars
- [ ] Marital Status: Required
- [ ] Executor Name: Required, min 2 chars, max 255 chars
- [ ] Executor Contact: Required, valid phone/email
- [ ] Beneficiary Name: Required, min 2 chars, max 255 chars
- [ ] Beneficiary Share: Required, 0-100%, total must equal 100%
- [ ] Special Instructions: Optional, max 2000 chars

**Will Preview:**
- [ ] Formatted legal document layout
- [ ] All sections properly displayed
- [ ] Signatures section
- [ ] Date and place of execution
- [ ] Professional formatting

**Warnings/Alerts:**
- [ ] Alert if beneficiary shares don't total 100%
- [ ] Alert if no executor designated
- [ ] Alert if will not completed
- [ ] Recommendation to consult legal professional

**Responsive Design:**
- [ ] Mobile: Single column, collapsible sections
- [ ] Tablet: Two-column layout for some sections
- [ ] Desktop: Full form with sidebar preview

**Accessibility:**
- [ ] Keyboard navigation through form
- [ ] Screen reader announces section headings
- [ ] Form validation errors announced
- [ ] Focus management

---


### 2.11 Business Plans Page (`/dashboard/business-plans`)
**Page Elements:**
- [ ] Page header with title and plan count
- [ ] "Add Business Plan" button
- [ ] Business plans list/cards
- [ ] Search bar
- [ ] Status filter (Draft, Active, Completed, Archived)
- [ ] Each plan card shows: Business Name, Industry, Status, Last Updated

**Add Business Plan Modal:**
- [ ] Business name input
- [ ] Industry dropdown
- [ ] Business type dropdown (Sole Proprietorship, Partnership, LLC, Corporation, Other)
- [ ] Registration number input (optional)
- [ ] Start date picker
- [ ] Status dropdown (Draft, Active, Completed, Archived)
- [ ] Description textarea
- [ ] "Save" button
- [ ] "Cancel" button

**Business Plan Detail Page:**
- [ ] Business overview section
- [ ] Tabs: Overview, Financial Projections, Documents, Notes
- [ ] Edit button
- [ ] Delete button

**Overview Tab:**
- [ ] Business information display
- [ ] Executive summary
- [ ] Mission and vision
- [ ] Products/Services description
- [ ] Target market
- [ ] Competitive analysis

**Financial Projections Tab:**
- [ ] Revenue projections table (monthly/yearly)
- [ ] Expense projections table
- [ ] Profit/Loss calculations
- [ ] Break-even analysis
- [ ] Funding requirements
- [ ] "Add Projection" button

**Documents Tab:**
- [ ] "Upload Document" button
- [ ] Business documents list
- [ ] Document categories (Registration, Licenses, Contracts, Financial Statements, Other)
- [ ] View/Download actions

**Notes Tab:**
- [ ] "Add Note" button
- [ ] Notes list with timestamps
- [ ] Edit/Delete note actions

**Functionality Tests:**
- [ ] Add business plan → saves successfully
- [ ] Edit business plan → updates correctly
- [ ] Delete business plan → confirmation → deleted
- [ ] View plan details → shows full information
- [ ] Add financial projection → saves successfully
- [ ] Edit projection → updates correctly
- [ ] Calculate profit/loss automatically
- [ ] Upload business document → file attached
- [ ] Download document → file downloads
- [ ] Add note → saves successfully
- [ ] Edit note → updates correctly
- [ ] Delete note → confirmation → deleted
- [ ] Search plans → filters results
- [ ] Filter by status → shows only selected status
- [ ] Change plan status → updates correctly

**Field Validations:**
- [ ] Business Name: Required, min 2 chars, max 255 chars
- [ ] Industry: Required
- [ ] Business Type: Required
- [ ] Registration Number: Optional, alphanumeric, max 100 chars
- [ ] Start Date: Required, cannot be future date
- [ ] Status: Required
- [ ] Description: Required, min 10 chars, max 2000 chars
- [ ] Revenue Projection: Positive number, max 2 decimals
- [ ] Expense Projection: Positive number, max 2 decimals

**Responsive Design:**
- [ ] Mobile: Card layout, collapsible sections
- [ ] Tablet: 2-column layout
- [ ] Desktop: Full layout with sidebar

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces business information
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.12 Reminders Page (`/dashboard/reminders`)
**Page Elements:**
- [ ] Page header with title and reminder count
- [ ] "Add Reminder" button
- [ ] Filter tabs: All, Upcoming, Overdue, Completed
- [ ] Search bar
- [ ] Reminders list/cards
- [ ] Calendar view toggle
- [ ] Each reminder shows: Title, Date/Time, Category, Priority, Status

**Add Reminder Modal:**
- [ ] Title input
- [ ] Description textarea (optional)
- [ ] Category dropdown (Payment, Renewal, Appointment, Document, Task, Other)
- [ ] Date picker
- [ ] Time picker
- [ ] Priority dropdown (Low, Medium, High)
- [ ] Repeat dropdown (None, Daily, Weekly, Monthly, Yearly)
- [ ] Notification preferences checkboxes (Email, SMS, Push)
- [ ] Advance notification dropdown (Same day, 1 day before, 3 days before, 1 week before)
- [ ] "Save" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add new reminder → saves successfully
- [ ] Edit existing reminder → updates correctly
- [ ] Delete reminder → confirmation → deleted
- [ ] Mark reminder as complete → status changes, moves to Completed tab
- [ ] View reminder details → shows full information
- [ ] Search by title → filters results
- [ ] Filter by category → shows only selected category
- [ ] Filter by priority → shows only selected priority
- [ ] Filter by status (Upcoming/Overdue/Completed) → filters correctly
- [ ] Sort by date (ascending/descending)
- [ ] Sort by priority (high to low)
- [ ] Calendar view shows reminders on dates
- [ ] Recurring reminders create next instance after completion
- [ ] Email notification sent at specified time
- [ ] SMS notification sent (if enabled)
- [ ] Push notification sent (if enabled)
- [ ] Advance notification sent before due date
- [ ] Overdue reminders highlighted in red

**Field Validations:**
- [ ] Title: Required, min 3 chars, max 255 chars
- [ ] Description: Optional, max 1000 chars
- [ ] Category: Required
- [ ] Date: Required, cannot be past date (for new reminders)
- [ ] Time: Required, valid time format
- [ ] Priority: Required
- [ ] Repeat: Required (can be None)
- [ ] Notification Preferences: At least one must be selected
- [ ] Advance Notification: Required

**Reminder Card Display:**
- [ ] Title prominently displayed
- [ ] Date and time formatted correctly
- [ ] Category badge with color coding
- [ ] Priority indicator (icon or color)
- [ ] Status indicator
- [ ] Actions: View, Edit, Complete, Delete
- [ ] Overdue indicator (red border/background)

**Calendar View:**
- [ ] Month view with reminders on dates
- [ ] Click date to see reminders for that day
- [ ] Color coding by category
- [ ] Navigate between months
- [ ] Today highlighted

**Responsive Design:**
- [ ] Mobile: List view, bottom sheet for actions
- [ ] Tablet: List or calendar view
- [ ] Desktop: Split view (list + calendar)

**Accessibility:**
- [ ] Keyboard navigation through reminders
- [ ] Screen reader announces reminder details
- [ ] Modal keyboard trap
- [ ] Focus management
- [ ] Calendar keyboard navigation

---


### 2.13 Nominees Page (`/dashboard/nominees`)
**Page Elements:**
- [ ] Page header with title and nominee count
- [ ] "Add Nominee" button
- [ ] Nominees grid/list
- [ ] Search bar
- [ ] Status filter (Pending, Accepted, Rejected)
- [ ] Each nominee card shows: Photo, Name, Email, Relationship, Access Level, Status

**Add Nominee Modal:**
- [ ] Full name input
- [ ] Email input
- [ ] Phone input (optional)
- [ ] Relationship dropdown (Family, Friend, Professional, Other)
- [ ] Access level section with checkboxes:
  - [ ] Finance section (Transactions, Debts & Loans, Deposits & Investments)
  - [ ] Family section (Insurance, Health Records, Family Vaults, Digital Accounts, Documents Store)
  - [ ] Financial Planning section (Will & Successions, Business Plans)
- [ ] Message to nominee textarea (optional)
- [ ] "Send Invitation" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add new nominee → saves and sends invitation email
- [ ] Edit existing nominee → updates correctly
- [ ] Delete nominee → confirmation → deleted
- [ ] Resend invitation → email sent again
- [ ] View nominee details → shows full information
- [ ] Update access level → changes permissions
- [ ] Search by name/email → filters results
- [ ] Filter by status → shows only selected status
- [ ] Invitation email contains correct link
- [ ] Nominee accepts invitation → status changes to Accepted
- [ ] Nominee rejects invitation → status changes to Rejected
- [ ] Access level changes reflected in nominee's view
- [ ] Notification sent to nominee on access level change

**Field Validations:**
- [ ] Full Name: Required, min 2 chars, max 255 chars
- [ ] Email: Required, valid email format, unique
- [ ] Phone: Optional, valid phone format
- [ ] Relationship: Required
- [ ] Access Level: At least one section must be selected
- [ ] Message: Optional, max 1000 chars

**Nominee Card Display:**
- [ ] Profile photo (or default avatar)
- [ ] Name prominently displayed
- [ ] Email address
- [ ] Relationship badge
- [ ] Access level summary (e.g., "3 sections")
- [ ] Status badge (color-coded)
- [ ] Actions: View, Edit, Resend Invitation, Delete
- [ ] Invitation sent date
- [ ] Last activity date (if accepted)

**Details Modal:**
- [ ] Shows all nominee information
- [ ] Access level breakdown (list of accessible sections)
- [ ] Invitation history
- [ ] Activity log
- [ ] Edit button
- [ ] Close button

**Access Level Management:**
- [ ] Visual representation of granted access
- [ ] Toggle switches for each section
- [ ] "Select All" / "Deselect All" options
- [ ] Confirmation when removing access
- [ ] Notification sent to nominee on change

**Responsive Design:**
- [ ] Mobile: Single column, card layout
- [ ] Tablet: 2-column grid
- [ ] Desktop: 3-4 column grid

**Accessibility:**
- [ ] Keyboard navigation through nominees
- [ ] Screen reader announces nominee details
- [ ] Modal keyboard trap
- [ ] Focus management
- [ ] Checkbox group accessible

---


### 2.14 Trustees Page (`/dashboard/trustees`)
**Page Elements:**
- [ ] Page header with title and trustee count
- [ ] "Add Trustee" button
- [ ] Trustees grid/list
- [ ] Search bar
- [ ] Status filter (Pending, Accepted, Rejected)
- [ ] Each trustee card shows: Photo, Name, Email, Relationship, Status

**Add Trustee Modal:**
- [ ] Full name input
- [ ] Email input
- [ ] Phone input (optional)
- [ ] Relationship dropdown (Family, Friend, Professional, Other)
- [ ] Trustee type dropdown (Individual, Group)
- [ ] Group members section (if Group selected)
  - [ ] "Add Member" button
  - [ ] Member name and email inputs
  - [ ] Approval threshold dropdown (Unanimous, Majority, Any One)
- [ ] Message to trustee textarea (optional)
- [ ] "Send Invitation" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Add individual trustee → saves and sends invitation
- [ ] Add group trustee → saves all members and sends invitations
- [ ] Edit existing trustee → updates correctly
- [ ] Delete trustee → confirmation → deleted
- [ ] Resend invitation → email sent again
- [ ] View trustee details → shows full information
- [ ] Search by name/email → filters results
- [ ] Filter by status → shows only selected status
- [ ] Invitation email contains correct link
- [ ] Trustee accepts invitation → status changes to Accepted
- [ ] Trustee rejects invitation → status changes to Rejected
- [ ] Group approval threshold enforced
- [ ] Notification sent to all group members

**Field Validations:**
- [ ] Full Name: Required, min 2 chars, max 255 chars
- [ ] Email: Required, valid email format, unique
- [ ] Phone: Optional, valid phone format
- [ ] Relationship: Required
- [ ] Trustee Type: Required
- [ ] Group Members: Required if Group type, min 2 members
- [ ] Approval Threshold: Required if Group type
- [ ] Message: Optional, max 1000 chars

**Trustee Card Display:**
- [ ] Profile photo (or default avatar)
- [ ] Name prominently displayed
- [ ] Email address
- [ ] Relationship badge
- [ ] Trustee type indicator (Individual/Group)
- [ ] Status badge (color-coded)
- [ ] Actions: View, Edit, Resend Invitation, Delete
- [ ] Invitation sent date
- [ ] Last activity date (if accepted)

**Group Trustee Details:**
- [ ] List of all group members
- [ ] Each member's status
- [ ] Approval threshold setting
- [ ] Pending approvals count
- [ ] Approval history

**Details Modal:**
- [ ] Shows all trustee information
- [ ] Invitation history
- [ ] Activity log
- [ ] For groups: member list and approval settings
- [ ] Edit button
- [ ] Close button

**Responsive Design:**
- [ ] Mobile: Single column, card layout
- [ ] Tablet: 2-column grid
- [ ] Desktop: 3-4 column grid

**Accessibility:**
- [ ] Keyboard navigation through trustees
- [ ] Screen reader announces trustee details
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.15 Requests Page (`/dashboard/requests`)
**Page Elements:**
- [ ] Page header with title
- [ ] Tabs: Sent Requests, Received Requests
- [ ] Search bar
- [ ] Status filter (Pending, Approved, Rejected)
- [ ] Requests table with columns: Requester/Recipient, Type, Requested Sections, Date, Status, Actions

**Sent Requests Tab:**
- [ ] Shows requests sent by current user
- [ ] Each request shows: Recipient name, requested sections, date sent, status
- [ ] Actions: View Details, Cancel (if pending)

**Received Requests Tab:**
- [ ] Shows requests received by current user
- [ ] Each request shows: Requester name, requested sections, date received, status
- [ ] Actions: View Details, Approve, Reject (if pending)

**Request Details Modal:**
- [ ] Requester/Recipient information
- [ ] Requested sections list
- [ ] Request message
- [ ] Request date
- [ ] Status
- [ ] Approval/Rejection date (if applicable)
- [ ] Approval/Rejection notes (if applicable)
- [ ] For received requests: Approve and Reject buttons
- [ ] Close button

**Approve Request Modal:**
- [ ] Requested sections list with checkboxes
- [ ] "Approve All" / "Approve Selected" options
- [ ] Approval notes textarea (optional)
- [ ] "Approve" button
- [ ] "Cancel" button

**Reject Request Modal:**
- [ ] Rejection reason textarea (required)
- [ ] "Reject" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] View sent request details → shows full information
- [ ] Cancel sent request → confirmation → status changes to Cancelled
- [ ] View received request details → shows full information
- [ ] Approve received request → access granted, status changes to Approved
- [ ] Approve selected sections only → partial access granted
- [ ] Reject received request → status changes to Rejected
- [ ] Search requests → filters results
- [ ] Filter by status → shows only selected status
- [ ] Notification sent to requester on approval/rejection
- [ ] Email notification sent
- [ ] Request history tracked

**Field Validations:**
- [ ] Approval Notes: Optional, max 1000 chars
- [ ] Rejection Reason: Required, min 10 chars, max 1000 chars

**Request Table Display:**
- [ ] Requester/Recipient name
- [ ] Request type (Access Request)
- [ ] Requested sections (comma-separated or count)
- [ ] Date formatted correctly
- [ ] Status badge (color-coded)
- [ ] Actions column with appropriate buttons
- [ ] Empty state when no requests

**Responsive Design:**
- [ ] Mobile: Card layout, bottom sheet for actions
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table view

**Accessibility:**
- [ ] Keyboard navigation through requests
- [ ] Screen reader announces request details
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.16 Special Message Page (`/dashboard/special-message`)
**Page Elements:**
- [ ] Page header with title
- [ ] "Create Message" button
- [ ] Messages list/cards
- [ ] Filter tabs: All, Scheduled, Delivered
- [ ] Each message card shows: Recipient, Delivery Condition, Created Date, Status

**Create Message Modal:**
- [ ] Recipient selection (dropdown of nominees/trustees)
- [ ] Message title input
- [ ] Message content textarea
- [ ] Voice note recording option
- [ ] Delivery condition dropdown:
  - [ ] Upon Death (requires trustee confirmation)
  - [ ] Specific Date
  - [ ] After X Days of Inactivity
  - [ ] Manual Trigger
- [ ] Specific date picker (if "Specific Date" selected)
- [ ] Inactivity days input (if "After X Days" selected)
- [ ] Attachment upload (optional)
- [ ] "Save as Draft" button
- [ ] "Schedule Message" button
- [ ] "Cancel" button

**Voice Note Recording:**
- [ ] Record button
- [ ] Recording indicator (timer, waveform)
- [ ] Stop recording button
- [ ] Play recorded audio
- [ ] Delete recording button
- [ ] Re-record button

**Functionality Tests:**
- [ ] Create new message → saves successfully
- [ ] Edit existing message → updates correctly
- [ ] Delete message → confirmation → deleted
- [ ] View message details → shows full information
- [ ] Record voice note → audio saved
- [ ] Play voice note → audio plays correctly
- [ ] Delete voice note → audio removed
- [ ] Upload attachment → file attached
- [ ] Download attachment → file downloads
- [ ] Schedule message with specific date → scheduled correctly
- [ ] Schedule message upon death → requires trustee confirmation
- [ ] Schedule message after inactivity → monitors user activity
- [ ] Manual trigger message → sends immediately when triggered
- [ ] Message delivered → status changes to Delivered
- [ ] Recipient receives notification
- [ ] Email notification sent to recipient
- [ ] Filter by status → shows only selected status

**Field Validations:**
- [ ] Recipient: Required, must select from list
- [ ] Title: Required, min 3 chars, max 255 chars
- [ ] Content: Required if no voice note, min 10 chars, max 5000 chars
- [ ] Voice Note: Required if no text content, max 5 minutes
- [ ] Delivery Condition: Required
- [ ] Specific Date: Required if condition selected, must be future date
- [ ] Inactivity Days: Required if condition selected, 1-365 days
- [ ] Attachment: Optional, max 10MB, PDF/JPG/PNG/DOC/DOCX

**Message Card Display:**
- [ ] Recipient name and photo
- [ ] Message title
- [ ] Delivery condition summary
- [ ] Created date
- [ ] Status badge (Draft, Scheduled, Delivered)
- [ ] Actions: View, Edit, Delete, Send Now (if applicable)
- [ ] Voice note indicator (if present)
- [ ] Attachment indicator (if present)

**Details Modal:**
- [ ] Shows all message information
- [ ] Message content (full text)
- [ ] Voice note player (if present)
- [ ] Attachment download link (if present)
- [ ] Delivery condition details
- [ ] Scheduled date/time (if applicable)
- [ ] Delivery status
- [ ] Delivered date (if delivered)
- [ ] Edit button (if not delivered)
- [ ] Close button

**Responsive Design:**
- [ ] Mobile: Single column, card layout
- [ ] Tablet: 2-column grid
- [ ] Desktop: 3-column grid

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces message details
- [ ] Voice note controls accessible
- [ ] Modal keyboard trap
- [ ] Focus management

---


### 2.17 Profile Page (`/dashboard/profile`)
**Page Elements:**
- [ ] Page header with title
- [ ] Profile photo section with upload/change button
- [ ] Personal information section
- [ ] Contact information section
- [ ] Security section
- [ ] Preferences section
- [ ] "Save Changes" button

**Personal Information Section:**
- [ ] Full name input
- [ ] Date of birth picker
- [ ] Gender dropdown
- [ ] Marital status dropdown
- [ ] Nationality input (optional)
- [ ] Address textarea

**Contact Information Section:**
- [ ] Email input (primary, verified)
- [ ] Phone number input
- [ ] Emergency contact name input
- [ ] Emergency contact phone input
- [ ] Emergency contact relationship dropdown

**Security Section:**
- [ ] "Change Password" button
- [ ] Two-factor authentication toggle
- [ ] Active sessions list
- [ ] "Sign out all devices" button

**Preferences Section:**
- [ ] Language dropdown
- [ ] Timezone dropdown
- [ ] Date format dropdown (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD)
- [ ] Currency dropdown
- [ ] Email notifications toggle
- [ ] SMS notifications toggle
- [ ] Push notifications toggle

**Change Password Modal:**
- [ ] Current password input
- [ ] New password input
- [ ] Confirm new password input
- [ ] Password strength indicator
- [ ] "Change Password" button
- [ ] "Cancel" button

**Two-Factor Authentication Setup:**
- [ ] QR code display
- [ ] Manual entry code
- [ ] Verification code input
- [ ] Backup codes display
- [ ] "Enable 2FA" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] Update profile photo → uploads and displays correctly
- [ ] Update personal information → saves successfully
- [ ] Update contact information → saves successfully
- [ ] Change password → password updated, requires re-login
- [ ] Enable 2FA → QR code generated, verification required
- [ ] Disable 2FA → confirmation required, 2FA disabled
- [ ] Update preferences → saves successfully
- [ ] Sign out all devices → all sessions terminated except current
- [ ] Email verification sent when email changed
- [ ] Phone verification sent when phone changed

**Field Validations:**
- [ ] Full Name: Required, min 2 chars, max 255 chars
- [ ] Date of Birth: Required, must be past date, age 18+
- [ ] Gender: Required
- [ ] Email: Required, valid email format, unique
- [ ] Phone: Required, valid phone format
- [ ] Emergency Contact Name: Optional, max 255 chars
- [ ] Emergency Contact Phone: Optional, valid phone format
- [ ] Address: Optional, max 500 chars
- [ ] Current Password: Required for password change
- [ ] New Password: Min 8 chars, complexity requirements
- [ ] Confirm Password: Must match new password

**Profile Photo:**
- [ ] Upload new photo → image uploaded
- [ ] Crop/resize tool available
- [ ] Remove photo → reverts to default avatar
- [ ] Supported formats: JPG, PNG
- [ ] Max file size: 5MB
- [ ] Image preview before upload

**Active Sessions:**
- [ ] Shows device type, browser, location, last active
- [ ] Current session highlighted
- [ ] "Sign out" button for each session
- [ ] "Sign out all" button

**Responsive Design:**
- [ ] Mobile: Single column, collapsible sections
- [ ] Tablet: Two-column layout for some sections
- [ ] Desktop: Full form with sections

**Accessibility:**
- [ ] Keyboard navigation through form
- [ ] Screen reader announces section headings
- [ ] Form validation errors announced
- [ ] Focus management
- [ ] Image upload accessible

---


### 2.18 Settings Page (`/dashboard/settings`)
**Page Elements:**
- [ ] Page header with title
- [ ] Tabs: General, Privacy, Notifications, Billing, Data Management
- [ ] Save button (per section)

**General Tab:**
- [ ] Language preference dropdown
- [ ] Timezone dropdown
- [ ] Date format dropdown
- [ ] Currency dropdown
- [ ] Theme toggle (Light/Dark/Auto)
- [ ] "Save" button

**Privacy Tab:**
- [ ] Profile visibility dropdown (Public, Private, Nominees Only)
- [ ] Data sharing preferences checkboxes
- [ ] Activity tracking toggle
- [ ] Third-party integrations list
- [ ] "Revoke All Access" button
- [ ] "Save" button

**Notifications Tab:**
- [ ] Email notifications section:
  - [ ] Account activity toggle
  - [ ] Security alerts toggle
  - [ ] Reminders toggle
  - [ ] Newsletter toggle
- [ ] SMS notifications section:
  - [ ] Security alerts toggle
  - [ ] Reminders toggle
- [ ] Push notifications section:
  - [ ] All notifications toggle
  - [ ] Reminders toggle
  - [ ] Messages toggle
- [ ] Notification frequency dropdown (Instant, Daily Digest, Weekly Digest)
- [ ] "Save" button

**Billing Tab:**
- [ ] Current plan display
- [ ] Plan features list
- [ ] "Upgrade Plan" button
- [ ] Payment method section
- [ ] Billing history table
- [ ] "Download Invoice" buttons
- [ ] Next billing date
- [ ] "Cancel Subscription" button

**Data Management Tab:**
- [ ] "Export All Data" button
- [ ] Export format dropdown (JSON, CSV, PDF)
- [ ] "Download Data" button
- [ ] "Delete Account" button (with warning)
- [ ] Data retention policy information

**Functionality Tests:**
- [ ] Update general settings → saves successfully
- [ ] Change theme → UI updates immediately
- [ ] Update privacy settings → saves successfully
- [ ] Revoke third-party access → access removed
- [ ] Update notification preferences → saves successfully
- [ ] Test email notification → email sent
- [ ] Test SMS notification → SMS sent
- [ ] View billing history → shows all invoices
- [ ] Download invoice → PDF downloads
- [ ] Upgrade plan → redirects to payment
- [ ] Cancel subscription → confirmation → subscription cancelled
- [ ] Export data → generates export file
- [ ] Download exported data → file downloads
- [ ] Delete account → confirmation → account deleted

**Field Validations:**
- [ ] Language: Required
- [ ] Timezone: Required
- [ ] Date Format: Required
- [ ] Currency: Required
- [ ] Export Format: Required

**Delete Account Confirmation:**
- [ ] Warning message displayed
- [ ] "Type DELETE to confirm" input
- [ ] Confirmation checkbox
- [ ] "Delete Account" button (disabled until confirmed)
- [ ] "Cancel" button

**Responsive Design:**
- [ ] Mobile: Single column, collapsible sections
- [ ] Tablet: Two-column layout for some sections
- [ ] Desktop: Full layout with tabs

**Accessibility:**
- [ ] Keyboard navigation through settings
- [ ] Screen reader announces section headings
- [ ] Toggle switches accessible
- [ ] Focus management

---


### 2.19 Notifications Page (`/dashboard/notifications`)
**Page Elements:**
- [ ] Page header with title and unread count
- [ ] "Mark All as Read" button
- [ ] Filter tabs: All, Unread, Read
- [ ] Notifications list
- [ ] Each notification shows: Icon, Title, Message, Timestamp, Read Status

**Notification Types:**
- [ ] System notifications (updates, maintenance)
- [ ] Security notifications (login, password change)
- [ ] Reminder notifications
- [ ] Request notifications (nominee/trustee requests)
- [ ] Message notifications (special messages)
- [ ] Payment notifications (subscription, billing)

**Functionality Tests:**
- [ ] View notification → marks as read
- [ ] Mark single notification as read → status changes
- [ ] Mark all as read → all notifications marked
- [ ] Delete notification → confirmation → deleted
- [ ] Click notification → navigates to relevant page
- [ ] Filter by unread → shows only unread
- [ ] Filter by read → shows only read
- [ ] Real-time notifications (new notification appears without refresh)
- [ ] Notification badge updates in top bar
- [ ] Load more notifications (pagination/infinite scroll)

**Notification Display:**
- [ ] Icon based on notification type
- [ ] Title prominently displayed
- [ ] Message text (truncated if long)
- [ ] Timestamp (relative: "2 hours ago" or absolute)
- [ ] Unread indicator (bold text, dot, background color)
- [ ] Actions: Mark as Read, Delete
- [ ] Click to expand full message (if truncated)

**Empty State:**
- [ ] Shows when no notifications
- [ ] Displays appropriate message
- [ ] Shows illustration/icon

**Responsive Design:**
- [ ] Mobile: Full-width list, swipe actions
- [ ] Tablet: List with actions on hover
- [ ] Desktop: Full list with all actions visible

**Accessibility:**
- [ ] Keyboard navigation through notifications
- [ ] Screen reader announces notification details
- [ ] Unread status announced
- [ ] Focus management

---

### 2.20 Audit Log Page (`/dashboard/audit-log`)
**Page Elements:**
- [ ] Page header with title
- [ ] Date range filter
- [ ] Action type filter dropdown
- [ ] Search bar (search by action or IP)
- [ ] Audit log table with columns: Timestamp, Action, Description, IP Address, Device, Status
- [ ] Export button (CSV)
- [ ] Pagination controls

**Action Types:**
- [ ] Login/Logout
- [ ] Profile updates
- [ ] Data creation/modification/deletion
- [ ] Settings changes
- [ ] Password changes
- [ ] 2FA events
- [ ] File uploads/downloads
- [ ] Access grants/revocations

**Functionality Tests:**
- [ ] View audit log → shows all activities
- [ ] Filter by date range → shows activities in range
- [ ] Filter by action type → shows only selected type
- [ ] Search by IP address → filters results
- [ ] Search by action description → filters results
- [ ] Sort by timestamp (newest/oldest) → sorts correctly
- [ ] Export to CSV → downloads file with correct data
- [ ] Pagination → navigates through pages
- [ ] View detailed log entry → shows full information

**Log Entry Display:**
- [ ] Timestamp formatted correctly
- [ ] Action type with icon
- [ ] Description of action
- [ ] IP address
- [ ] Device/Browser information
- [ ] Status (Success, Failed, Warning)
- [ ] User agent (on hover or expand)

**Responsive Design:**
- [ ] Mobile: Card layout with key information
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table view

**Accessibility:**
- [ ] Keyboard navigation through log entries
- [ ] Screen reader announces log details
- [ ] Table headers properly defined
- [ ] Focus management

---


### 2.21 Invitation Status Page (`/dashboard/invitation-status`)
**Page Elements:**
- [ ] Page header with title
- [ ] Tabs: Nominees, Trustees
- [ ] Invitations list/table
- [ ] Each invitation shows: Name, Email, Sent Date, Status, Actions

**Nominees Tab:**
- [ ] Shows all nominee invitations
- [ ] Status indicators: Pending, Accepted, Rejected, Expired
- [ ] Actions: Resend, Cancel, View Details

**Trustees Tab:**
- [ ] Shows all trustee invitations
- [ ] Status indicators: Pending, Accepted, Rejected, Expired
- [ ] Actions: Resend, Cancel, View Details

**Functionality Tests:**
- [ ] View invitation details → shows full information
- [ ] Resend invitation → email sent again, new expiry date
- [ ] Cancel invitation → confirmation → status changes to Cancelled
- [ ] Filter by status → shows only selected status
- [ ] Search by name/email → filters results
- [ ] Invitation expires after X days → status changes to Expired
- [ ] Accepted invitation → status changes to Accepted
- [ ] Rejected invitation → status changes to Rejected

**Invitation Details Modal:**
- [ ] Invitee name and email
- [ ] Invitation type (Nominee/Trustee)
- [ ] Sent date
- [ ] Expiry date
- [ ] Status
- [ ] Access level (for nominees)
- [ ] Group details (for group trustees)
- [ ] Invitation message
- [ ] Activity history
- [ ] Close button

**Invitation Display:**
- [ ] Invitee name
- [ ] Email address
- [ ] Sent date formatted correctly
- [ ] Status badge (color-coded)
- [ ] Days until expiry (for pending)
- [ ] Actions column with appropriate buttons

**Responsive Design:**
- [ ] Mobile: Card layout
- [ ] Tablet: Scrollable table
- [ ] Desktop: Full table view

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces invitation details
- [ ] Modal keyboard trap
- [ ] Focus management

---


## 3. Nominee & Trustee Pages

### 3.1 Nominee Onboarding Page (`/nominee-onboarding`)
**Page Elements:**
- [ ] Welcome message
- [ ] Invitation details
- [ ] Owner information
- [ ] Access level information
- [ ] "Accept" button
- [ ] "Reject" button
- [ ] Privacy policy link
- [ ] Terms of service link

**Functionality Tests:**
- [ ] Valid token → shows invitation details
- [ ] Invalid token → error message displayed
- [ ] Expired token → error message displayed
- [ ] Accept invitation → status changes, redirect to accepted page
- [ ] Reject invitation → confirmation modal → status changes
- [ ] Token already used → error message

**Responsive Design:**
- [ ] Mobile: Single column layout
- [ ] Tablet/Desktop: Centered card layout

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces invitation details
- [ ] Focus management

---

### 3.2 Nominee Accepted Page (`/nominee-onboarding/accepted`)
**Page Elements:**
- [ ] Welcome message
- [ ] Tabs: Sign Up, Request For Approval
- [ ] Sidebar with accessible sections
- [ ] Dashboard view

**Sign Up Tab:**
- [ ] Illustration
- [ ] Description text
- [ ] "Sign Up" button
- [ ] Pre-filled name and email

**Request For Approval Tab:**
- [ ] Locked sections list
- [ ] Message textarea
- [ ] "Request Access" button
- [ ] Success message after request sent

**Sidebar:**
- [ ] Dashboard link
- [ ] Accessible sections (unlocked)
- [ ] Locked sections (with lock icon)
- [ ] Section grouping (Finance, Family, Financial Planning)

**Functionality Tests:**
- [ ] View accessible section → shows data
- [ ] Click locked section → shows request modal
- [ ] Send access request → request sent to trustee
- [ ] Sign up button → redirects to registration with pre-filled data
- [ ] Real-time access updates (when trustee approves)
- [ ] Data displays correctly for each section

**Responsive Design:**
- [ ] Mobile: Collapsible sidebar, full-width content
- [ ] Tablet/Desktop: Fixed sidebar, content area

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces locked/unlocked status
- [ ] Focus management

---


### 3.3 Trustee Onboarding Page (`/trustee-onboarding`)
**Page Elements:**
- [ ] Welcome message
- [ ] Invitation details
- [ ] Owner information
- [ ] Trustee responsibilities description
- [ ] "Accept" button
- [ ] "Reject" button
- [ ] Terms and conditions

**Functionality Tests:**
- [ ] Valid token → shows invitation details
- [ ] Invalid token → error message displayed
- [ ] Expired token → error message displayed
- [ ] Accept invitation → status changes, redirect to instructions
- [ ] Reject invitation → confirmation modal → status changes
- [ ] Token already used → error message
- [ ] Group trustee → shows group details and approval threshold

**Responsive Design:**
- [ ] Mobile: Single column layout
- [ ] Tablet/Desktop: Centered card layout

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces invitation details
- [ ] Focus management

---

### 3.4 Trustee Hub Page (`/trustee-hub`)
**Page Elements:**
- [ ] Welcome message
- [ ] Owner information
- [ ] Sidebar with all sections (locked, redirect to signup)
- [ ] Dashboard view with tabs
- [ ] Tabs: Sign Up, Pending Requests

**Sign Up Tab:**
- [ ] Illustration
- [ ] Description text
- [ ] "Sign Up" button
- [ ] Pre-filled name and email

**Pending Requests Tab:**
- [ ] Nominee access requests list
- [ ] Each request shows: Nominee name, requested sections, message, date
- [ ] Actions: Approve, Reject

**Approve Request Modal:**
- [ ] Requested sections with checkboxes
- [ ] "Approve All" / "Approve Selected" options
- [ ] Approval notes textarea
- [ ] "Approve" button
- [ ] "Cancel" button

**Reject Request Modal:**
- [ ] Rejection reason textarea
- [ ] "Reject" button
- [ ] "Cancel" button

**Functionality Tests:**
- [ ] View pending requests → shows all requests
- [ ] Approve request → access granted to nominee
- [ ] Approve selected sections → partial access granted
- [ ] Reject request → nominee notified
- [ ] Sign up button → redirects to registration
- [ ] Sidebar sections redirect to signup
- [ ] Group trustee approval threshold enforced

**Responsive Design:**
- [ ] Mobile: Collapsible sidebar, full-width content
- [ ] Tablet/Desktop: Fixed sidebar, content area

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces request details
- [ ] Modal keyboard trap
- [ ] Focus management

---


## 4. Admin Dashboard Pages

### 4.1 Admin Login Page (`/admin/login`)
**Page Elements:**
- [ ] Admin logo/branding
- [ ] Email input field
- [ ] Password input field
- [ ] "Sign in" button
- [ ] "Forgot password?" link

**Functionality Tests:**
- [ ] Valid admin credentials → successful login
- [ ] Invalid credentials → error message
- [ ] Non-admin user → access denied
- [ ] Empty fields → validation errors
- [ ] Redirect to admin dashboard after login

**Responsive Design:**
- [ ] Mobile/Tablet/Desktop: Centered form

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Focus indicators

---

### 4.2 Admin Dashboard Home (`/admin/dashboard`)
**Page Elements:**
- [ ] Admin sidebar navigation
- [ ] Top bar with admin profile
- [ ] Key metrics cards (Total Users, Active Subscriptions, Revenue, Support Tickets)
- [ ] Recent activity feed
- [ ] Quick actions section

**Functionality Tests:**
- [ ] All metrics display correctly
- [ ] Recent activity updates in real-time
- [ ] Quick actions navigate to correct pages
- [ ] Sidebar navigation works

**Responsive Design:**
- [ ] Mobile: Collapsible sidebar
- [ ] Tablet/Desktop: Fixed sidebar

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces metrics
- [ ] Focus management

---

### 4.3 Admin Users Page (`/admin/dashboard/users`)
**Page Elements:**
- [ ] Page header with user count
- [ ] Search bar
- [ ] Filter options (Status, Plan, Registration Date)
- [ ] Users table with columns: Name, Email, Plan, Status, Registered Date, Actions
- [ ] Pagination controls
- [ ] Export button

**Functionality Tests:**
- [ ] View all users → displays correctly
- [ ] Search by name/email → filters results
- [ ] Filter by status → shows only selected status
- [ ] Filter by plan → shows only selected plan
- [ ] View user details → shows full profile
- [ ] Edit user → updates correctly
- [ ] Suspend user → status changes
- [ ] Delete user → confirmation → deleted
- [ ] Export users → CSV downloads

**Responsive Design:**
- [ ] Mobile: Card layout
- [ ] Tablet/Desktop: Table view

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Focus management

---


## 5. Landing & Public Pages

### 5.1 Landing Home Page (`/landing`)
**Page Elements:**
- [ ] Navigation bar with logo and menu
- [ ] Hero section with headline and CTA
- [ ] Features section
- [ ] How it works section
- [ ] Testimonials section
- [ ] Pricing preview
- [ ] FAQ section
- [ ] Footer with links

**Functionality Tests:**
- [ ] All navigation links work
- [ ] CTA buttons navigate to registration
- [ ] Smooth scroll to sections
- [ ] Mobile menu toggle works
- [ ] All images load correctly
- [ ] Video (if any) plays correctly

**Responsive Design:**
- [ ] Mobile: Stacked sections, hamburger menu
- [ ] Tablet: 2-column layouts
- [ ] Desktop: Full layouts

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Alt text for images
- [ ] Focus indicators

---

### 5.2 Features Page (`/landing/features`)
**Page Elements:**
- [ ] Page header
- [ ] Features grid/list
- [ ] Each feature with icon, title, description
- [ ] CTA section

**Functionality Tests:**
- [ ] All features display correctly
- [ ] Icons load correctly
- [ ] CTA navigates to registration

**Responsive Design:**
- [ ] Mobile: Single column
- [ ] Tablet: 2-column grid
- [ ] Desktop: 3-4 column grid

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Focus management

---

### 5.3 Pricing Page (`/landing/pricing`)
**Page Elements:**
- [ ] Page header
- [ ] Pricing plans cards (Free, Premium, Enterprise)
- [ ] Feature comparison table
- [ ] FAQ section
- [ ] CTA buttons

**Functionality Tests:**
- [ ] All plans display correctly
- [ ] Feature comparison accurate
- [ ] CTA buttons navigate to registration/payment
- [ ] Toggle between monthly/yearly pricing

**Responsive Design:**
- [ ] Mobile: Stacked cards
- [ ] Tablet: 2-column layout
- [ ] Desktop: 3-column layout

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces prices
- [ ] Focus management

---

### 5.4 About Us Page (`/landing/about-us`)
**Page Elements:**
- [ ] Page header
- [ ] Company story section
- [ ] Mission and vision
- [ ] Team section
- [ ] Values section

**Functionality Tests:**
- [ ] All content displays correctly
- [ ] Team photos load correctly
- [ ] Links work correctly

**Responsive Design:**
- [ ] Mobile: Single column
- [ ] Tablet/Desktop: Multi-column layouts

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Alt text for team photos

---

### 5.5 Contact Us Page (`/landing/contact-us`)
**Page Elements:**
- [ ] Page header
- [ ] Contact form (Name, Email, Subject, Message)
- [ ] Contact information (Email, Phone, Address)
- [ ] Map (if applicable)
- [ ] Social media links

**Contact Form:**
- [ ] Name input
- [ ] Email input
- [ ] Subject input
- [ ] Message textarea
- [ ] "Send Message" button

**Functionality Tests:**
- [ ] Submit form with valid data → success message
- [ ] Empty fields → validation errors
- [ ] Invalid email → validation error
- [ ] Form submission sends email
- [ ] Success message displayed after submission

**Field Validations:**
- [ ] Name: Required, min 2 chars, max 255 chars
- [ ] Email: Required, valid email format
- [ ] Subject: Required, min 3 chars, max 255 chars
- [ ] Message: Required, min 10 chars, max 2000 chars

**Responsive Design:**
- [ ] Mobile: Single column
- [ ] Tablet/Desktop: Two-column layout

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Form validation announced

---

### 5.6 FAQ Page (`/landing/faq`)
**Page Elements:**
- [ ] Page header
- [ ] Search bar
- [ ] FAQ categories
- [ ] Accordion-style Q&A items
- [ ] "Still have questions?" CTA

**Functionality Tests:**
- [ ] Search FAQs → filters results
- [ ] Click question → expands answer
- [ ] Click again → collapses answer
- [ ] Filter by category → shows only selected category
- [ ] CTA navigates to contact page

**Responsive Design:**
- [ ] Mobile: Single column, full-width accordions
- [ ] Tablet/Desktop: Two-column layout

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader announces expanded/collapsed state
- [ ] Focus management

---

### 5.7 Privacy Policy Page (`/privacy`)
**Page Elements:**
- [ ] Page header
- [ ] Table of contents
- [ ] Policy sections
- [ ] Last updated date

**Functionality Tests:**
- [ ] All sections display correctly
- [ ] Table of contents links work
- [ ] Smooth scroll to sections

**Responsive Design:**
- [ ] Mobile: Single column
- [ ] Tablet/Desktop: Sidebar TOC + content

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Skip links available

---

### 5.8 Terms of Service Page (`/terms`)
**Page Elements:**
- [ ] Page header
- [ ] Table of contents
- [ ] Terms sections
- [ ] Last updated date

**Functionality Tests:**
- [ ] All sections display correctly
- [ ] Table of contents links work
- [ ] Smooth scroll to sections

**Responsive Design:**
- [ ] Mobile: Single column
- [ ] Tablet/Desktop: Sidebar TOC + content

**Accessibility:**
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Skip links available

---


## 6. Cross-Cutting Concerns

### 6.1 Navigation & Sidebar
**Elements to Test:**
- [ ] Logo navigates to home/dashboard
- [ ] All menu items navigate correctly
- [ ] Active page highlighted in sidebar
- [ ] Sidebar collapses/expands on mobile
- [ ] Sidebar persists state across page navigation
- [ ] Keyboard navigation through menu items
- [ ] Screen reader announces menu structure

**Responsive Behavior:**
- [ ] Mobile: Hamburger menu, overlay sidebar
- [ ] Tablet: Collapsible sidebar
- [ ] Desktop: Fixed sidebar

---

### 6.2 Top Bar / Header
**Elements to Test:**
- [ ] User profile dropdown works
- [ ] Notifications bell shows unread count
- [ ] Notifications dropdown displays recent notifications
- [ ] Search functionality (if applicable)
- [ ] Settings link navigates correctly
- [ ] Logout button works
- [ ] Profile photo displays correctly

**Responsive Behavior:**
- [ ] Mobile: Compact layout, icons only
- [ ] Tablet/Desktop: Full layout with text

---

### 6.3 Authentication & Authorization
**Tests:**
- [ ] Unauthenticated user redirected to login
- [ ] Authenticated user can access protected pages
- [ ] Session timeout after inactivity
- [ ] Token refresh works correctly
- [ ] Role-based access control enforced
- [ ] Nominee can only access granted sections
- [ ] Trustee has appropriate permissions
- [ ] Admin has full access

---

### 6.4 Error Handling
**Tests:**
- [ ] 404 page displays for invalid routes
- [ ] 500 error page displays for server errors
- [ ] Network error handling (offline mode)
- [ ] API error messages displayed correctly
- [ ] Form validation errors displayed
- [ ] Toast notifications for errors
- [ ] Error boundaries catch React errors
- [ ] Retry mechanism for failed requests

---

### 6.5 Loading States
**Tests:**
- [ ] Page loading skeleton displays
- [ ] Button loading state (spinner, disabled)
- [ ] Table loading skeleton
- [ ] Card loading skeleton
- [ ] Progress bars for uploads
- [ ] Infinite scroll loading indicator
- [ ] Lazy loading for images

---

### 6.6 Empty States
**Tests:**
- [ ] Empty state displays when no data
- [ ] Appropriate message and illustration
- [ ] CTA button to add first item
- [ ] Empty search results state
- [ ] Empty filter results state

---

### 6.7 Modals & Dialogs
**Tests:**
- [ ] Modal opens correctly
- [ ] Modal closes on X button
- [ ] Modal closes on Cancel button
- [ ] Modal closes on backdrop click
- [ ] Modal closes on Escape key
- [ ] Focus trapped within modal
- [ ] Focus returns to trigger after close
- [ ] Scroll locked when modal open
- [ ] Confirmation dialogs work correctly

---

### 6.8 Forms & Validation
**Tests:**
- [ ] Required field validation
- [ ] Email format validation
- [ ] Phone format validation
- [ ] URL format validation
- [ ] Number range validation
- [ ] Date validation (past/future)
- [ ] Password strength validation
- [ ] Custom validation rules
- [ ] Real-time validation
- [ ] Validation on blur
- [ ] Validation on submit
- [ ] Error messages display correctly
- [ ] Success messages display correctly

---

### 6.9 File Uploads
**Tests:**
- [ ] Single file upload works
- [ ] Multiple file upload works
- [ ] Drag and drop works
- [ ] File type validation
- [ ] File size validation
- [ ] Upload progress indicator
- [ ] Cancel upload works
- [ ] Retry failed upload
- [ ] Preview uploaded files
- [ ] Delete uploaded files

---

### 6.10 Search & Filters
**Tests:**
- [ ] Search by text works
- [ ] Search is case-insensitive
- [ ] Search debouncing works
- [ ] Clear search button works
- [ ] Filter by category works
- [ ] Filter by date range works
- [ ] Filter by status works
- [ ] Multiple filters work together
- [ ] Clear all filters works
- [ ] Filter state persists on navigation

---

### 6.11 Sorting & Pagination
**Tests:**
- [ ] Sort by column (ascending/descending)
- [ ] Sort indicator displays correctly
- [ ] Pagination controls work
- [ ] Page size selector works
- [ ] Jump to page works
- [ ] First/Last page buttons work
- [ ] Infinite scroll works (if applicable)
- [ ] Load more button works (if applicable)

---

### 6.12 Notifications & Toasts
**Tests:**
- [ ] Success toast displays
- [ ] Error toast displays
- [ ] Warning toast displays
- [ ] Info toast displays
- [ ] Toast auto-dismisses after timeout
- [ ] Toast can be manually dismissed
- [ ] Multiple toasts stack correctly
- [ ] Toast position correct (top/bottom, left/right)

---

### 6.13 Responsive Design
**Breakpoints to Test:**
- [ ] Mobile Small (320px-374px)
- [ ] Mobile Medium (375px-424px)
- [ ] Mobile Large (425px-767px)
- [ ] Tablet (768px-1023px)
- [ ] Desktop Small (1024px-1439px)
- [ ] Desktop Large (1440px+)

**Elements to Test:**
- [ ] Layout adapts correctly
- [ ] Text remains readable
- [ ] Images scale appropriately
- [ ] Buttons are touch-friendly (min 44x44px)
- [ ] Forms are usable
- [ ] Tables scroll or adapt
- [ ] Modals fit screen
- [ ] Navigation adapts

---

### 6.14 Accessibility (WCAG 2.1 AA)
**Tests:**
- [ ] Keyboard navigation works throughout
- [ ] Focus indicators visible
- [ ] Skip to main content link
- [ ] Heading hierarchy correct (h1, h2, h3...)
- [ ] Alt text for all images
- [ ] ARIA labels for interactive elements
- [ ] ARIA live regions for dynamic content
- [ ] Color contrast meets 4.5:1 ratio
- [ ] Text can be resized to 200%
- [ ] No keyboard traps
- [ ] Form labels associated with inputs
- [ ] Error messages announced
- [ ] Screen reader testing (NVDA, JAWS, VoiceOver)

---

### 6.15 Performance
**Tests:**
- [ ] Page load time < 3 seconds
- [ ] Time to interactive < 5 seconds
- [ ] Images optimized and lazy loaded
- [ ] Code splitting implemented
- [ ] Bundle size optimized
- [ ] API response time < 1 second
- [ ] Database queries optimized
- [ ] Caching implemented
- [ ] CDN used for static assets

---

### 6.16 Security
**Tests:**
- [ ] HTTPS enforced
- [ ] XSS protection implemented
- [ ] CSRF protection implemented
- [ ] SQL injection prevention
- [ ] Input sanitization
- [ ] Output encoding
- [ ] Secure password storage (hashing)
- [ ] Session management secure
- [ ] Rate limiting implemented
- [ ] File upload security
- [ ] API authentication required
- [ ] Authorization checks enforced

---

### 6.17 Browser Compatibility
**Browsers to Test:**
- [ ] Chrome (latest 2 versions)
- [ ] Firefox (latest 2 versions)
- [ ] Safari (latest 2 versions)
- [ ] Edge (latest 2 versions)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

### 6.18 Email Notifications
**Tests:**
- [ ] Welcome email sent on registration
- [ ] Email verification sent
- [ ] Password reset email sent
- [ ] Invitation emails sent (nominee/trustee)
- [ ] Reminder emails sent
- [ ] Notification emails sent
- [ ] Email templates render correctly
- [ ] Links in emails work
- [ ] Unsubscribe link works
- [ ] Email deliverability tested

---

## 7. Testing Checklist Summary

### Pre-Testing Setup
- [ ] Test environment configured
- [ ] Test data prepared
- [ ] Test accounts created (user, admin, nominee, trustee)
- [ ] Browser dev tools ready
- [ ] Screen reader installed (for accessibility testing)
- [ ] Mobile devices/emulators ready

### Testing Process
1. **Functional Testing**: Verify all features work as expected
2. **UI/UX Testing**: Check visual design and user experience
3. **Responsive Testing**: Test on all device sizes
4. **Accessibility Testing**: Verify WCAG compliance
5. **Performance Testing**: Check load times and responsiveness
6. **Security Testing**: Verify security measures
7. **Browser Testing**: Test on all supported browsers
8. **Regression Testing**: Verify existing features still work after changes

### Bug Reporting
When a bug is found, document:
- [ ] Page/Feature affected
- [ ] Steps to reproduce
- [ ] Expected behavior
- [ ] Actual behavior
- [ ] Screenshots/videos
- [ ] Browser/Device information
- [ ] Severity (Critical, High, Medium, Low)
- [ ] Priority (P0, P1, P2, P3)

---

## 8. Sign-Off Checklist

### Before Production Release
- [ ] All critical bugs fixed
- [ ] All high-priority bugs fixed
- [ ] Regression testing completed
- [ ] Performance benchmarks met
- [ ] Security audit completed
- [ ] Accessibility audit completed
- [ ] Browser compatibility verified
- [ ] Mobile responsiveness verified
- [ ] Email notifications tested
- [ ] Backup and recovery tested
- [ ] Monitoring and logging configured
- [ ] Documentation updated
- [ ] User acceptance testing completed
- [ ] Stakeholder approval obtained

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**Maintained By**: QA Team



---

## INTERNAL USER TESTING - OPERATIONS DASHBOARD

### Operations User - Debt/Loan Approval Verification Flow

**Purpose**: Internal users (operations team) need to verify debt/loan entries submitted by users before they become visible to counterparties. This ensures data accuracy and prevents fraudulent claims.

---

### Test Scenario 1: User Creates Debt/Loan Entry

**User Actions (Dashboard):**
1. [ ] User logs into dashboard
2. [ ] Navigate to Debts & Loans page (`/dashboard/debts-loans`)
3. [ ] Click "Add Debt/Loan" button
4. [ ] Fill in all required fields:
   - [ ] Transaction Type: "Given" or "Received"
   - [ ] Person Name: Enter counterparty name
   - [ ] Person Email: Enter counterparty email (REQUIRED)
   - [ ] Amount: Enter loan amount
   - [ ] Interest Rate: Enter percentage (optional)
   - [ ] Interest Cycle: Select cycle (optional)
   - [ ] Start Date: Select date
   - [ ] Due Date: Select date (optional)
   - [ ] Status: Select status
   - [ ] Payment Mode: Select mode
   - [ ] Security: Enter details (optional)
   - [ ] Purpose/Description: Enter description
   - [ ] Attachment: Upload document (optional)
5. [ ] Click "Submit" button
6. [ ] Verify success message appears
7. [ ] Verify entry appears in user's debt/loan list
8. [ ] Verify entry shows "Pending Approval" status badge

**Expected Results:**
- [ ] Entry saved successfully
- [ ] Entry visible in user's dashboard
- [ ] Status shows as "Pending Approval" or "Unapproved"
- [ ] Entry NOT visible to counterparty yet
- [ ] Approval request sent to operations team

---

### Test Scenario 2: Operations User Reviews Pending Entry

**Operations User Actions (Operations Dashboard):**
1. [ ] Operations user logs into operations dashboard (`/operations/login`)
2. [ ] Navigate to "Pending Approvals" or "Debt/Loan Approvals" page
3. [ ] Verify pending entry appears in list
4. [ ] Click on entry to view details
5. [ ] Review all submitted information:
   - [ ] User details (name, email)
   - [ ] Counterparty details (name, email)
   - [ ] Transaction details (amount, dates, interest)
   - [ ] Attached documents (if any)
6. [ ] Verify data accuracy and completeness

**Expected Results:**
- [ ] Pending entry visible in operations dashboard
- [ ] All user-submitted data displayed correctly
- [ ] Counterparty email visible for verification
- [ ] Attached documents viewable/downloadable
- [ ] Approve/Reject buttons available

---

### Test Scenario 3: Operations User Approves Entry

**Operations User Actions:**
1. [ ] Click "Approve" button on pending entry
2. [ ] Confirm approval in confirmation modal
3. [ ] Verify success message appears
4. [ ] Verify entry moves from "Pending" to "Approved" list

**Expected Results:**
- [ ] Entry approved successfully
- [ ] Entry removed from pending list
- [ ] Entry appears in approved list
- [ ] Notification sent to counterparty email
- [ ] Entry becomes visible to counterparty (if they have account)
- [ ] Entry status changes to "Active" in user's dashboard
- [ ] Financial fields become locked (cannot be edited by user)

**User Dashboard Verification:**
1. [ ] User refreshes their dashboard
2. [ ] Verify entry no longer shows "Pending Approval" badge
3. [ ] Verify entry shows "Active" or "Approved" status
4. [ ] Try to edit financial fields (amount, interest rate)
5. [ ] Verify financial fields are locked/disabled
6. [ ] Verify lock icon and message displayed
7. [ ] Verify non-financial fields still editable (notes, description)

**Counterparty Verification (if counterparty has account):**
1. [ ] Counterparty logs into their account
2. [ ] Navigate to Debts & Loans page
3. [ ] Verify entry appears in their list
4. [ ] Verify transaction type is opposite (Given ↔ Received)
5. [ ] Verify all details match
6. [ ] Verify they can view but not edit the entry

---

### Test Scenario 4: Operations User Rejects Entry

**Operations User Actions:**
1. [ ] Click "Reject" button on pending entry
2. [ ] Enter rejection reason in modal
3. [ ] Confirm rejection
4. [ ] Verify success message appears

**Expected Results:**
- [ ] Entry rejected successfully
- [ ] Entry removed from pending list
- [ ] Entry appears in rejected list
- [ ] Notification sent to user with rejection reason
- [ ] Entry remains in user's dashboard with "Rejected" status
- [ ] User can edit and resubmit

**User Dashboard Verification:**
1. [ ] User refreshes their dashboard
2. [ ] Verify entry shows "Rejected" status badge
3. [ ] Verify rejection reason displayed
4. [ ] Verify entry is still editable
5. [ ] User can edit and resubmit for approval

---

### Test Scenario 5: Transaction Entry Verification (Similar Flow)

**User Creates Transaction:**
1. [ ] User navigates to Transactions page (`/dashboard/transactions`)
2. [ ] Click "Add Transaction" button
3. [ ] Fill in transaction details:
   - [ ] Transaction Name
   - [ ] Amount
   - [ ] Transaction Type: "Paid" or "Received"
   - [ ] Payment Mode
   - [ ] Transaction Date (native date picker)
   - [ ] Description
   - [ ] Attachment (optional)
4. [ ] Click "Save Transaction"
5. [ ] Verify transaction appears in list

**Expected Results:**
- [ ] Transaction saved successfully
- [ ] Transaction visible immediately (no approval needed for regular transactions)
- [ ] Date picker uses native Windows date picker
- [ ] All fields saved correctly

**Transaction Edit Flow:**
1. [ ] Click edit icon on transaction
2. [ ] Modify transaction details
3. [ ] Change date using native date picker
4. [ ] Click "Save Changes"
5. [ ] Verify updates saved correctly

---

### Test Scenario 6: Debt/Loan Payment Logging (Post-Approval)

**User Logs Payment:**
1. [ ] User opens approved debt/loan entry
2. [ ] Click "Log Payment" button
3. [ ] Enter payment details:
   - [ ] Payment amount
   - [ ] Payment date
   - [ ] Payment method
   - [ ] Notes (optional)
4. [ ] Submit payment log
5. [ ] Verify payment appears in payment history
6. [ ] Verify "Amount Due" automatically recalculates

**Expected Results:**
- [ ] Payment logged successfully
- [ ] Payment history updated
- [ ] Amount Due = Original Amount - Total Payments
- [ ] Interest calculations updated (if applicable)
- [ ] User cannot manually edit "Amount Due" field

---

### Test Scenario 7: Counterparty Confirmation Flow

**Counterparty Receives Email:**
1. [ ] Counterparty receives approval notification email
2. [ ] Email contains:
   - [ ] Debt/loan details
   - [ ] Link to view/confirm entry
   - [ ] Link to create account (if no account)
3. [ ] Click link in email

**Counterparty Without Account:**
1. [ ] Redirected to registration page
2. [ ] Pre-filled email from debt/loan entry
3. [ ] Complete registration
4. [ ] After login, see debt/loan entry in dashboard

**Counterparty With Account:**
1. [ ] Redirected to login page
2. [ ] After login, see debt/loan entry in dashboard
3. [ ] Can view all details
4. [ ] Can confirm or dispute entry
5. [ ] If confirmed, entry marked as "Confirmed"
6. [ ] If disputed, notification sent to operations

---

### Test Scenario 8: Edge Cases and Error Handling

**Test Invalid Data:**
1. [ ] Try to submit debt/loan without required fields
2. [ ] Verify validation errors displayed
3. [ ] Try to enter negative amount
4. [ ] Verify error message
5. [ ] Try to enter invalid email format
6. [ ] Verify email validation error
7. [ ] Try to upload file larger than 10MB
8. [ ] Verify file size error

**Test Date Picker:**
1. [ ] Open date picker (should be native Windows picker)
2. [ ] Try to select future date for start date
3. [ ] Verify future dates disabled/prevented
4. [ ] Select valid date
5. [ ] Verify date saved in correct format (YYYY-MM-DD)
6. [ ] Verify date displays correctly in UI

**Test Concurrent Edits:**
1. [ ] User edits pending entry
2. [ ] Operations user approves same entry simultaneously
3. [ ] Verify conflict handling
4. [ ] Verify appropriate error message

**Test Network Errors:**
1. [ ] Disconnect network
2. [ ] Try to submit entry
3. [ ] Verify error message displayed
4. [ ] Reconnect network
5. [ ] Retry submission
6. [ ] Verify success

---

### Test Scenario 9: Bulk Operations Testing

**Operations User Bulk Actions:**
1. [ ] Select multiple pending entries (checkbox selection)
2. [ ] Click "Bulk Approve" button
3. [ ] Confirm bulk approval
4. [ ] Verify all selected entries approved
5. [ ] Verify notifications sent to all counterparties

**Expected Results:**
- [ ] All selected entries approved
- [ ] All entries moved to approved list
- [ ] All counterparties notified
- [ ] No errors or partial failures

---

### Test Scenario 10: Reporting and Analytics

**Operations Dashboard Reports:**
1. [ ] Navigate to Reports section
2. [ ] View pending approvals count
3. [ ] View approved entries count
4. [ ] View rejected entries count
5. [ ] Filter by date range
6. [ ] Filter by user
7. [ ] Export report to CSV/PDF

**Expected Results:**
- [ ] All counts accurate
- [ ] Filters work correctly
- [ ] Export contains correct data
- [ ] Charts/graphs display correctly

---

### Critical Verification Checklist

**Before Approving Any Entry:**
- [ ] User identity verified
- [ ] Counterparty email valid and verified
- [ ] Amount is reasonable and not suspicious
- [ ] Dates are logical (start date before due date)
- [ ] Supporting documents reviewed (if provided)
- [ ] No duplicate entries exist
- [ ] Interest calculations correct (if applicable)

**After Approval:**
- [ ] Entry visible to counterparty
- [ ] Notification email sent successfully
- [ ] Financial fields locked in user dashboard
- [ ] Entry status updated correctly
- [ ] Audit log entry created

**Security Checks:**
- [ ] Operations user has proper permissions
- [ ] Approval actions logged in audit trail
- [ ] Sensitive data (emails, amounts) encrypted
- [ ] No unauthorized access to pending entries
- [ ] Session timeout works correctly

---

### Performance Testing

**Load Testing:**
- [ ] Test with 100+ pending entries
- [ ] Verify page loads within 2 seconds
- [ ] Verify search/filter performance
- [ ] Test bulk approval with 50+ entries
- [ ] Verify no timeout errors

**Concurrent Users:**
- [ ] Multiple operations users reviewing entries
- [ ] Multiple users submitting entries simultaneously
- [ ] Verify no race conditions
- [ ] Verify data consistency

---

### Browser and Device Testing

**Desktop Browsers:**
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Edge (latest)
- [ ] Safari (latest)

**Mobile Browsers:**
- [ ] Chrome Mobile
- [ ] Safari iOS
- [ ] Samsung Internet

**Native Date Picker Verification:**
- [ ] Windows: Verify Windows date picker appears
- [ ] macOS: Verify macOS date picker appears
- [ ] iOS: Verify iOS date picker appears
- [ ] Android: Verify Android date picker appears

---

### Accessibility Testing

**Keyboard Navigation:**
- [ ] Tab through all form fields
- [ ] Enter key submits forms
- [ ] Escape key closes modals
- [ ] Arrow keys navigate date picker

**Screen Reader:**
- [ ] All labels announced correctly
- [ ] Error messages announced
- [ ] Status changes announced
- [ ] Table data announced properly

**Visual:**
- [ ] High contrast mode works
- [ ] Text zoom to 200% works
- [ ] Focus indicators visible
- [ ] Color not sole indicator of status

---

### Regression Testing

**After Each Update:**
- [ ] Existing approved entries still visible
- [ ] Existing pending entries still accessible
- [ ] Payment logs still accurate
- [ ] Reports still generate correctly
- [ ] Email notifications still sent
- [ ] Date pickers still work (native HTML5)
- [ ] File uploads still work
- [ ] Search and filters still work

---

**Test Completion Sign-off:**

| Test Scenario | Status | Tested By | Date | Notes |
|--------------|--------|-----------|------|-------|
| User Creates Entry | ⬜ Pass / ⬜ Fail | | | |
| Operations Reviews | ⬜ Pass / ⬜ Fail | | | |
| Operations Approves | ⬜ Pass / ⬜ Fail | | | |
| Operations Rejects | ⬜ Pass / ⬜ Fail | | | |
| Transaction Flow | ⬜ Pass / ⬜ Fail | | | |
| Payment Logging | ⬜ Pass / ⬜ Fail | | | |
| Counterparty Flow | ⬜ Pass / ⬜ Fail | | | |
| Edge Cases | ⬜ Pass / ⬜ Fail | | | |
| Bulk Operations | ⬜ Pass / ⬜ Fail | | | |
| Reporting | ⬜ Pass / ⬜ Fail | | | |

---

**Critical Issues Found:**
1. 
2. 
3. 

**Non-Critical Issues Found:**
1. 
2. 
3. 

**Recommendations:**
1. 
2. 
3. 

---

**Final Approval:**
- [ ] All critical tests passed
- [ ] All critical issues resolved
- [ ] Documentation updated
- [ ] Ready for production deployment

**Approved By:** ________________  
**Date:** ________________  
**Signature:** ________________
