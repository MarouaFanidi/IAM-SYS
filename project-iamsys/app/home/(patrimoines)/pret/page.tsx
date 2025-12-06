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

export default function TableauPret() {
    const [prets, setPrets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterBeneficiaire, setFilterBeneficiaire] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        beneficiaire: "",
        montant: "",
        montantRestant: "",
        dateDebut: "",
        dateEcheance: "",
        dureeMois: "",
        mensualite: "",
        dateDernierPaiement: "",
        statut: "actif",
        notes: ""
    });

    useEffect(() => {
        const fetchPrets = async () => {
            try {
                const response = await fetch('http://localhost:5000/prets');
                const data = await response.json();
                console.log('Data received:', data);
                setPrets(data);
            } catch (error) {
                console.error('Error fetching prets:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPrets();
    }, []);

    const filteredPrets = prets.filter(pret => 
        filterBeneficiaire === "" || pret.beneficiaire?.toLowerCase().includes(filterBeneficiaire.toLowerCase())
    );

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        if (deleteId !== null) {
            setPrets(prets.filter(p => p.id !== deleteId));
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleEdit = (pret: any) => {
        setFormData({
            beneficiaire: pret.beneficiaire || "",
            montant: pret.montant?.toString() || "",
            montantRestant: pret.montantRestant?.toString() || "",
            dateDebut: pret.dateDebut || "",
            dateEcheance: pret.dateEcheance || "",
            dureeMois: pret.dureeMois?.toString() || "",
            mensualite: pret.mensualite?.toString() || "",
            dateDernierPaiement: pret.dateDernierPaiement || "",
            statut: pret.statut || "actif",
            notes: pret.notes || ""
        });
        setEditingId(pret.id);
        setShowForm(true);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId !== null) {
            setPrets(prets.map(p => 
                p.id === editingId ? {
                    ...p,
                    beneficiaire: formData.beneficiaire,
                    montant: parseFloat(formData.montant) || 0,
                    montantRestant: parseFloat(formData.montantRestant) || 0,
                    dateDebut: formData.dateDebut,
                    dateEcheance: formData.dateEcheance,
                    dureeMois: parseInt(formData.dureeMois) || 0,
                    mensualite: parseFloat(formData.mensualite) || 0,
                    dateDernierPaiement: formData.dateDernierPaiement,
                    statut: formData.statut,
                    notes: formData.notes
                } : p
            ));
            setEditingId(null);
        } else {
            const newPret = {
                id: prets.length > 0 ? Math.max(...prets.map(p => p.id)) + 1 : 1,
                beneficiaire: formData.beneficiaire,
                montant: parseFloat(formData.montant) || 0,
                montantRestant: parseFloat(formData.montantRestant) || 0,
                dateDebut: formData.dateDebut,
                dateEcheance: formData.dateEcheance,
                dureeMois: parseInt(formData.dureeMois) || 0,
                mensualite: parseFloat(formData.mensualite) || 0,
                dateDernierPaiement: formData.dateDernierPaiement,
                statut: formData.statut,
                notes: formData.notes
            };
            setPrets([...prets, newPret]);
        }

        setShowForm(false);
        setFormData({
            beneficiaire: "",
            montant: "",
            montantRestant: "",
            dateDebut: "",
            dateEcheance: "",
            dureeMois: "",
            mensualite: "",
            dateDernierPaiement: "",
            statut: "actif",
            notes: ""
        });
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Gestion des Prêts</h1>
                <p className="text-gray-500">Chargement...</p>
            </div>
        );
    }

    if (prets.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Gestion des Prêts</h1>
                <p className="text-gray-500">Aucun prêt trouvé.</p>
            </div>
        );
    }

    const totalPrete = prets.reduce((sum, pret) => sum + (pret.montant || 0), 0);
    const totalRestant = prets.reduce((sum, pret) => sum + (pret.montantRestant || 0), 0);
    const totalRembourse = totalPrete - totalRestant;

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer ce prêt ?"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Gestion des Prêts</h1>
                <button 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({
                            beneficiaire: "",
                            montant: "",
                            montantRestant: "",
                            dateDebut: "",
                            dateEcheance: "",
                            dureeMois: "",
                            mensualite: "",
                            dateDernierPaiement: "",
                            statut: "actif",
                            notes: ""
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
                            <h2 className="text-xl font-bold">{editingId ? 'Modifier le Prêt' : 'Ajouter un Prêt'}</h2>
                            <button onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                            }} className="text-gray-500 hover:text-gray-700">
                                <X size={24} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bénéficiaire *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.beneficiaire}
                                        onChange={(e) => setFormData({...formData, beneficiaire: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Ahmed Alami"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Montant (DH) *</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.montant}
                                        onChange={(e) => setFormData({...formData, montant: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Montant Restant (DH) *</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.montantRestant}
                                        onChange={(e) => setFormData({...formData, montantRestant: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Début</label>
                                    <input
                                        type="date"
                                        value={formData.dateDebut}
                                        onChange={(e) => setFormData({...formData, dateDebut: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Échéance</label>
                                    <input
                                        type="date"
                                        value={formData.dateEcheance}
                                        onChange={(e) => setFormData({...formData, dateEcheance: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Durée (Mois)</label>
                                    <input
                                        type="number"
                                        value={formData.dureeMois}
                                        onChange={(e) => setFormData({...formData, dureeMois: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mensualité (DH)</label>
                                    <input
                                        type="number"
                                        value={formData.mensualite}
                                        onChange={(e) => setFormData({...formData, mensualite: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Dernier Paiement</label>
                                    <input
                                        type="date"
                                        value={formData.dateDernierPaiement}
                                        onChange={(e) => setFormData({...formData, dateDernierPaiement: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Statut *</label>
                                    <select
                                        required
                                        value={formData.statut}
                                        onChange={(e) => setFormData({...formData, statut: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="actif">Actif</option>
                                        <option value="remboursé">Remboursé</option>
                                        <option value="en retard">En retard</option>
                                        <option value="annulé">Annulé</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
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
                        placeholder="Filtrer par bénéficiaire"
                        value={filterBeneficiaire}
                        onChange={(e) => setFilterBeneficiaire(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-500 rounded-lg shadow-lg p-6 text-white">
                    <h2 className="text-sm font-semibold mb-2 opacity-90">Total Prêté</h2>
                    <p className="text-2xl font-bold">{totalPrete.toLocaleString()} DH</p>
                </div>
                <div className="rounded-lg shadow-lg p-6 text-white" style={{backgroundColor: '#ffcf06'}}>
                    <h2 className="text-sm font-semibold mb-2 opacity-90">Montant Restant</h2>
                    <p className="text-2xl font-bold">{totalRestant.toLocaleString()} DH</p>
                </div>
                <div className="bg-purple-500  rounded-lg shadow-lg p-6 text-white">
                    <h2 className="text-sm font-semibold mb-2 opacity-90">Total Remboursé</h2>
                    <p className="text-2xl font-bold">{totalRembourse.toLocaleString()} DH</p>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Bénéficiaire</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Montant</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Montant Restant</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Date Début</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Date Échéance</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Durée</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Mensualité</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Dernier Paiement</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Statut</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Notes</th>
                            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredPrets.map((pret: any, index: number) => {
                            const pourcentageRembourse = pret.montant > 0 ? ((pret.montant - pret.montantRestant) / pret.montant * 100) : 0;
                            return (
                                <tr key={pret.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{pret.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{pret.beneficiaire || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                                        {pret.montant ? pret.montant.toLocaleString() : '0'} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-orange-600">
                                                {pret.montantRestant ? pret.montantRestant.toLocaleString() : '0'} DH
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                {pourcentageRembourse.toFixed(1)}% remboursé
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{pret.dateDebut || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{pret.dateEcheance || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{pret.dureeMois || '0'} mois</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {pret.mensualite ? pret.mensualite.toLocaleString() : '0'} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{pret.dateDernierPaiement || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            pret.statut === 'actif' 
                                                ? 'bg-green-100 text-green-800' 
                                                : pret.statut === 'remboursé'
                                                ? 'bg-blue-100 text-blue-800'
                                                : pret.statut === 'en retard'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {pret.statut || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-700 max-w-xs">{pret.notes || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        <div className="flex justify-center gap-3">
                                            <span 
                                                onClick={() => handleEdit(pret)}
                                                className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                            >
                                                <Pencil size={18} />
                                            </span>
                                            <span 
                                                onClick={() => handleDelete(pret.id)}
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