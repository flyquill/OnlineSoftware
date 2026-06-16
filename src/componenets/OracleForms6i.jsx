import React, { useState, useRef } from 'react';
import { OracleTextItem, OracleLabel } from './OracleComponents';

export default function TransactionalFormCanvas() {
  // Global block contextual parameters
  const [blockStatus, setBlockStatus] = useState('QUERY'); // QUERY or INSERT
  
  // Tracks original baseline pulled from backend db table
  const [dbOriginalData, setDbOriginalData] = useState({
    itemId: 'PROD99',
    itemName: 'PREMIUM COFFEE BEANS',
    bonusTag: '', // Starts empty/null to test updateOnlyIfNull property
  });

  // Current active viewport mutations state
  const [formData, setFormData] = useState({ ...dbOriginalData });

  const refs = {
    itemId: useRef(null),
    itemName: useRef(null),
    bonusTag: useRef(null),
  };

  const handleValueChange = (field, newVal) => {
    setFormData(prev => ({ ...prev, [field]: newVal }));
  };

  // Toggle Scenario 1: Simulate Fetch existing Row data from DB Table
  const setQueryModeMock = () => {
    const fetched = { itemId: 'PROD99', itemName: 'PREMIUM COFFEE BEANS', bonusTag: '' };
    setDbOriginalData(fetched);
    setFormData(fetched);
    setBlockStatus('QUERY');
  };

  // Toggle Scenario 2: Simulate Click on green "Insert Block" option
  const setInsertModeMock = () => {
    setDbOriginalData({ itemId: '', itemName: '', bonusTag: '' });
    setFormData({ itemId: '', itemName: '', bonusTag: '' });
    setBlockStatus('INSERT');
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 bg-white shadow-md rounded-lg border border-gray-200 overflow-hidden">
      
      {/* Simulation Controller Header Box */}
      <div className="bg-gray-800 p-4 flex items-center justify-between text-white">
        <div className="text-xs">
          Current Block State Mode: <span className="font-mono bg-blue-600 px-2 py-0.5 rounded ml-1 text-white font-bold">{blockStatus}</span>
        </div>
        <div className="flex space-x-2">
          <button onClick={setQueryModeMock} className="text-xs px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded">
            Simulate Execute Query (F8)
          </button>
          <button onClick={setInsertModeMock} className="text-xs px-3 py-1 bg-emerald-700 hover:bg-emerald-600 rounded">
            Simulate Insert Row (F6)
          </button>
        </div>
      </div>

      {/* Relative Canvas Layer Frame */}
      <div className="bg-gray-50 relative p-4" style={{ width: '100%', height: '200px' }}>
        
        {/* FIELD 1: Primary Unique Key field 
            - Insert Allowed: TRUE (Must fill when adding custom item)
            - Update Allowed: FALSE (Once written into DB, primary key cannot be changed)
        */}
        <OracleLabel text="Item Code (Primary Key)" required={true} top="20px" left="5%" />
        <OracleTextItem
          value={formData.itemId}
          onChange={(val) => handleValueChange('itemId', val)}
          inputRef={refs.itemId}
          top="45px" left="5%" width="25%" height="38px"
          
          dbTable="INVENTORY_MASTER"
          dbColumn="ITEM_ID"
          insertAllowed={true}
          updateAllowed={false}
          
          blockStatus={blockStatus}
          originalValue={dbOriginalData.itemId}
        />

        {/* FIELD 2: Item Name 
            - Insert Allowed: TRUE
            - Update Allowed: TRUE (Can change descriptions freely at any time)
        */}
        <OracleLabel text="Item Nomenclature Name" top="20px" left="35%" />
        <OracleTextItem
          value={formData.itemName}
          onChange={(val) => handleValueChange('itemName', val)}
          inputRef={refs.itemName}
          top="45px" left="35%" width="60%" height="38px"
          
          dbTable="INVENTORY_MASTER"
          dbColumn="ITEM_NAME"
          insertAllowed={true}
          updateAllowed={true}
          
          blockStatus={blockStatus}
          originalValue={dbOriginalData.itemName}
        />

        {/* FIELD 3: Promotional Bonus Tracking Code Tag 
            - Update Allowed: TRUE
            - Update Only If Null: TRUE 
            (If row record loads with empty data, editing is allowed. Once saved, it freezes forever)
        */}
        <OracleLabel text="Bonus Tracking Tag (Update Only if Null)" top="110px" left="5%" />
        <OracleTextItem
          value={formData.bonusTag}
          onChange={(val) => handleValueChange('bonusTag', val)}
          inputRef={refs.bonusTag}
          top="135px" left="5%" width="40%" height="38px"
          formatMask="upper"
          
          dbTable="INVENTORY_MASTER"
          dbColumn="BONUS_TAG_CODE"
          insertAllowed={true}
          updateAllowed={true}
          updateOnlyIfNull={true}
          
          blockStatus={blockStatus}
          originalValue={dbOriginalData.bonusTag}
        />

      </div>
    </div>
  );
}