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

export default function TableauCompteBancaire() {
    const [comptes, setComptes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterBanque, setFilterBanque] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        banque: "",
        typeCompte: "Courant",
        solde: "",
        devise: "MAD"
    });

    useEffect(() => {
        const fetchComptes = async () => {
            try {
                const response = await fetch('http://localhost:5000/comptesBancaires');
                const data = await response.json();
                console.log('Data received:', data);
                setComptes(data);
            } catch (error) {
                console.error('Error fetching comptes:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchComptes();
    }, []);

    const filteredComptes = comptes.filter(compte => 
        filterBanque === "" || compte.banque?.toLowerCase().includes(filterBanque.toLowerCase())
    );

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        if (deleteId !== null) {
            setComptes(comptes.filter(c => c.id !== deleteId));
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleEdit = (compte: any) => {
        setFormData({
            banque: compte.banque || "",
            typeCompte: compte.typeCompte || "Courant",
            solde: compte.solde?.toString() || "",
            devise: compte.devise || "MAD"
        });
        setEditingId(compte.id);
        setShowForm(true);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId !== null) {
            // Modifier un compte existant
            setComptes(comptes.map(c => 
                c.id === editingId ? {
                    ...c,
                    banque: formData.banque,
                    typeCompte: formData.typeCompte,
                    solde: parseFloat(formData.solde) || 0,
                    devise: formData.devise
                } : c
            ));
            setEditingId(null);
        } else {
            // Ajouter un nouveau compte
            const newCompte = {
                id: comptes.length > 0 ? Math.max(...comptes.map(c => c.id)) + 1 : 1,
                banque: formData.banque,
                typeCompte: formData.typeCompte,
                solde: parseFloat(formData.solde) || 0,
                devise: formData.devise
            };
            setComptes([...comptes, newCompte]);
        }

        setShowForm(false);
        setFormData({
            banque: "",
            typeCompte: "Courant",
            solde: "",
            devise: "MAD"
        });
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

    // Calculer le total de tous les soldes
    const totalSolde = comptes.reduce((sum, compte) => sum + (compte.solde || 0), 0);

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer ce compte bancaire ?"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Comptes Bancaires</h1>
                <button 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({
                            banque: "",
                            typeCompte: "Courant",
                            solde: "",
                            devise: "MAD"
                        });
                        setShowForm(true);
                    }}
                >
                    <Plus size={20} />
                    <span>Ajouter</span>
                </button>
            </div>

            {/* Formulaire d'ajout */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[200] p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                            <h2 className="text-xl font-bold">{editingId ? 'Modifier le Compte' : 'Ajouter un Compte'}</h2>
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Banque *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.banque}
                                        onChange={(e) => setFormData({...formData, banque: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="BMCE Bank, Attijariwafa Bank, etc."
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type de Compte *</label>
                                    <select
                                        required
                                        value={formData.typeCompte}
                                        onChange={(e) => setFormData({...formData, typeCompte: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Courant">Courant</option>
                                        <option value="Épargne">Épargne</option>
                                        <option value="Professionnel">Professionnel</option>
                                        <option value="Dépôt à terme">Dépôt à terme</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Solde *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.solde}
                                        onChange={(e) => setFormData({...formData, solde: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Devise *</label>
                                    <select
                                        required
                                        value={formData.devise}
                                        onChange={(e) => setFormData({...formData, devise: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="MAD">MAD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="USD">USD</option>
                                    </select>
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
                        placeholder="Filtrer par banque (BMCE Bank, etc.)"
                        value={filterBanque}
                        onChange={(e) => setFilterBanque(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Card de résumé */}
            <div className="mb-6 bg-gradient-to-r from-blue-700 to-purple-600 rounded-lg shadow-lg p-4 text-white">
                <h2 className="text-lg font-semibold mb-2">Solde Total</h2>
                <p className="text-3xl font-bold">{totalSolde.toLocaleString()} DH</p>
                <p className="text-sm opacity-90 mt-1">{comptes.length} compte(s) bancaire(s)</p>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Banque
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Type de Compte
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Solde
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Devise
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredComptes.map((compte: any, index: number) => (
                            <tr key={compte.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {compte.id}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {compte.banque || 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        compte.typeCompte === 'Courant' 
                                            ? 'bg-blue-100 text-blue-800' 
                                            : compte.typeCompte === 'Épargne'
                                            ? 'bg-green-100 text-green-800'
                                            : compte.typeCompte === 'Professionnel'
                                            ? 'bg-purple-100 text-purple-800'
                                            : 'bg-orange-100 text-orange-800'
                                    }`}>
                                        {compte.typeCompte || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                                    {compte.solde ? compte.solde.toLocaleString() : '0'} {compte.devise}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                                        {compte.devise || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                    <div className="flex justify-center gap-3">
                                        <span 
                                            onClick={() => handleEdit(compte)}
                                            className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                        >
                                            <Pencil size={18} />
                                        </span>
                                        <span 
                                            onClick={() => handleDelete(compte.id)}
                                            className="text-red-600 hover:text-red-700 cursor-pointer transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}