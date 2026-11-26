/**
 * Example usage of ResponsiveTable component
 * 
 * This file demonstrates how to use the ResponsiveTable component
 * with various configurations.
 */

import { ResponsiveTable, ColumnDef } from './responsive-table';
import { Badge } from './badge';
import { Button } from './button';

// Example data type
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  joinedDate: string;
}

// Example data
const users: User[] = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'Admin',
    status: 'active',
    joinedDate: '2024-01-15',
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane@example.com',
    role: 'User',
    status: 'active',
    joinedDate: '2024-02-20',
  },
  {
    id: 3,
    name: 'Bob Johnson',
    email: 'bob@example.com',
    role: 'User',
    status: 'inactive',
    joinedDate: '2024-03-10',
  },
];

// Example 1: Basic usage with essential columns
export function BasicResponsiveTableExample() {
  const columns: ColumnDef<User>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (user) => user.name,
      essential: true, // Show on mobile
    },
    {
      id: 'email',
      header: 'Email',
      cell: (user) => user.email,
      essential: true, // Show on mobile
    },
    {
      id: 'role',
      header: 'Role',
      cell: (user) => user.role,
      essential: false, // Hidden on mobile by default
    },
    {
      id: 'status',
      header: 'Status',
      cell: (user) => (
        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
          {user.status}
        </Badge>
      ),
      essential: false,
    },
    {
      id: 'joinedDate',
      header: 'Joined Date',
      cell: (user) => new Date(user.joinedDate).toLocaleDateString(),
      essential: false,
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Users</h2>
      <ResponsiveTable
        data={users}
        columns={columns}
        enableExpand={true}
      />
    </div>
  );
}

// Example 2: Custom mobile card renderer
export function CustomMobileCardExample() {
  const columns: ColumnDef<User>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (user) => user.name,
    },
    {
      id: 'email',
      header: 'Email',
      cell: (user) => user.email,
    },
    {
      id: 'role',
      header: 'Role',
      cell: (user) => user.role,
    },
    {
      id: 'status',
      header: 'Status',
      cell: (user) => (
        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
          {user.status}
        </Badge>
      ),
    },
  ];

  const customMobileRenderer = (user: User) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">{user.name}</h3>
        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
          {user.status}
        </Badge>
      </div>
      <div className="text-sm text-muted-foreground">{user.email}</div>
      <div className="flex items-center justify-between">
        <span className="text-sm">{user.role}</span>
        <Button size="sm" variant="outline">
          View Details
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Users (Custom Mobile View)</h2>
      <ResponsiveTable
        data={users}
        columns={columns}
        mobileCardRenderer={customMobileRenderer}
      />
    </div>
  );
}

// Example 3: Specify essential columns by ID
export function EssentialColumnsExample() {
  const columns: ColumnDef<User>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (user) => user.name,
    },
    {
      id: 'email',
      header: 'Email',
      cell: (user) => user.email,
    },
    {
      id: 'role',
      header: 'Role',
      cell: (user) => user.role,
    },
    {
      id: 'status',
      header: 'Status',
      cell: (user) => (
        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
          {user.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Users (Name & Status Only on Mobile)</h2>
      <ResponsiveTable
        data={users}
        columns={columns}
        essentialColumns={['name', 'status']} // Only show these on mobile
        enableExpand={true}
      />
    </div>
  );
}

// Example 4: With actions column
export function WithActionsExample() {
  const columns: ColumnDef<User>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (user) => user.name,
      essential: true,
    },
    {
      id: 'email',
      header: 'Email',
      cell: (user) => user.email,
      essential: true,
    },
    {
      id: 'role',
      header: 'Role',
      cell: (user) => user.role,
    },
    {
      id: 'status',
      header: 'Status',
      cell: (user) => (
        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
          {user.status}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (user) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline">
            Edit
          </Button>
          <Button size="sm" variant="destructive">
            Delete
          </Button>
        </div>
      ),
      essential: true, // Show actions on mobile too
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Users (With Actions)</h2>
      <ResponsiveTable
        data={users}
        columns={columns}
        enableExpand={true}
      />
    </div>
  );
}
