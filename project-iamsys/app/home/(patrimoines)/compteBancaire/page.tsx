'use client'

import { Plus, Search, X, Pencil, Trash2, BarChart3, ChevronDown, ChevronUp, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";

// Composant ConfirmModal
type ConfirmProps = {
  message: string;
  bankName?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

function ConfirmModal({ message, bankName, onConfirm, onCancel }: ConfirmProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[300]">
      <div className="bg-white rounded-lg p-6 max-w-sm text-center shadow-xl">
        <p className="mb-6 text-gray-800">
          {bankName ? `Êtes-vous sûr de vouloir supprimer le compte ${bankName} ?` : message}
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

// Component to render inline historique with graph and table
type HistoriqueProps = {
  compte: any;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  size: 'normal' | 'large';
  setSize: (size: 'normal' | 'large') => void;
  onClose: () => void;
  themeColor: 'blue' | 'purple';
  onUpdateSolde: (compteId: number, monthKey: string, newValue: number) => void;
};

function InlineHistorique({ compte, selectedYear, setSelectedYear, size, setSize, onClose, themeColor, onUpdateSolde }: HistoriqueProps) {
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [editingJustification, setEditingJustification] = useState<string | null>(null);
  const [justificationValue, setJustificationValue] = useState<string>('');
  const [showGraphModal, setShowGraphModal] = useState(false);

  const handleStartEdit = (monthKey: string, currentValue: number) => {
    setEditingCell(monthKey);
    setEditValue(currentValue.toString());
  };

  const handleStartEditJustification = (monthKey: string, currentJustification: string) => {
    setEditingJustification(monthKey);
    setJustificationValue(currentJustification || '');
  };

  const handleSaveEdit = async (monthKey: string) => {
    const newValue = parseFloat(editValue);
    if (!isNaN(newValue) && newValue >= 0) {
      await onUpdateSolde(compte.id, monthKey, newValue);
    }
    setEditingCell(null);
    setEditValue('');
  };

  const handleSaveJustification = async (monthKey: string) => {
    const justifKey = monthKey.replace('solde', 'justification');
    
    try {
      const updatedCompte = {
        ...compte,
        [justifKey]: justificationValue
      };

      const response = await fetch(`http://localhost:5000/comptesBancaires/${compte.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedCompte),
      });

      if (response.ok) {
        console.log('Justification mise à jour');
        // Recharger - tu peux appeler fetchComptes depuis le parent
        window.location.reload(); // Solution temporaire
      }
    } catch (error) {
      console.error('Error updating justification:', error);
    }
    
    setEditingJustification(null);
    setJustificationValue('');
  };

  const handleCancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  const handleCancelJustification = () => {
    setEditingJustification(null);
    setJustificationValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent, monthKey: string) => {
    if (e.key === 'Enter') {
      handleSaveEdit(monthKey);
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const handleJustificationKeyDown = (e: React.KeyboardEvent, monthKey: string) => {
    if (e.key === 'Enter') {
      handleSaveJustification(monthKey);
    } else if (e.key === 'Escape') {
      handleCancelJustification();
    }
  };

  const monthsData = [
    { mois: 'Jan', key: `soldeJanvier${selectedYear}` },
    { mois: 'Fév', key: `soldeFevrier${selectedYear}` },
    { mois: 'Mar', key: `soldeMars${selectedYear}` },
    { mois: 'Avr', key: `soldeAvril${selectedYear}` },
    { mois: 'Mai', key: `soldeMai${selectedYear}` },
    { mois: 'Juin', key: `soldeJuin${selectedYear}` },
    { mois: 'Juil', key: `soldeJuillet${selectedYear}` },
    { mois: 'Août', key: `soldeAout${selectedYear}` },
    { mois: 'Sep', key: `soldeSeptembre${selectedYear}` },
    { mois: 'Oct', key: `soldeOctobre${selectedYear}` },
    { mois: 'Nov', key: `soldeNovembre${selectedYear}` },
    { mois: 'Déc', key: `soldeDecembre${selectedYear}` }
  ];

  const values = monthsData.map(m => compte[m.key] ? parseFloat(compte[m.key]) : 0);
  const maxValue = Math.max(...values, 1);

  const bgColor = themeColor === 'blue' ? 'bg-blue-50' : 'bg-purple-50';
  const borderColor = themeColor === 'blue' ? 'border-blue-200' : 'border-purple-200';
  const textColor = themeColor === 'blue' ? 'text-blue-800' : 'text-purple-800';
  const barColor = themeColor === 'blue' ? 'bg-blue-500' : 'bg-purple-500';

  return (
    <div className={`${bgColor} border-2 ${borderColor} rounded-lg p-2 ${size === 'large' ? 'col-span-2' : ''}`}>
      {/* Header with controls */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h3 className={`text-xs font-bold ${textColor}`}>
            📊 Historique - {compte.banque}
          </h3>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-1.5 py-0.5 text-[10px] border border-gray-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSize(size === 'normal' ? 'large' : 'normal')}
            className="p-0.5 hover:bg-white rounded transition-colors"
            title={size === 'normal' ? 'Agrandir' : 'Réduire'}
          >
            {size === 'normal' ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
          </button>
          <button
            onClick={onClose}
            className="p-0.5 hover:bg-white rounded transition-colors"
            title="Fermer"
          >
            <ChevronUp size={12} />
          </button>
        </div>
      </div>

      {/* Content: Graph + Table side by side */}
      <div className="grid grid-cols-2 gap-2">
        {/* Graph */}
        <div className="bg-white p-2 rounded border border-gray-200">
          <h4 className="text-[10px] font-semibold text-gray-700 mb-1">Évolution Mensuelle</h4>
          <div className="flex items-end justify-between gap-0.5 h-24">
            {monthsData.map((item, idx) => {
              const value = values[idx];
              const height = maxValue > 0 ? (value / maxValue) * 100 : 0;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className="w-full flex items-end justify-center h-20">
                    <div
                      className={`w-full ${barColor} rounded-t transition-all hover:opacity-80`}
                      style={{ height: `${height}%` }}
                      title={`${item.mois}: ${value.toLocaleString()} DH`}
                    />
                  </div>
                  <span className="text-[8px] text-gray-600">{item.mois}</span>
                </div>
              );
            })}
          </div>

          {/* Graphe de Variation */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex justify-between items-center mb-1">
              <h4 className="text-[10px] font-semibold text-gray-700">Variation Mensuelle</h4>
              <button
                onClick={() => setShowGraphModal(true)}
                className="text-[9px] text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
              >
                <Maximize2 className="w-3 h-3" />
                Agrandir
              </button>
            </div>
            <div 
              className="relative h-28 bg-gray-50 rounded px-2 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => setShowGraphModal(true)}
            >
              {/* Ligne zéro */}
              <div className="absolute left-2 right-2 top-1/2 border-t border-gray-400 border-dashed" style={{ transform: 'translateY(-0.5px)' }}>
                <span className="absolute right-0 -top-2 text-[8px] text-gray-500 bg-gray-50 px-1">0</span>
              </div>
              
              {/* Points et lignes de variation */}
              <svg className="w-full h-full" viewBox="0 0 360 100" preserveAspectRatio="xMidYMid meet">
                {/* Label Janvier (sans point car pas de variation) */}
                <text
                  x="0"
                  y="95"
                  textAnchor="start"
                  fontSize="8"
                  fill="#9ca3af"
                  opacity="0.7"
                >
                  Jan
                </text>
                
                {monthsData.map((item, idx) => {
                  if (idx === 0) return null; // Pas de variation pour le premier mois
                  
                  const currentValue = values[idx];
                  const previousValue = values[idx - 1];
                  const variation = previousValue > 0 ? currentValue - previousValue : 0;
                  
                  // Calculer les variations pour trouver min/max
                  const variations = monthsData.map((m, i) => {
                    if (i === 0) return 0;
                    const curr = values[i];
                    const prev = values[i - 1];
                    return prev > 0 ? curr - prev : 0;
                  });
                  
                  const maxVariation = Math.max(...variations.map(v => Math.abs(v)), 1);
                  
                  // Position X (11 points de Fév à Déc sur 360 pixels)
                  const spacing = 360 / 11;
                  const x = (idx - 1) * spacing;
                  const prevX = idx > 1 ? (idx - 2) * spacing : 0;
                  
                  // Position Y (50 = milieu, inversé pour SVG)
                  const y = 50 - (variation / maxVariation) * 40;
                  const prevVariation = idx > 1 ? (values[idx - 1] - values[idx - 2]) : 0;
                  const prevY = 50 - (prevVariation / maxVariation) * 40;
                  
                  const strokeColor = variation > 0 ? '#10b981' : variation < 0 ? '#ef4444' : '#6b7280';
                  
                  return (
                    <g key={idx}>
                      {/* Ligne */}
                      {idx > 1 && (
                        <line
                          x1={prevX}
                          y1={prevY}
                          x2={x}
                          y2={y}
                          stroke={strokeColor}
                          strokeWidth="2"
                          opacity="0.7"
                        />
                      )}
                      {/* Point */}
                      <circle
                        cx={x}
                        cy={y}
                        r="3"
                        fill={strokeColor}
                        stroke="white"
                        strokeWidth="1.5"
                      >
                        <title>{item.mois}: {variation > 0 ? '+' : ''}{variation.toLocaleString()} DH</title>
                      </circle>
                      
                      {/* Valeur de variation au-dessus du point */}
                      {variation !== 0 && (
                        <text
                          x={x}
                          y={y - 6}
                          textAnchor="middle"
                          fontSize="7"
                          fill={strokeColor}
                          fontWeight="600"
                        >
                          {variation > 0 ? '+' : ''}{(variation / 1000).toFixed(0)}K
                        </text>
                      )}
                      
                      {/* Label du mois */}
                      <text
                        x={x}
                        y="95"
                        textAnchor="middle"
                        fontSize="8"
                        fill="#6b7280"
                      >
                        {item.mois}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="flex justify-between mt-1 text-[8px] text-gray-600">
              <span className="flex items-center gap-0.5">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                Positif
              </span>
              <span className="flex items-center gap-0.5">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                Négatif
              </span>
            </div>
          </div>
        </div>

        {/* Modal Graphe en plein écran */}
        {showGraphModal && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-10 backdrop-blur-sm flex items-center justify-center z-[300] p-4" onClick={() => setShowGraphModal(false)}>
            <div className="bg-white bg-opacity-100 backdrop-blur-md rounded-lg p-6 w-full max-w-5xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">📊 Variation Mensuelle - {compte.banque}</h3>
                <button
                  onClick={() => setShowGraphModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Graphe agrandi */}
              <div className="relative h-96 bg-gradient-to-b from-gray-50 to-white rounded-lg px-6 py-6 border border-gray-200 shadow-sm">
                {/* Ligne zéro */}
                <div className="absolute left-6 right-6 top-1/2 border-t-2 border-gray-400 border-dashed" style={{ transform: 'translateY(-1px)' }}>
                  <span className="absolute right-0 -top-3 text-xs text-gray-600 bg-white px-2 py-0.5 rounded font-semibold">0 DH</span>
                </div>
                
                {/* SVG du graphe */}
                <svg className="w-full h-full" viewBox="0 0 420 130" preserveAspectRatio="xMidYMid meet">
                  {monthsData.map((item, idx) => {
                    // Calculer la variation
                    let variation = 0;
                    if (idx === 0) {
                      // Pour Janvier, variation = Janvier - Décembre année précédente
                      const decKey = `soldeDecembre${selectedYear - 1}`;
                      const decValue = compte[decKey] ? parseFloat(compte[decKey]) : 0;
                      variation = decValue > 0 ? values[0] - decValue : 0;
                    } else {
                      const currentValue = values[idx];
                      const previousValue = values[idx - 1];
                      variation = previousValue > 0 ? currentValue - previousValue : 0;
                    }
                    
                    // Calculer toutes les variations pour trouver min/max
                    const allVariations = monthsData.map((m, i) => {
                      if (i === 0) {
                        const decKey = `soldeDecembre${selectedYear - 1}`;
                        const decValue = compte[decKey] ? parseFloat(compte[decKey]) : 0;
                        return decValue > 0 ? values[0] - decValue : 0;
                      }
                      const curr = values[i];
                      const prev = values[i - 1];
                      return prev > 0 ? curr - prev : 0;
                    });
                    
                    const maxVariation = Math.max(...allVariations.map(v => Math.abs(v)), 1);
                    
                    // Position X (12 mois sur 360 pixels à partir de x=30)
                    const spacing = 360 / 12;
                    const x = 30 + idx * spacing;
                    const prevX = idx > 0 ? 30 + (idx - 1) * spacing : 30;
                    
                    // Position Y
                    const y = 65 - (variation / maxVariation) * 52;
                    const prevVariation = idx > 0 ? allVariations[idx - 1] : 0;
                    const prevY = 65 - (prevVariation / maxVariation) * 52;
                    
                    const strokeColor = variation > 0 ? '#10b981' : variation < 0 ? '#ef4444' : '#6b7280';
                    
                    return (
                      <g key={idx}>
                        {/* Ligne */}
                        {idx > 0 && (
                          <line
                            x1={prevX}
                            y1={prevY}
                            x2={x}
                            y2={y}
                            stroke={strokeColor}
                            strokeWidth="3"
                            opacity="0.8"
                          />
                        )}
                        {/* Point */}
                        <circle
                          cx={x}
                          cy={y}
                          r="6"
                          fill={strokeColor}
                          stroke="none"
                          strokeWidth="0"
                          className="hover:r-8 transition-all"
                        >
                          <title>{item.mois}: {variation > 0 ? '+' : ''}{variation.toLocaleString()} DH</title>
                        </circle>
                        
                        {/* Valeur sans fond */}
                        {variation !== 0 && (
                          <text
                            x={x}
                            y={y - 11}
                            textAnchor="middle"
                            fontSize="11"
                            fill={strokeColor}
                            fontWeight="700"
                          >
                            {variation > 0 ? '+' : ''}{(variation / 1000).toFixed(0)}K
                          </text>
                        )}
                        
                        {/* Label du mois */}
                        <text
                          x={x}
                          y="125"
                          textAnchor="middle"
                          fontSize="11"
                          fill="#374151"
                          fontWeight="600"
                        >
                          {item.mois}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              
              {/* Légende */}
              <div className="flex justify-center gap-6 mt-4 text-sm">
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="text-gray-700">Variation Positive</span>
                </span>
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <span className="text-gray-700">Variation Négative</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white p-2 rounded border border-gray-200 overflow-auto" style={{ maxHeight: size === 'large' ? '250px' : '150px' }}>
          <h4 className="text-[10px] font-semibold text-gray-700 mb-1">Détails Mensuels</h4>
          <table className="w-full text-[10px]">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-1 py-0.5 text-left font-semibold text-gray-700">Mois</th>
                <th className="px-1 py-0.5 text-right font-semibold text-gray-700">Solde</th>
                <th className="px-1 py-0.5 text-center font-semibold text-gray-700">Différence</th>
                <th className="px-1 py-0.5 text-left font-semibold text-gray-700">Justification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {monthsData.map((item, idx) => {
                const currentValue = values[idx];
                
                // Pour janvier de n'importe quelle année, comparer avec décembre de l'année précédente
                let previousValue = 0;
                if (idx > 0) {
                  // Mois normal: comparer avec le mois précédent de la même année
                  previousValue = values[idx - 1];
                } else if (idx === 0 && selectedYear > 2024) {
                  // Janvier: prendre décembre de l'année précédente (dynamique)
                  const previousYear = selectedYear - 1;
                  const decKey = `soldeDecembre${previousYear}`;
                  previousValue = compte[decKey] ? parseFloat(compte[decKey]) : 0;
                }
                
                const difference = previousValue > 0 ? currentValue - previousValue : 0;
                const diffPercent = previousValue > 0 ? ((difference / previousValue) * 100).toFixed(1) : 0;
                const diffColor = difference > 0 ? 'text-green-600' : difference < 0 ? 'text-red-600' : 'text-gray-500';
                
                // Récupérer la justification depuis la base de données
                const justifKey = item.key.replace('solde', 'justification');
                const justification = compte[justifKey] || '';
                const shouldShowDiff = (idx > 0) || (idx === 0 && selectedYear > 2024 && previousValue > 0);
                
                return (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-1 py-0.5 text-gray-900">{item.mois}</td>
                    <td className="px-1 py-0.5 text-right font-semibold text-blue-600">
                      {editingCell === item.key ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, item.key)}
                            onBlur={() => handleSaveEdit(item.key)}
                            autoFocus
                            className="w-20 px-1 py-0.5 text-[10px] border border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      ) : (
                        <span
                          onClick={() => handleStartEdit(item.key, currentValue)}
                          className="cursor-pointer hover:bg-blue-50 px-1 rounded transition-colors"
                          title="Cliquer pour modifier"
                        >
                          {currentValue > 0 ? currentValue.toLocaleString() : '-'}
                        </span>
                      )}
                    </td>
                    <td className={`px-1 py-0.5 text-center font-bold ${diffColor}`}>
                      {shouldShowDiff && difference !== 0 ? (
                        <span title={`${difference > 0 ? '+' : ''}${difference.toLocaleString()} DH (${diffPercent}%)`}>
                          {difference > 0 ? '+' : ''}{difference.toLocaleString()}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-1 py-0.5 text-gray-600 text-[9px] italic">
                      {editingJustification === item.key ? (
                        <input
                          type="text"
                          value={justificationValue}
                          onChange={(e) => setJustificationValue(e.target.value)}
                          onKeyDown={(e) => handleJustificationKeyDown(e, item.key)}
                          onBlur={() => handleSaveJustification(item.key)}
                          autoFocus
                          className="w-full px-1 py-0.5 text-[9px] border border-blue-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Ajouter justification..."
                        />
                      ) : (
                        <span
                          onClick={() => handleStartEditJustification(item.key, justification)}
                          className="cursor-pointer hover:bg-blue-50 px-1 rounded transition-colors block"
                          title="Cliquer pour modifier la justification"
                        >
                          {justification || '-'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Composant État d'Avancement
type EtatAvancementProps = {
  comptes: any[];
  selectedYear: number;
  setSelectedYear: (year: number) => void;
};

function EtatAvancement({ comptes, selectedYear, setSelectedYear }: EtatAvancementProps) {
  const monthsData = [
    { mois: 'Janvier', key: `Janvier${selectedYear}` },
    { mois: 'Février', key: `Fevrier${selectedYear}` },
    { mois: 'Mars', key: `Mars${selectedYear}` },
    { mois: 'Avril', key: `Avril${selectedYear}` },
    { mois: 'Mai', key: `Mai${selectedYear}` },
    { mois: 'Juin', key: `Juin${selectedYear}` },
    { mois: 'Juillet', key: `Juillet${selectedYear}` },
    { mois: 'Août', key: `Aout${selectedYear}` },
    { mois: 'Septembre', key: `Septembre${selectedYear}` },
    { mois: 'Octobre', key: `Octobre${selectedYear}` },
    { mois: 'Novembre', key: `Novembre${selectedYear}` },
    { mois: 'Décembre', key: `Decembre${selectedYear}` }
  ];

  const comptePersonnel = comptes.find(c => c.typeCompte === "Courant" || c.typeCompte === "Personnelle");
  const comptesProfessionnels = comptes.filter(c => c.typeCompte === "Professionnel");

  // Données mensuelles avec détails
  const rapportMensuel = monthsData.map((month, idx) => {
    const soldePersonnel = comptePersonnel ? (comptePersonnel[`solde${month.key}`] || 0) : 0;
    const justifPersonnel = comptePersonnel ? (comptePersonnel[`justification${month.key}`] || '') : '';
    
    const detailsProfessionnels = comptesProfessionnels.map(compte => ({
      banque: compte.banque,
      solde: compte[`solde${month.key}`] || 0,
      justification: compte[`justification${month.key}`] || ''
    }));
    
    const totalProfessionnel = detailsProfessionnels.reduce((sum, d) => sum + d.solde, 0);
    const total = soldePersonnel + totalProfessionnel;
    
    // Calculer variation
    const previousMonth = idx > 0 ? monthsData[idx - 1] : null;
    const previousPersonnel = previousMonth && comptePersonnel ? (comptePersonnel[`solde${previousMonth.key}`] || 0) : 0;
    const previousProf = previousMonth ? comptesProfessionnels.reduce((sum, compte) => sum + (compte[`solde${previousMonth.key}`] || 0), 0) : 0;
    const previousTotal = previousPersonnel + previousProf;
    const variation = previousTotal > 0 ? total - previousTotal : 0;
    
    return {
      mois: month.mois,
      soldePersonnel,
      justifPersonnel,
      totalProfessionnel,
      detailsProfessionnels,
      total,
      variation
    };
  });

  const maxValue = Math.max(...rapportMensuel.map(d => d.total), 1);

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-purple-900">📈 Suivi & Évolution {selectedYear}</h2>
          <p className="text-xs text-gray-600">Rapport mensuel des opérations</p>
        </div>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          className="px-3 py-1.5 text-sm border border-purple-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value={2024}>2024</option>
          <option value={2025}>2025</option>
        </select>
      </div>

      {/* Rapport mensuel détaillé */}
      <div className="bg-white p-4 rounded-lg border border-purple-200 shadow">
        <h3 className="text-sm font-bold text-purple-800 mb-3">📋 Rapport Mensuel</h3>
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {rapportMensuel.map((item, idx) => (
            <div key={idx} className="border border-purple-100 rounded-lg p-3 hover:border-purple-300 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-purple-900">{item.mois} {selectedYear}</h4>
                <div className="flex items-center gap-3">
                  {idx > 0 && item.variation !== 0 && (
                    <span className={`text-xs font-semibold ${item.variation > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.variation > 0 ? '+' : ''}{item.variation.toLocaleString()} DH
                    </span>
                  )}
                  <span className="text-sm font-bold text-purple-700">{item.total.toLocaleString()} DH</span>
                </div>
              </div>
              
              {/* Compte Personnel */}
              <div className="bg-green-50 p-2 rounded-lg mb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-green-800">💰 Personnel</span>
                  <span className="text-xs font-bold text-green-700">{item.soldePersonnel.toLocaleString()} DH</span>
                </div>
                {item.justifPersonnel && (
                  <div className="mt-1.5 text-xs text-green-700 bg-white p-1.5 rounded">
                    {item.justifPersonnel}
                  </div>
                )}
              </div>

              {/* Comptes Professionnels */}
              {item.detailsProfessionnels.map((detail, detailIdx) => (
                <div key={detailIdx} className="bg-blue-50 p-2 rounded-lg mb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-blue-800">🏢 {detail.banque}</span>
                    <span className="text-xs font-bold text-blue-700">{detail.solde.toLocaleString()} DH</span>
                  </div>
                  {detail.justification && (
                    <div className="mt-1.5 text-xs text-blue-700 bg-white p-1.5 rounded">
                      {detail.justification}
                    </div>
                  )}
                </div>
              ))}

              {/* Résumé du mois */}
              <div className="mt-2 pt-2 border-t border-purple-200">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Total Pro:</span>
                  <span className="font-semibold text-blue-700">{item.totalProfessionnel.toLocaleString()} DH</span>
                </div>
                <div className="flex items-center justify-between text-xs mt-0.5">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-bold text-purple-700">{item.total.toLocaleString()} DH</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TableauCompteBancaire() {
    const [comptes, setComptes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterBanque, setFilterBanque] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [expandedHistoriqueId, setExpandedHistoriqueId] = useState<number | null>(null);
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
    const [historiqueSize, setHistoriqueSize] = useState<'normal' | 'large'>('normal');
    const [showEtatAvancement, setShowEtatAvancement] = useState(false);
    const [formData, setFormData] = useState({
        banque: "",
        typeCompte: "Personnelle",
        solde: "",
        dateSolde: "",
        autoUpdateSolde: true // Flag pour activer/désactiver la mise à jour auto
    });

    useEffect(() => {
        fetchComptes();
    }, []);

    // Fonction pour obtenir le solde du mois actuel
    const getCurrentMonthSolde = (compte: any): number => {
        const now = new Date();
        const currentMonth = now.toLocaleString('fr-FR', { month: 'long' });
        const currentYear = now.getFullYear();
        
        // Mapping des mois français vers les clés du solde
        const monthMap: { [key: string]: string } = {
            'janvier': 'Janvier',
            'février': 'Fevrier',
            'mars': 'Mars',
            'avril': 'Avril',
            'mai': 'Mai',
            'juin': 'Juin',
            'juillet': 'Juillet',
            'août': 'Aout',
            'septembre': 'Septembre',
            'octobre': 'Octobre',
            'novembre': 'Novembre',
            'décembre': 'Decembre'
        };

        const monthKey = monthMap[currentMonth.toLowerCase()];
        const soldeKey = `solde${monthKey}${currentYear}`;
        
        return compte[soldeKey] ? parseFloat(compte[soldeKey]) : compte.solde || 0;
    };

    const fetchComptes = async () => {
        try {
            // Utiliser db.json temporairement
            const response = await fetch('http://localhost:5000/comptesBancaires');
            const data = await response.json();
            console.log('Data received:', data);
            
            // Mettre à jour automatiquement le solde actuel avec le solde du mois en cours
            const updatedData = data.map((compte: any) => ({
                ...compte,
                solde: getCurrentMonthSolde(compte)
            }));
            
            setComptes(updatedData);
        } catch (error) {
            console.error('Error fetching comptes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSolde = async (compteId: number, monthKey: string, newValue: number) => {
        try {
            const compte = comptes.find(c => c.id === compteId);
            if (!compte) return;

            const updatedCompte = {
                ...compte,
                [monthKey]: newValue
            };

            const response = await fetch(`http://localhost:5000/comptesBancaires/${compteId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedCompte),
            });

            if (response.ok) {
                console.log('Solde mensuel mis à jour avec succès');
                await fetchComptes(); // Recharger les données
            } else {
                console.error('Erreur lors de la mise à jour du solde');
            }
        } catch (error) {
            console.error('Error updating solde:', error);
        }
    };

    const filteredComptes = comptes.filter(compte => 
        filterBanque === "" || compte.banque?.toLowerCase().includes(filterBanque.toLowerCase())
    );

    // Séparer les comptes personnels et professionnels
    const comptesPersonnels = filteredComptes.filter(compte => 
        compte.typeCompte === "Courant" || compte.typeCompte === "Épargne" || compte.typeCompte === "Dépôt à terme"
    );
    
    const comptesProfessionnels = filteredComptes.filter(compte => 
        compte.typeCompte === "Professionnel"
    );

    const totalSoldePersonnel = comptesPersonnels.reduce((sum, compte) => sum + (compte.solde || 0), 0);
    const totalSoldeProfessionnel = comptesProfessionnels.reduce((sum, compte) => sum + (compte.solde || 0), 0);

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = async () => {
        if (deleteId !== null) {
            try {
                const response = await fetch(`http://localhost:5000/comptesBancaires/${deleteId}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    setComptes(comptes.filter(c => c.id !== deleteId));
                    console.log('Compte supprimé avec succès');
                } else {
                    console.error('Erreur lors de la suppression');
                }
            } catch (error) {
                console.error('Error deleting compte:', error);
            } finally {
                setShowConfirm(false);
                setDeleteId(null);
            }
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleShowHistorique = (compteId: number) => {
        if (expandedHistoriqueId === compteId) {
            setExpandedHistoriqueId(null);
        } else {
            setExpandedHistoriqueId(compteId);
            setSelectedYear(new Date().getFullYear());
            setHistoriqueSize('normal');
        }
    };

    const handleEdit = (compte: any) => {
        setFormData({
            banque: compte.banque || "",
            typeCompte: compte.typeCompte || "Courant",
            solde: compte.solde?.toString() || "",
            dateSolde: compte.dateSolde || "",
            autoUpdateSolde: true
        });
        setEditingId(compte.id);
        setShowForm(true);
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const now = new Date();
        const currentDate = now.toISOString().split('T')[0];
        
        const payload = {
            banque: formData.banque,
            typeCompte: formData.typeCompte,
            solde: parseFloat(formData.solde) || 0,
            dateSolde: formData.dateSolde || currentDate,
            devise: "MAD"
        };
        
        try {
            if (editingId !== null) {
                // Modifier un compte existant
                const response = await fetch(`http://localhost:5000/comptesBancaires/${editingId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                });
                
                if (response.ok) {
                    console.log('Compte modifié avec succès');
                    await fetchComptes(); // Recharger les données
                    setEditingId(null);
                } else {
                    console.error('Erreur lors de la modification');
                }
            } else {
                // Ajouter un nouveau compte
                const response = await fetch('http://localhost:5000/comptesBancaires', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                });
                
                if (response.ok) {
                    console.log('Compte ajouté avec succès');
                    await fetchComptes(); // Recharger les données
                } else {
                    console.error('Erreur lors de l\'ajout');
                }
            }

            setShowForm(false);
            setFormData({
                banque: "",
                typeCompte: "Personnelle",
                solde: "",
                dateSolde: "",
                autoUpdateSolde: true
            });
        } catch (error) {
            console.error('Error submitting compte:', error);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Comptes Bancaires</h1>
                <p className="text-gray-500">Chargement...</p>
            </div>
        );
    }

    if (comptes.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Comptes Bancaires</h1>
                <p className="text-gray-500">Aucun compte trouvé.</p>
            </div>
        );
    }

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer ce compte bancaire ?"
                    bankName={deleteId !== null ? comptes.find(c => c.id === deleteId)?.banque : ''}
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">Comptes Bancaires</h1>
                <div className="flex gap-2">
                    <button 
                        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-colors ${
                            showEtatAvancement 
                            ? 'bg-purple-700 text-white' 
                            : 'bg-purple-600 text-white hover:bg-purple-700'
                        }`}
                        onClick={() => setShowEtatAvancement(!showEtatAvancement)}
                    >
                        <BarChart3 size={16} />
                        <span>{showEtatAvancement ? 'Masquer' : 'Suivi'}</span>
                    </button>
                    <button 
                        className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        onClick={() => {
                            setEditingId(null);
                            setFormData({
                            banque: "",
                            typeCompte: "Personnelle",
                            solde: "",
                            dateSolde: "",
                            autoUpdateSolde: true
                        });
                        setShowForm(true);
                    }}
                >
                    <Plus size={16} />
                    <span>Ajouter</span>
                </button>
                </div>
            </div>

            {/* Graphique de Répartition du Patrimoine */}
            <div className="mb-4 bg-white rounded-lg shadow p-3 border border-indigo-200 max-w-xl">
                <h3 className="text-xs font-bold text-gray-800 mb-2 flex items-center gap-1.5">
                    <span>📊</span> Répartition du Patrimoine
                </h3>
                <div className="flex items-center gap-3">
                    {/* Barre de progression visuelle */}
                    <div className="flex-1 h-8 bg-gray-200 rounded-full overflow-hidden flex">
                        <div 
                            className="bg-gradient-to-r from-green-500 to-green-400 flex items-center justify-center text-white text-[10px] font-bold"
                            style={{ width: `${(totalSoldePersonnel / (totalSoldePersonnel + totalSoldeProfessionnel)) * 100}%` }}
                        >
                            {((totalSoldePersonnel / (totalSoldePersonnel + totalSoldeProfessionnel)) * 100).toFixed(1)}%
                        </div>
                        <div 
                            className="bg-gradient-to-r from-blue-500 to-blue-400 flex items-center justify-center text-white text-[10px] font-bold"
                            style={{ width: `${(totalSoldeProfessionnel / (totalSoldePersonnel + totalSoldeProfessionnel)) * 100}%` }}
                        >
                            {((totalSoldeProfessionnel / (totalSoldePersonnel + totalSoldeProfessionnel)) * 100).toFixed(1)}%
                        </div>
                    </div>
                </div>
                
                {/* Légende */}
                <div className="flex justify-center gap-4 mt-2 text-[10px]">
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-gradient-to-r from-green-500 to-green-400 rounded"></div>
                        <span>Personnel ({totalSoldePersonnel.toLocaleString()} DH)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-400 rounded"></div>
                        <span>Pro ({totalSoldeProfessionnel.toLocaleString()} DH)</span>
                    </div>
                </div>
            </div>

            {/* Formulaire d'ajout */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[200] p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-4 py-3 flex justify-between items-center z-10">
                            <h2 className="text-lg font-bold">{editingId ? 'Modifier le Compte' : 'Ajouter un Compte'}</h2>
                            <button onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                            }} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Banque *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.banque}
                                        onChange={(e) => setFormData({...formData, banque: e.target.value})}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="BMCE Bank, Attijariwafa..."
                                    />
                                </div>
                                
                                {!editingId && (
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Type de Compte *</label>
                                        <select
                                            required
                                            value={formData.typeCompte}
                                            onChange={(e) => setFormData({...formData, typeCompte: e.target.value})}
                                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="Personnelle">Personnelle</option>
                                            <option value="Professionnel">Professionnel</option>
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Solde (MAD) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.solde}
                                        onChange={(e) => setFormData({...formData, solde: e.target.value})}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="108000"
                                    />
                                    <p className="text-[10px] text-gray-500 mt-0.5">💡 Synchronisé avec le mois actuel</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Date du Solde</label>
                                    <input
                                        type="date"
                                        value={formData.dateSolde}
                                        onChange={(e) => setFormData({...formData, dateSolde: e.target.value})}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    Enregistrer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="mb-4 flex items-center gap-2 max-w-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Rechercher par banque..."
                        value={filterBanque}
                        onChange={(e) => setFilterBanque(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Sections Comptes Personnels et Professionnels - Côte à Côte */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Section Comptes Personnels */}
                <div className="mb-4 bg-white rounded-lg shadow-lg p-4 border-2 border-gray-300">
                    <h2 className="text-sm font-bold mb-2 text-gray-800 flex items-center gap-2">
                        <span className="text-blue-600">💼</span> Comptes Personnels
                    </h2>
                    
                    {/* Card résumé Personnel */}
                    <div className="bg-blue-50 rounded-lg shadow-md p-1.5 mb-2 border border-blue-100 max-w-xs">
                        <div className="flex items-center justify-between mb-0.5">
                            <div className="text-blue-600 text-sm">💼</div>
                            <div className="text-[9px] text-gray-500">{comptesPersonnels.length} Comptes</div>
                        </div>
                        <h2 className="text-[10px] font-semibold text-gray-700 mb-0.5">Comptes Personnels</h2>
                        <p className="text-sm font-bold text-blue-600">{totalSoldePersonnel.toLocaleString()} DH</p>
                    </div>

                    {comptesPersonnels.length === 0 ? (
                        <p className="text-gray-500 text-center py-6 bg-gray-50 rounded-lg text-sm">Aucun compte personnel</p>
                    ) : (
                        <>
                        <div className="overflow-x-auto">
                        <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm text-xs">
                            <thead className="bg-blue-50">
                                <tr>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Banque
                                    </th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Solde
                                    </th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Date
                                    </th>
                                    <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {comptesPersonnels.map((compte: any, index: number) => (
                                    <tr key={compte.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                                            {compte.banque || 'N/A'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs font-bold text-green-600">
                                            {compte.solde ? compte.solde.toLocaleString() : '0'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-700">
                                            {compte.dateSolde || 'N/A'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs text-center">
                                            <div className="flex justify-center gap-2">
                                                <span 
                                                    onClick={() => handleShowHistorique(compte.id)}
                                                    className="text-blue-600 hover:text-blue-700 cursor-pointer transition-colors"
                                                    title="Voir Historique"
                                                >
                                                    {expandedHistoriqueId === compte.id ? <ChevronUp size={14} /> : <BarChart3 size={14} />}
                                                </span>
                                                <span 
                                                    onClick={() => handleEdit(compte)}
                                                    className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Pencil size={14} />
                                                </span>
                                                <span 
                                                    onClick={() => handleDelete(compte.id)}
                                                    className="text-red-600 hover:text-red-700 cursor-pointer transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 size={14} />
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Inline Historique Panel */}
                    {comptesPersonnels.map((compte: any) => 
                        expandedHistoriqueId === compte.id && (
                            <div key={`hist-${compte.id}`} className="mt-2">
                                <InlineHistorique
                                    compte={compte}
                                    selectedYear={selectedYear}
                                    setSelectedYear={setSelectedYear}
                                    size={historiqueSize}
                                    setSize={setHistoriqueSize}
                                    onClose={() => setExpandedHistoriqueId(null)}
                                    themeColor="blue"
                                    onUpdateSolde={handleUpdateSolde}
                                />
                            </div>
                        )
                    )}
                    </>
                    )}
                </div>

                {/* Section Comptes Professionnels */}
                <div className="mb-4 bg-white rounded-lg shadow-lg p-4 border-2 border-gray-300">
                    <h2 className="text-sm font-bold mb-2 text-gray-800 flex items-center gap-2">
                        <span className="text-purple-600">🏢</span> Comptes Professionnels
                    </h2>
                    
                    {/* Card résumé Professionnel */}
                    <div className="bg-purple-50 rounded-lg shadow-md p-1.5 mb-2 border border-purple-100 max-w-xs">
                        <div className="flex items-center justify-between mb-0.5">
                            <div className="text-purple-600 text-sm">🏢</div>
                            <div className="text-[9px] text-gray-500">{comptesProfessionnels.length} Comptes</div>
                        </div>
                        <h2 className="text-[10px] font-semibold text-gray-700 mb-0.5">Comptes Professionnels</h2>
                        <p className="text-sm font-bold text-purple-600">{totalSoldeProfessionnel.toLocaleString()} DH</p>
                    </div>

                {comptesProfessionnels.length === 0 ? (
                    <p className="text-gray-500 text-center py-6 bg-gray-50 rounded-lg text-sm">Aucun compte professionnel</p>
                ) : (
                    <>
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm text-xs">
                            <thead className="bg-purple-50">
                                <tr>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Banque
                                    </th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Solde
                                    </th>
                                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Date
                                    </th>
                                    <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {comptesProfessionnels.map((compte: any, index: number) => (
                                    <tr key={compte.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                                            {compte.banque || 'N/A'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs font-bold text-green-600">
                                            {compte.solde ? compte.solde.toLocaleString() : '0'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-700">
                                            {compte.dateSolde || 'N/A'}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-xs text-center">
                                            <div className="flex justify-center gap-2">
                                                <span 
                                                    onClick={() => handleShowHistorique(compte.id)}
                                                    className="text-blue-600 hover:text-blue-700 cursor-pointer transition-colors"
                                                    title="Voir Historique"
                                                >
                                                    {expandedHistoriqueId === compte.id ? <ChevronUp size={14} /> : <BarChart3 size={14} />}
                                                </span>
                                                <span 
                                                    onClick={() => handleEdit(compte)}
                                                    className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                                    title="Modifier"
                                                >
                                                    <Pencil size={14} />
                                                </span>
                                                <span 
                                                    onClick={() => handleDelete(compte.id)}
                                                    className="text-red-600 hover:text-red-700 cursor-pointer transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 size={14} />
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Inline Historique Panel */}
                    {comptesProfessionnels.map((compte: any) => 
                        expandedHistoriqueId === compte.id && (
                            <div key={`hist-${compte.id}`} className="mt-2">
                                <InlineHistorique
                                    compte={compte}
                                    selectedYear={selectedYear}
                                    setSelectedYear={setSelectedYear}
                                    size={historiqueSize}
                                    setSize={setHistoriqueSize}
                                    onClose={() => setExpandedHistoriqueId(null)}
                                    themeColor="purple"
                                    onUpdateSolde={handleUpdateSolde}
                                />
                            </div>
                        )
                    )}
                    </>
                    )}
                </div>
            </div>

            {/* Courbe Globale de Variation - Full Width */}
            <div className="mt-6 bg-white rounded-lg shadow-lg p-4 border-2 border-indigo-200">
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <h2 className="text-base font-bold text-indigo-900 flex items-center gap-2">
                            <span>📈</span> Courbe Globale de Variation
                        </h2>
                        <p className="text-[10px] text-gray-600 mt-0.5">Évolution mensuelle de tous les comptes</p>
                    </div>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="px-2.5 py-1.5 text-xs border border-indigo-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value={2024}>2024</option>
                        <option value={2025}>2025</option>
                    </select>
                </div>

                <div className="relative h-48 bg-gradient-to-b from-indigo-50 to-white rounded-lg p-4 border border-indigo-100">
                    {/* Ligne zéro */}
                    <div className="absolute left-4 right-4 top-1/2 border-t-2 border-indigo-400 border-dashed" style={{ transform: 'translateY(-1px)' }}>
                        <span className="absolute right-0 -top-3 text-[10px] text-indigo-700 bg-white px-2 py-0.5 rounded-full font-semibold shadow-sm">
                            0 DH
                        </span>
                    </div>
                    
                    {/* SVG pour le graphe */}
                    <svg className="w-full h-full" viewBox="0 0 1200 160" preserveAspectRatio="xMidYMid meet">
                        <defs>
                            <linearGradient id="greenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#10b981" stopOpacity="0.8"/>
                                <stop offset="100%" stopColor="#10b981" stopOpacity="0.4"/>
                            </linearGradient>
                            <linearGradient id="redGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8"/>
                                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.4"/>
                            </linearGradient>
                        </defs>
                        
                        <g transform="translate(50, 0)">
                            {(() => {
                                const monthsData = [
                                    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
                                ];
                                
                                // Calculer variations globales
                                const variations = monthsData.map((mois, idx) => {
                                    if (idx === 0) return { mois, variation: 0 };
                                    
                                    const monthKey = `${mois}${selectedYear}`;
                                    const prevMonthKey = `${monthsData[idx - 1]}${selectedYear}`;
                                    
                                    let totalCurrent = 0;
                                    let totalPrev = 0;
                                    
                                    comptes.forEach(compte => {
                                        totalCurrent += compte[`solde${monthKey}`] || 0;
                                        totalPrev += compte[`solde${prevMonthKey}`] || 0;
                                    });
                                    
                                    const variation = totalPrev > 0 ? totalCurrent - totalPrev : 0;
                                    return { mois, variation };
                                });
                                
                                const maxVariation = Math.max(...variations.map(v => Math.abs(v.variation)), 1);
                                const spacing = 1100 / 11;
                                
                                return variations.map((item, idx) => {
                                    const x = idx * spacing;
                                    const prevX = (idx - 1) * spacing;
                                    const y = 80 - (item.variation / maxVariation) * 65;
                                    const prevY = idx > 0 ? 80 - (variations[idx - 1].variation / maxVariation) * 65 : 80;
                                    
                                    const strokeColor = item.variation > 0 ? '#10b981' : item.variation < 0 ? '#ef4444' : '#6366f1';
                                    const fillColor = item.variation > 0 ? 'url(#greenGradient)' : 'url(#redGradient)';
                                    
                                    return (
                                        <g key={idx}>
                                            {/* Ligne de connexion */}
                                            {idx > 0 && (
                                                <line
                                                    x1={prevX}
                                                    y1={prevY}
                                                    x2={x}
                                                    y2={y}
                                                    stroke={strokeColor}
                                                    strokeWidth="3"
                                                    opacity="0.8"
                                                />
                                            )}
                                            
                                            {/* Point */}
                                            {idx > 0 && (
                                                <>
                                                    <circle
                                                        cx={x}
                                                        cy={y}
                                                        r="4"
                                                        fill={strokeColor}
                                                        stroke="white"
                                                        strokeWidth="2"
                                                        className="hover:r-6 transition-all cursor-pointer"
                                                    >
                                                        <title>{item.mois}: {item.variation > 0 ? '+' : ''}{item.variation.toLocaleString()} DH</title>
                                                    </circle>
                                                    
                                                    {/* Valeur avec fond */}
                                                    {item.variation !== 0 && (
                                                        <g>
                                                            <rect
                                                                x={x - 18}
                                                                y={y - 18}
                                                                width="36"
                                                                height="12"
                                                                fill="white"
                                                                opacity="0.95"
                                                                rx="3"
                                                                stroke={strokeColor}
                                                                strokeWidth="1"
                                                            />
                                                            <text
                                                                x={x}
                                                                y={y - 9}
                                                                textAnchor="middle"
                                                                fontSize="8.5"
                                                                fill={strokeColor}
                                                                fontWeight="700"
                                                            >
                                                                {item.variation > 0 ? '+' : ''}{(item.variation / 1000).toFixed(0)}K
                                                            </text>
                                                        </g>
                                                    )}
                                                </>
                                            )}
                                            
                                            {/* Label du mois */}
                                            <text
                                                x={x}
                                                y="150"
                                                textAnchor="middle"
                                                fontSize="9"
                                                fill={idx === 0 ? '#a5b4fc' : '#4b5563'}
                                                fontWeight={idx === 0 ? '500' : '600'}
                                                opacity={idx === 0 ? '0.7' : '1'}
                                            >
                                                {item.mois.substring(0, 3)}
                                            </text>
                                        </g>
                                    );
                                });
                            })()}
                        </g>
                    </svg>
                </div>
                
                <div className="flex justify-center gap-6 mt-3 text-xs">
                    <span className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                        <span className="font-medium text-gray-700">Augmentation</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
                        <span className="font-medium text-gray-700">Diminution</span>
                    </span>
                </div>
            </div>

            {/* État d'Avancement */}
            {showEtatAvancement && (
                <div className="mt-6">
                    <EtatAvancement comptes={comptes} selectedYear={selectedYear} setSelectedYear={setSelectedYear} />
                </div>
            )}
        </div>
    );
}