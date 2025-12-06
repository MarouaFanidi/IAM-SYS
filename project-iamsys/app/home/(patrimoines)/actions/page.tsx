'use client'

import { Plus, Search, X, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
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

export default function TableauActions() {
    const [actions, setActions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterEntreprise, setFilterEntreprise] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        entreprise: "",
        symbole: "",
        quantite: "",
        prixAchat: "",
        prixActuel: "",
        dateAchat: ""
    });

    useEffect(() => {
        const fetchActions = async () => {
            try {
                const response = await fetch('http://localhost:5000/actions');
                const data = await response.json();
                console.log('Data received:', data);
                setActions(data);
            } catch (error) {
                console.error('Error fetching actions:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchActions();
    }, []);

    const filteredActions = actions.filter(action => 
        filterEntreprise === "" || action.entreprise?.toLowerCase().includes(filterEntreprise.toLowerCase())
    );

    // Pagination
    const totalPages = Math.ceil(filteredActions.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentActions = filteredActions.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
    };

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        if (deleteId !== null) {
            setActions(actions.filter(a => a.id !== deleteId));
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleEdit = (action: any) => {
        setFormData({
            entreprise: action.entreprise || "",
            symbole: action.symbole || "",
            quantite: action.quantite?.toString() || "",
            prixAchat: action.prixAchat?.toString() || "",
            prixActuel: action.prixActuel?.toString() || "",
            dateAchat: action.dateAchat || ""
        });
        setEditingId(action.id);
        setShowForm(true);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId !== null) {
            // Modifier une action existante
            setActions(actions.map(a => 
                a.id === editingId ? {
                    ...a,
                    entreprise: formData.entreprise,
                    symbole: formData.symbole,
                    quantite: parseInt(formData.quantite) || 0,
                    prixAchat: parseFloat(formData.prixAchat) || 0,
                    prixActuel: parseFloat(formData.prixActuel) || 0,
                    dateAchat: formData.dateAchat
                } : a
            ));
            setEditingId(null);
        } else {
            // Ajouter une nouvelle action
            const newAction = {
                id: actions.length > 0 ? Math.max(...actions.map(a => a.id)) + 1 : 1,
                entreprise: formData.entreprise,
                symbole: formData.symbole,
                quantite: parseInt(formData.quantite) || 0,
                prixAchat: parseFloat(formData.prixAchat) || 0,
                prixActuel: parseFloat(formData.prixActuel) || 0,
                dateAchat: formData.dateAchat
            };
            setActions([...actions, newAction]);
        }

        setShowForm(false);
        setFormData({
            entreprise: "",
            symbole: "",
            quantite: "",
            prixAchat: "",
            prixActuel: "",
            dateAchat: ""
        });
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Liste des Actions</h1>
                <p className="text-gray-500">Chargement...</p>
            </div>
        );
    }

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer cette action ?"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Liste des Actions</h1>
                <button 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({
                            entreprise: "",
                            symbole: "",
                            quantite: "",
                            prixAchat: "",
                            prixActuel: "",
                            dateAchat: ""
                        });
                        setShowForm(true);
                    }}
                >
                    <Plus size={20} />
                    Ajouter une Action
                </button>
            </div>

            {/* Modal formulaire */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-gray-800">
                                {editingId !== null ? 'Modifier l\'action' : 'Ajouter une action'}
                            </h2>
                            <button 
                                onClick={() => setShowForm(false)}
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Entreprise *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.entreprise}
                                        onChange={(e) => setFormData({...formData, entreprise: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Symbole *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.symbole}
                                        onChange={(e) => setFormData({...formData, symbole: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Quantité *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.quantite}
                                        onChange={(e) => setFormData({...formData, quantite: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Prix d'Achat (DH) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.prixAchat}
                                        onChange={(e) => setFormData({...formData, prixAchat: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Prix Actuel (DH) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.prixActuel}
                                        onChange={(e) => setFormData({...formData, prixActuel: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Date d'Achat *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.dateAchat}
                                        onChange={(e) => setFormData({...formData, dateAchat: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    {editingId !== null ? 'Modifier' : 'Enregistrer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Filtrer par entreprise..."
                        value={filterEntreprise}
                        onChange={(e) => setFilterEntreprise(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Entreprise
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Symbole
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Quantité
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Prix Achat
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Prix Actuel
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Valeur Totale
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Gain/Perte
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Date Achat
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {currentActions.map((action, index) => {
                            const valeurTotale = (action.prixActuel || 0) * (action.quantite || 0);
                            const gainPerte = ((action.prixActuel || 0) - (action.prixAchat || 0)) * (action.quantite || 0);
                            const pourcentage = action.prixAchat ? ((action.prixActuel - action.prixAchat) / action.prixAchat * 100) : 0;
                            
                            return (
                                <tr key={action.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {action.id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {action.entreprise || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                            {action.symbole || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {action.quantite || 0}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {action.prixAchat ? action.prixAchat.toLocaleString() : '0'} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                                        {action.prixActuel ? action.prixActuel.toLocaleString() : '0'} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-purple-600">
                                        {valeurTotale.toLocaleString()} DH
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <div className="flex flex-col">
                                            <span className={`font-semibold ${gainPerte >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {gainPerte >= 0 ? '+' : ''}{gainPerte.toLocaleString()} DH
                                            </span>
                                            <span className={`text-xs ${gainPerte >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                ({pourcentage >= 0 ? '+' : ''}{pourcentage.toFixed(2)}%)
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                        {action.dateAchat || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        <div className="flex justify-center gap-3">
                                            <span 
                                                onClick={() => handleEdit(action)}
                                                className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                            >
                                                <Pencil size={18} />
                                            </span>
                                            <span 
                                                onClick={() => handleDelete(action.id)}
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

            {/* Pagination */}
            {totalPages >= 1 && (
                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm text-gray-600">
                        Page {currentPage} sur {totalPages} ({filteredActions.length} résultats)
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`flex items-center gap-1 px-3 py-2 rounded-md border transition-colors ${
                                currentPage === 1
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                            }`}
                        >
                            <ChevronLeft size={18} />
                            Précédent
                        </button>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`px-3 py-2 rounded-md border transition-colors ${
                                    currentPage === page
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                                }`}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`flex items-center gap-1 px-3 py-2 rounded-md border transition-colors ${
                                currentPage === totalPages
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-300'
                            }`}
                        >
                            Suivant
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}