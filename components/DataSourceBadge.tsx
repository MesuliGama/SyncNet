import React from 'react';
import { DataSource } from '../types';

interface DataSourceBadgeProps {
  dataSource: DataSource;
}

const dataSourceStyles: Record<DataSource, string> = {
  [DataSource.CustomerReview]: 'bg-blue-600 text-blue-100',
  [DataSource.SocialMedia]: 'bg-purple-600 text-purple-100',
  [DataSource.Other]: 'bg-gray-500 text-gray-100',
};

const dataSourceLabels: Record<DataSource, string> = {
    [DataSource.CustomerReview]: 'Customer Review',
    [DataSource.SocialMedia]: 'Social Media',
    [DataSource.Other]: 'Other',
}

export const DataSourceBadge: React.FC<DataSourceBadgeProps> = ({ dataSource }) => {
  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${dataSourceStyles[dataSource]}`}>
      {dataSourceLabels[dataSource] || 'Unknown'}
    </span>
  );
};
