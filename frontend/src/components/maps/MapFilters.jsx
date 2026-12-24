import React from 'react';
import { FilterDropdown } from '../common/FilterDropdown.jsx';
import { ISSUE_CATEGORIES } from '../../constants/categories.js';
import { PRIORITY_OPTIONS } from '../../constants/priorities.js';

export function MapFilters({ category, priority, onCategoryChange, onPriorityChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <FilterDropdown
        label="Category"
        value={category}
        onChange={onCategoryChange}
        placeholder="All Categories"
        options={ISSUE_CATEGORIES.map((c) => ({ value: c.id, label: c.shortLabel }))}
      />
      <FilterDropdown
        label="Priority"
        value={priority}
        onChange={onPriorityChange}
        placeholder="All Priorities"
        options={PRIORITY_OPTIONS.map((p) => ({ value: p.id, label: p.label }))}
      />
    </div>
  );
}

export default MapFilters;