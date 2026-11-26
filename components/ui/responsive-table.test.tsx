import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResponsiveTable, ColumnDef } from './responsive-table';

// Mock the useMediaQuery hook
vi.mock('@/hooks/use-media-query', () => ({
  useMediaQuery: vi.fn(),
}));

import { useMediaQuery } from '@/hooks/use-media-query';

interface TestData {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

const mockData: TestData[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Inactive' },
];

const columns: ColumnDef<TestData>[] = [
  {
    id: 'name',
    header: 'Name',
    cell: (item) => item.name,
    essential: true,
  },
  {
    id: 'email',
    header: 'Email',
    cell: (item) => item.email,
    essential: true,
  },
  {
    id: 'role',
    header: 'Role',
    cell: (item) => item.role,
    essential: false,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (item) => item.status,
    essential: false,
  },
];

describe('ResponsiveTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Desktop View (>= 768px)', () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(false);
    });

    it('renders as a table on desktop', () => {
      render(<ResponsiveTable data={mockData} columns={columns} />);
      
      // Check for table structure
      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Role')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
    });

    it('displays all columns on desktop', () => {
      render(<ResponsiveTable data={mockData} columns={columns} />);
      
      // All data should be visible
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(screen.getByText('Admin')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('displays empty state when no data', () => {
      render(<ResponsiveTable data={[]} columns={columns} />);
      
      expect(screen.getByText('No data available')).toBeInTheDocument();
    });
  });

  describe('Mobile View (< 768px)', () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(true);
    });

    it('renders as cards on mobile', () => {
      render(<ResponsiveTable data={mockData} columns={columns} />);
      
      // Should not render as table
      expect(screen.queryByRole('table')).not.toBeInTheDocument();
      
      // Should show essential columns (multiple cards, so use getAllByText)
      expect(screen.getAllByText('Name').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Email').length).toBeGreaterThan(0);
    });

    it('shows only essential columns by default on mobile', () => {
      render(<ResponsiveTable data={mockData} columns={columns} />);
      
      // Essential columns should be visible
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      
      // Non-essential columns should be hidden initially
      expect(screen.queryByText('Admin')).not.toBeInTheDocument();
      expect(screen.queryByText('Active')).not.toBeInTheDocument();
    });

    it('expands to show hidden columns when expand button is clicked', () => {
      render(<ResponsiveTable data={mockData} columns={columns} enableExpand={true} />);
      
      // Find and click the first "Show more details" button
      const expandButtons = screen.getAllByText('Show more details');
      fireEvent.click(expandButtons[0]);
      
      // Hidden columns should now be visible
      expect(screen.getByText('Admin')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      
      // Button text should change
      expect(screen.getByText('Show less')).toBeInTheDocument();
    });

    it('uses custom mobile card renderer when provided', () => {
      const customRenderer = (item: TestData) => (
        <div data-testid="custom-card">
          <span>{item.name}</span>
          <span>{item.email}</span>
        </div>
      );
      
      render(
        <ResponsiveTable
          data={mockData}
          columns={columns}
          mobileCardRenderer={customRenderer}
        />
      );
      
      const customCards = screen.getAllByTestId('custom-card');
      expect(customCards).toHaveLength(2);
    });

    it('respects essentialColumns prop', () => {
      render(
        <ResponsiveTable
          data={mockData}
          columns={columns}
          essentialColumns={['name', 'role']}
        />
      );
      
      // Only specified essential columns should be visible
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.queryByText('john@example.com')).not.toBeInTheDocument();
    });

    it('does not show expand button when enableExpand is false', () => {
      render(<ResponsiveTable data={mockData} columns={columns} enableExpand={false} />);
      
      expect(screen.queryByText('Show more details')).not.toBeInTheDocument();
    });
  });

  describe('Touch Target Requirements', () => {
    beforeEach(() => {
      vi.mocked(useMediaQuery).mockReturnValue(true);
    });

    it('ensures expand button meets minimum touch target size (44x44px)', () => {
      render(<ResponsiveTable data={mockData} columns={columns} enableExpand={true} />);
      
      const expandButton = screen.getAllByText('Show more details')[0];
      const buttonElement = expandButton.closest('button');
      
      expect(buttonElement).toHaveClass('h-11'); // 44px height
    });
  });

  describe('Key Extraction', () => {
    it('uses custom keyExtractor when provided', () => {
      const keyExtractor = (item: TestData) => `user-${item.id}`;
      
      const { container } = render(
        <ResponsiveTable
          data={mockData}
          columns={columns}
          keyExtractor={keyExtractor}
        />
      );
      
      // Component should render without errors
      expect(container).toBeInTheDocument();
    });
  });
});
