import React from 'react';
import './Tag.css';

const Tag = ({ children, color = 'default' }) => {
  return <span className={`ui-tag ${color}`}>{children}</span>;
};

export default Tag;


