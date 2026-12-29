'use client';
// @example {"title":"Sortable","description":"Add sortable and the table sorts itself. To sort on a server, pass sortBy, sortDirection and onSortChange."}
import { Box } from '@mui/material';
import { Table, type TableColumn } from '@sorbet-ui/react';

type Project = { id: string; name: string; deploys: number; region: string };

const projects: Project[] = [
  { id: 'p1', name: 'Mango', deploys: 42, region: 'Europe' },
  { id: 'p2', name: 'Raspberry', deploys: 7, region: 'Asia Pacific' },
  { id: 'p3', name: 'Mint', deploys: 128, region: 'United States' },
  { id: 'p4', name: 'Lemon', deploys: 19, region: 'Europe' },
];

const columns: TableColumn<Project>[] = [
  { id: 'name', header: 'Project', accessor: 'name' },
  { id: 'deploys', header: 'Deploys', accessor: 'deploys', align: 'right' },
  { id: 'region', header: 'Region', accessor: 'region', sortable: false },
];

export default function Sortable() {
  return (
    <Box sx={{ width: '100%' }}>
      <Table
        aria-label="Projects, sortable"
        data={projects}
        columns={columns}
        getRowId={(row) => row.id}
        sortable
      />
    </Box>
  );
}
