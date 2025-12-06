'use client'

import { Plus, Search, X, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

// Composant ConfirmModal
type ConfirmProps = {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

function ConfirmModal({ message, onConfirm, onCancel }: ConfirmProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[300]">
      <div className="bg-white rounded-lg p-6 max-w-sm text-center shadow-xl">
        <p className="mb-6 text-gray-800">{message}</p>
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

export default function TableauCredit() {
    const [credits, setCredits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterOrganisme, setFilterOrganisme] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        organismePreteur: "",
        typeCredit: "Consommation",
        plafondCredit: "",
        montantUtilise: "",
        dateOuverture: "",
        montantMinimumARembourser: "",
        statutCredit: "Actif",
        garantiesFournies: ""
    });

    useEffect(() => {
        const fetchCredits = async () => {
            try {
                const response = await fetch('http://localhost:5000/credits');
                const data = await response.json();
                console.log('Data received:', data);
                setCredits(data);
            } catch (error) {
                console.error('Error fetching credits:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCredits();
    }, []);

    const filteredCredits = credits.filter(credit => 
        filterOrganisme === "" || credit.organismePreteur?.toLowerCase().includes(filterOrganisme.toLowerCase())
    );

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        if (deleteId !== null) {
            setCredits(credits.filter(c => c.id !== deleteId));
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleEdit = (credit: any) => {
        setFormData({
            organismePreteur: credit.organismePreteur || "",
            typeCredit: credit.typeCredit || "Consommation",
            plafondCredit: credit.plafondCredit?.toString() || "",
            montantUtilise: credit.montantUtilise?.toString() || "",
            dateOuverture: credit.dateOuverture || "",
            montantMinimumARembourser: credit.montantMinimumARembourser?.toString() || "",
            statutCredit: credit.statutCredit || "Actif",
            garantiesFournies: credit.garantiesFournies || ""
        });
        setEditingId(credit.id);
        setShowForm(true);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId !== null) {
            setCredits(credits.map(c => 
                c.id === editingId ? {
                    ...c,
                    organismePreteur: formData.organismePreteur,
                    typeCredit: formData.typeCredit,
                    plafondCredit: parseFloat(formData.plafondCredit) || 0,
                    montantUtilise: parseFloat(formData.montantUtilise) || 0,
                    dateOuverture: formData.dateOuverture,
                    montantMinimumARembourser: parseFloat(formData.montantMinimumARembourser) || 0,
                    statutCredit: formData.statutCredit,
                    garantiesFournies: formData.garantiesFournies
                } : c
            ));
            setEditingId(null);
        } else {
            const newCredit = {
                id: credits.length > 0 ? Math.max(...credits.map(c => c.id)) + 1 : 1,
                organismePreteur: formData.organismePreteur,
                typeCredit: formData.typeCredit,
                plafondCredit: parseFloat(formData.plafondCredit) || 0,
                montantUtilise: parseFloat(formData.montantUtilise) || 0,
                dateOuverture: formData.dateOuverture,
                montantMinimumARembourser: parseFloat(formData.montantMinimumARembourser) || 0,
                statutCredit: formData.statutCredit,
                garantiesFournies: formData.garantiesFournies
            };
            setCredits([...credits, newCredit]);
        }

        setShowForm(false);
        setFormData({
            organismePreteur: "",
            typeCredit: "Consommation",
            plafondCredit: "",
            montantUtilise: "",
            dateOuverture: "",
            montantMinimumARembourser: "",
            statutCredit: "Actif",
            garantiesFournies: ""
        });
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Gestion des Crédits</h1>
                <p className="text-gray-500">Chargement...</p>
            </div>
        );
    }

    if (credits.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Gestion des Crédits</h1>
                <p className="text-gray-500">Aucun crédit trouvé.</p>
            </div>
        );
    }

    const totalPlafond = credits.reduce((sum, credit) => sum + (credit.plafondCredit || 0), 0);
    const totalUtilise = credits.reduce((sum, credit) => sum + (credit.montantUtilise || 0), 0);
    const tauxUtilisation = totalPlafond > 0 ? (totalUtilise / totalPlafond * 100) : 0;

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer ce crédit ?"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Gestion des Crédits</h1>
                <button 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({
                            organismePreteur: "",
                            typeCredit: "Consommation",
                            plafondCredit: "",
                            montantUtilise: "",
                            dateOuverture: "",
                            montantMinimumARembourser: "",
                            statutCredit: "Actif",
                            garantiesFournies: ""
                        });
                        setShowForm(true);
                    }}
                >
                    <Plus size={20} />
                    <span>Ajouter</span>
                </button>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[200] p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                            <h2 className="text-xl font-bold">{editingId ? 'Modifier le Crédit' : 'Ajouter un Crédit'}</h2>
                            <button onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                            }} className="text-gray-500 hover:text-gray-700">
                                <X size={24} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Organisme Prêteur *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.organismePreteur}
                                        onChange={(e) => setFormData({...formData, organismePreteur: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Attijariwafa Bank"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type de Crédit *</label>
                                    <select
                                        required
                                        value={formData.typeCredit}
                                        onChange={(e) => setFormData({...formData, typeCredit: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Consommation">Consommation</option>
                                        <option value="Personnel">Personnel</option>
                                        <option value="Immobilier">Immobilier</option>
                                        <option value="Auto">Auto</option>
                                        <option value="Entreprise">Entreprise</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Plafond Crédit (DH) *</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.plafondCredit}
                                        onChange={(e) => setFormData({...formData, plafondCredit: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Montant Utilisé (DH)</label>
                                    <input
                                        type="number"
                                        value={formData.montantUtilise}
                                        onChange={(e) => setFormData({...formData, montantUtilise: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Ouverture</label>
                                    <input
                                        type="date"
                                        value={formData.dateOuverture}
                                        onChange={(e) => setFormData({...formData, dateOuverture: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Montant Min. à Rembourser (DH)</label>
                                    <input
                                        type="number"
                                        value={formData.montantMinimumARembourser}
                                        onChange={(e) => setFormData({...formData, montantMinimumARembourser: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
                                    <select
                                        required
                                        value={formData.statutCredit}
                                        onChange={(e) => setFormData({...formData, statutCredit: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Actif">Actif</option>
                                        <option value="Clôturé">Clôturé</option>
                                        <option value="Suspendu">Suspendu</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Garanties Fournies</label>
                                    <textarea
                                        value={formData.garantiesFournies}
                                        onChange={(e) => setFormData({...formData, garantiesFournies: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={2}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    Enregistrer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="mb-4 flex items-center gap-2 max-w-md">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Filtrer par organisme prêteur"
                        value={filterOrganisme}
                        onChange={(e) => setFilterOrganisme(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-500 rounded-lg shadow-lg p-4 text-white">
                    <h2 className="text-sm font-semibold mb-2 opacity-90">Plafond Total</h2>
                    <p className="text-2xl font-bold">{totalPlafond.toLocaleString()} DH</p>
                </div>
                <div className="rounded-lg shadow-lg p-4 text-white" style={{backgroundColor: '#ffcf06'}}>
                    <h2 className="text-sm font-semibold mb-2 opacity-90">Montant Utilisé</h2>
                    <p className="text-2xl font-bold">{totalUtilise.toLocaleString()} DH</p>
                </div>
                <div className="bg-purple-500 rounded-lg shadow-lg p-4 text-white">
                    <h2 className="text-sm font-semibold mb-2 opacity-90">Taux d'Utilisation</h2>
                    <p className="text-2xl font-bold">{tauxUtilisation.toFixed(1)}%</p>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Organisme Prêteur</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Plafond</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Montant Utilisé</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Date Ouverture</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Min. à Rembourser</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Statut</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Garanties</th>
                            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredCredits.map((credit: any, index: number) => {
                            const tauxUtilise = credit.plafondCredit > 0 ? (credit.montantUtilise / credit.plafondCredit * 100) : 0;
                            return (
                                <tr key={credit.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{credit.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{credit.organismePreteur || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                            {credit.typeCredit || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                                        {credit.plafondCredit ? credit.plafondCredit.toLocaleString() : '0'} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-orange-600">
                                                {credit.montantUtilise ? credit.montantUtilise.toLocaleString() : '0'} DH
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                ({tauxUtilise.toFixed(1)}%)
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{credit.dateOuverture || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {credit.montantMinimumARembourser ? credit.montantMinimumARembourser.toLocaleString() : '0'} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            credit.statutCredit === 'Actif' 
                                                ? 'bg-green-100 text-green-800' 
                                                : credit.statutCredit === 'Clôturé'
                                                ? 'bg-gray-100 text-gray-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {credit.statutCredit || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-700 max-w-xs">{credit.garantiesFournies || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        <div className="flex justify-center gap-3">
                                            <span 
                                                onClick={() => handleEdit(credit)}
                                                className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                            >
                                                <Pencil size={18} />
                                            </span>
                                            <span 
                                                onClick={() => handleDelete(credit.id)}
                                                className="text-red-600 hover:text-red-700 cursor-pointer transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}