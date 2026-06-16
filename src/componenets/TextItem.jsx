import React, { useEffect } from 'react';

// --- LABEL COMPONENT ---
export function OracleLabel({ text, top, left, width = 'auto', required = false }) {
  return (
    <label
      style={{ position: 'absolute', top, left, width, zIndex: 10 }}
      className="text-xs sm:text-sm font-semibold text-gray-700 select-none truncate"
    >
      {text} {required && <span className="text-red-500">*</span>}
    </label>
  );
}

// --- MASTER DATA TEXT ITEM ---
export function OracleTextItem({
  value,
  onChange,
  onKeyDown,
  inputRef,
  
  // Layout Positioning
  top = '0%', left = '0%', width = '100%', height = '36px',
  
  // Base Palette Mappings
  dataType = 'Char', maxLength = 30, fixedLength = false,
  initialValue = '', required = false, formatMask = '',
  lowestAllowedValue = null, highestAllowedValue = null,

  // New Transactional Database Mappings
  dbTable = '',          // Reference base table mapping
  dbColumn = '',         // Reference backend database column field name
  insertAllowed = true,  // Can enter values when record state is NEW/INSERT
  updateAllowed = true,  // Can edit values when record state is parsed from QUERY
  updateOnlyIfNull = false, // Updates allowed only if existing database field value was null
  
  // Current Global State context of the entire row block
  blockStatus = 'QUERY', // QUERY or INSERT
  originalValue = null,  // Tracks database-fetched state to evaluate updateOnlyIfNull
}) {

  // Initialize Default Item Values
  useEffect(() => {
    if (initialValue && (value === undefined || value === '')) {
      onChange(initialValue);
    }
  }, []);

  // Compute disabled rule dynamically exactly like Runtime Oracle Forms Engine
  const isItemReadOnly = () => {
    if (blockStatus === 'INSERT' && !insertAllowed) return true;
    
    if (blockStatus === 'QUERY') {
      if (!updateAllowed) return true;
      if (updateOnlyIfNull && originalValue !== null && originalValue !== '') return true;
    }
    
    return false;
  };

  const handleChange = (e) => {
    let val = e.target.value;
    if (maxLength && val.length > maxLength) return;
    if (formatMask === 'upper') val = val.toUpperCase();
    onChange(val);
  };

  const handleBlur = () => {
    let val = value;
    if (fixedLength && val.length > 0 && val.length !== parseInt(maxLength)) {
      alert(`FRM-40202: Field must be exactly ${maxLength} characters long.`);
      if (inputRef?.current) inputRef.current.focus();
      return;
    }
    if (dataType === 'Number' && val !== '') {
      const numVal = parseFloat(val);
      if (lowestAllowedValue !== null && numVal < lowestAllowedValue) {
        alert(`FRM-40207: Must be in range ${lowestAllowedValue} to ${highestAllowedValue || 'above'}.`);
        if (inputRef?.current) inputRef.current.focus();
        return;
      }
      if (highestAllowedValue !== null && numVal > highestAllowedValue) {
        alert(`FRM-40207: Must be in range ${lowestAllowedValue || 'below'} to ${highestAllowedValue}.`);
        if (inputRef?.current) inputRef.current.focus();
        return;
      }
    }
  };

  return (
    <input
      ref={inputRef}
      type={dataType === 'Number' ? 'number' : 'text'}
      value={value ?? ''}
      disabled={isItemReadOnly()}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
      style={{
        position: 'absolute',
        top: top,
        left: left,
        width: width,
        height: height,
        zIndex: 5,
      }}
      data-db-table={dbTable}
      data-db-column={dbColumn}
      className={`px-3 py-1.5 border rounded shadow-sm focus:outline-none transition text-sm box-border 
        ${isItemReadOnly() 
          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed select-none' 
          : 'bg-white text-gray-900 border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'}`}
    />
  );
}