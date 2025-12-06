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

export default function TableauVoitures() {
    const [voitures, setVoitures] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterMarque, setFilterMarque] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        marque: "",
        modele: "",
        etat: "Bon",
        dateAchat: "",
        valeurAchat: "",
        valeurActuelle: ""
    });

    useEffect(() => {
        const fetchVoitures = async () => {
            try {
                const response = await fetch('http://localhost:5000/voitures');
                const data = await response.json();
                console.log('Data received:', data);
                setVoitures(data);
            } catch (error) {
                console.error('Error fetching voitures:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchVoitures();
    }, []);

    const filteredVoitures = voitures.filter(voiture => 
        filterMarque === "" || voiture.marque?.toLowerCase().includes(filterMarque.toLowerCase())
    );

    // Pagination
    const totalPages = Math.ceil(filteredVoitures.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentVoitures = filteredVoitures.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
    };

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        if (deleteId !== null) {
            setVoitures(voitures.filter(v => v.id !== deleteId));
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleEdit = (voiture: any) => {
        setFormData({
            marque: voiture.marque || "",
            modele: voiture.modele || "",
            etat: voiture.etat || "Bon",
            dateAchat: voiture.dateAchat || "",
            valeurAchat: voiture.valeurAchat?.toString() || "",
            valeurActuelle: voiture.valeurActuelle?.toString() || ""
        });
        setEditingId(voiture.id);
        setShowForm(true);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId !== null) {
            // Modifier un véhicule existant
            setVoitures(voitures.map(v => 
                v.id === editingId ? {
                    ...v,
                    marque: formData.marque,
                    modele: formData.modele,
                    etat: formData.etat,
                    dateAchat: formData.dateAchat,
                    valeurAchat: parseInt(formData.valeurAchat) || 0,
                    valeurActuelle: parseInt(formData.valeurActuelle) || 0
                } : v
            ));
            setEditingId(null);
        } else {
            // Ajouter un nouveau véhicule
            const newVoiture = {
                id: voitures.length > 0 ? Math.max(...voitures.map(v => v.id)) + 1 : 1,
                marque: formData.marque,
                modele: formData.modele,
                etat: formData.etat,
                dateAchat: formData.dateAchat,
                valeurAchat: parseInt(formData.valeurAchat) || 0,
                valeurActuelle: parseInt(formData.valeurActuelle) || 0
            };
            setVoitures([...voitures, newVoiture]);
        }

        setShowForm(false);
        setFormData({
            marque: "",
            modele: "",
            etat: "Bon",
            dateAchat: "",
            valeurAchat: "",
            valeurActuelle: ""
        });
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Liste des Véhicules</h1>
                <p className="text-gray-500">Chargement...</p>
            </div>
        );
    }

    if (voitures.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Liste des Véhicules</h1>
                <p className="text-gray-500">Aucun véhicule trouvé.</p>
            </div>
        );
    }

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer ce véhicule ?"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Liste des Véhicules</h1>
                <button 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({
                            marque: "",
                            modele: "",
                            etat: "Bon",
                            dateAchat: "",
                            valeurAchat: "",
                            valeurActuelle: ""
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
                            <h2 className="text-xl font-bold">{editingId ? 'Modifier le Véhicule' : 'Ajouter un Véhicule'}</h2>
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Marque *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.marque}
                                        onChange={(e) => setFormData({...formData, marque: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Toyota, Mercedes, etc."
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Modèle *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.modele}
                                        onChange={(e) => setFormData({...formData, modele: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Corolla, Actros, etc."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">État *</label>
                                    <select
                                        required
                                        value={formData.etat}
                                        onChange={(e) => setFormData({...formData, etat: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Excellent">Excellent</option>
                                        <option value="Bon">Bon</option>
                                        <option value="Moyen">Moyen</option>
                                        <option value="Endommagé">Endommagé</option>
                                        <option value="Mauvais">Mauvais</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Achat</label>
                                    <input
                                        type="date"
                                        value={formData.dateAchat}
                                        onChange={(e) => setFormData({...formData, dateAchat: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Valeur Achat (DH)</label>
                                    <input
                                        type="number"
                                        value={formData.valeurAchat}
                                        onChange={(e) => setFormData({...formData, valeurAchat: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Valeur Actuelle (DH)</label>
                                    <input
                                        type="number"
                                        value={formData.valeurActuelle}
                                        onChange={(e) => setFormData({...formData, valeurActuelle: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        placeholder="Filtrer par marque (Toyota, Mercedes, etc.)"
                        value={filterMarque}
                        onChange={(e) => setFilterMarque(e.target.value)}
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
                                Marque
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Modèle
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                État
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Date Achat
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Valeur Achat
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Valeur Actuelle
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {currentVoitures.map((voiture: any, index: number) => (
                            <tr key={voiture.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {voiture.id}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {voiture.marque || 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    {voiture.modele || 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        voiture.etat === 'Excellent' 
                                            ? 'bg-green-100 text-green-800' 
                                            : voiture.etat === 'Bon'
                                            ? 'bg-blue-100 text-blue-800'
                                            : voiture.etat === 'Moyen'
                                            ? 'bg-yellow-100 text-yellow-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {voiture.etat || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    {voiture.dateAchat || 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                                    {voiture.valeurAchat ? voiture.valeurAchat.toLocaleString() : '0'} DH
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                                    {voiture.valeurActuelle ? voiture.valeurActuelle.toLocaleString() : '0'} DH
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                    <div className="flex justify-center gap-3">
                                        <span 
                                            onClick={() => handleEdit(voiture)}
                                            className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                        >
                                            <Pencil size={18} />
                                        </span>
                                        <span 
                                            onClick={() => handleDelete(voiture.id)}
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

            {/* Pagination */}
            {totalPages >= 1 && (
                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm text-gray-600">
                        Page {currentPage} sur {totalPages} ({filteredVoitures.length} résultats)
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