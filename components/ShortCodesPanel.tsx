
import React, { useState } from 'react';
import { Search, Plus, Hash, Copy, FileText, User, Mail, Table } from 'lucide-react';
import { ShortCode } from '../types';

interface ShortCodesPanelProps {
  onInsert: (content: string) => void;
  isOpen: boolean;
}

const DEFAULT_SHORT_CODES: ShortCode[] = [
  {
    id: '1',
    name: 'Standard Signature',
    code: '[SIGNATURE]',
    content: '<p><br/>Best regards,<br/><strong>[Your Name]</strong><br/>Senior Consultant</p>',
    category: 'Contact',
    description: 'A professional sign-off with bold name.'
  },
  {
    id: '2',
    name: 'Meeting Minutes Header',
    code: '[MTG_HEADER]',
    content: '<h2>Meeting Minutes</h2><p><strong>Date:</strong> ' + new Date().toLocaleDateString() + '<br/><strong>Attendees:</strong> <br/><strong>Objective:</strong> </p><hr/>',
    category: 'Template',
    description: 'Structure for meeting notes.'
  },
  {
    id: '3',
    name: 'Data Table (3x3)',
    code: '[TABLE_3X3]',
    content: '<table border="1" style="width:100%; border-collapse: collapse;"><tr><td>Item</td><td>Qty</td><td>Price</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></table>',
    category: 'Formatting',
    description: 'A clean 3x3 table structure.'
  },
  {
    id: '4',
    name: 'Company Address',
    code: '[ADDR_HQ]',
    content: '<address>123 Innovation Drive<br/>Suite 500<br/>San Francisco, CA 94105</address>',
    category: 'Contact',
    description: 'Primary headquarters address.'
  }
];

const ShortCodesPanel: React.FC<ShortCodesPanelProps> = ({ onInsert, isOpen }) => {
  const [search, setSearch] = useState('');

  const filteredCodes = DEFAULT_SHORT_CODES.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.code.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <aside className="w-80 bg-white border-l border-slate-200 flex flex-col h-[calc(100vh-108px)] sticky top-[108px] no-print">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
          <Hash size={16} className="text-blue-500" />
          Short Codes & Snippets
        </h2>
        <div className="mt-3 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input
            type="text"
            placeholder="Search codes..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredCodes.map((sc) => (
          <div 
            key={sc.id}
            onClick={() => onInsert(sc.content)}
            className="group p-3 border border-slate-100 rounded-lg hover:border-blue-200 hover:bg-blue-50 transition-all cursor-pointer relative overflow-hidden"
          >
            <div className="flex items-start justify-between mb-1">
              <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                {sc.code}
              </span>
              <span className="text-[10px] text-slate-400 font-medium px-1.5 py-0.5 rounded bg-slate-100">
                {sc.category}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-slate-800">{sc.name}</h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{sc.description}</p>
            
            <div className="absolute right-2 bottom-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Plus size={16} className="text-blue-600" />
            </div>
          </div>
        ))}

        {filteredCodes.length === 0 && (
          <div className="text-center py-10">
            <p className="text-sm text-slate-400">No short codes found.</p>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 text-center">
        <button className="text-xs font-medium text-slate-400 hover:text-blue-600 flex items-center justify-center gap-1 mx-auto transition-colors">
          <Plus size={14} />
          Create New Snippet
        </button>
      </div>
    </aside>
  );
};

export default ShortCodesPanel;
