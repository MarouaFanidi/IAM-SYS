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

export default function TableauTerrains() {
    const [terrains, setTerrains] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        typeTerrain: "résidentiel",
        usageActuel: "non construit",
        dateAcquisition: "",
        valeurAcquisition: "",
        valeurActuelle: ""
    });

    useEffect(() => {
        const fetchTerrains = async () => {
            try {
                const response = await fetch('http://localhost:5000/terrains');
                const data = await response.json();
                console.log('Data received:', data);
                setTerrains(data);
            } catch (error) {
                console.error('Error fetching terrains:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTerrains();
    }, []);

    const filteredTerrains = terrains.filter(terrain => 
        filterType === "" || terrain.typeTerrain?.toLowerCase().includes(filterType.toLowerCase())
    );

    // Pagination
    const totalPages = Math.ceil(filteredTerrains.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTerrains = filteredTerrains.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
    };

    const handleDelete = (id: number) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        if (deleteId !== null) {
            setTerrains(terrains.filter(t => t.id !== deleteId));
            setShowConfirm(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setDeleteId(null);
    };

    const handleEdit = (terrain: any) => {
        setFormData({
            typeTerrain: terrain.typeTerrain || "résidentiel",
            usageActuel: terrain.usageActuel || "non construit",
            dateAcquisition: terrain.dateAcquisition || "",
            valeurAcquisition: terrain.valeurAcquisition?.toString() || "",
            valeurActuelle: terrain.valeurActuelle?.toString() || ""
        });
        setEditingId(terrain.id);
        setShowForm(true);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId !== null) {
            // Modifier un terrain existant
            setTerrains(terrains.map(t => 
                t.id === editingId ? {
                    ...t,
                    typeTerrain: formData.typeTerrain,
                    usageActuel: formData.usageActuel,
                    dateAcquisition: formData.dateAcquisition,
                    valeurAcquisition: parseInt(formData.valeurAcquisition) || 0,
                    valeurActuelle: parseInt(formData.valeurActuelle) || 0
                } : t
            ));
            setEditingId(null);
        } else {
            // Ajouter un nouveau terrain
            const newTerrain = {
                id: terrains.length > 0 ? Math.max(...terrains.map(t => t.id)) + 1 : 1,
                typeTerrain: formData.typeTerrain,
                usageActuel: formData.usageActuel,
                dateAcquisition: formData.dateAcquisition,
                valeurAcquisition: parseInt(formData.valeurAcquisition) || 0,
                valeurActuelle: parseInt(formData.valeurActuelle) || 0
            };
            setTerrains([...terrains, newTerrain]);
        }

        setShowForm(false);
        setFormData({
            typeTerrain: "résidentiel",
            usageActuel: "non construit",
            dateAcquisition: "",
            valeurAcquisition: "",
            valeurActuelle: ""
        });
    };

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Liste des Terrains</h1>
                <p className="text-gray-500">Chargement...</p>
            </div>
        );
    }

    if (terrains.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Liste des Terrains</h1>
                <p className="text-gray-500">Aucun terrain trouvé.</p>
            </div>
        );
    }

    return (
        <div>
            {/* Modal de confirmation */}
            {showConfirm && (
                <ConfirmModal
                    message="Êtes-vous sûr de vouloir supprimer ce terrain ?"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Liste des Terrains</h1>
                <button 
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({
                            typeTerrain: "résidentiel",
                            usageActuel: "non construit",
                            dateAcquisition: "",
                            valeurAcquisition: "",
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
                            <h2 className="text-xl font-bold">{editingId ? 'Modifier le Terrain' : 'Ajouter un Terrain'}</h2>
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Type Terrain *</label>
                                    <select
                                        required
                                        value={formData.typeTerrain}
                                        onChange={(e) => setFormData({...formData, typeTerrain: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="résidentiel">Résidentiel</option>
                                        <option value="commercial">Commercial</option>
                                        <option value="terrain nu">Terrain nu</option>
                                        <option value="agricole">Agricole</option>
                                        <option value="industriel">Industriel</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Usage Actuel *</label>
                                    <select
                                        required
                                        value={formData.usageActuel}
                                        onChange={(e) => setFormData({...formData, usageActuel: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="construit">Construit</option>
                                        <option value="non construit">Non construit</option>
                                        <option value="en construction">En construction</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Acquisition</label>
                                    <input
                                        type="date"
                                        value={formData.dateAcquisition}
                                        onChange={(e) => setFormData({...formData, dateAcquisition: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Valeur Acquisition (DH)</label>
                                    <input
                                        type="number"
                                        value={formData.valeurAcquisition}
                                        onChange={(e) => setFormData({...formData, valeurAcquisition: e.target.value})}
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
                        placeholder="Filtrer par type (résidentiel, commercial, etc.)"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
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
                                Type Terrain
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Usage Actuel
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Date Acquisition
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                                Valeur Acquisition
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
                        {currentTerrains.map((terrain: any, index: number) => (
                            <tr key={terrain.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {terrain.id}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        terrain.typeTerrain === 'résidentiel' 
                                            ? 'bg-blue-100 text-blue-800' 
                                            : terrain.typeTerrain === 'commercial'
                                            ? 'bg-purple-100 text-purple-800'
                                            : 'bg-green-100 text-green-800'
                                    }`}>
                                        {terrain.typeTerrain || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        terrain.usageActuel === 'construit' 
                                            ? 'bg-green-100 text-green-800' 
                                            : terrain.usageActuel === 'en construction'
                                            ? 'bg-yellow-100 text-yellow-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {terrain.usageActuel || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                    {terrain.dateAcquisition || 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                                    {terrain.valeurAcquisition ? terrain.valeurAcquisition.toLocaleString() : '0'} DH
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                                    {terrain.valeurActuelle ? terrain.valeurActuelle.toLocaleString() : '0'} DH
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                    <div className="flex justify-center gap-3">
                                        <span 
                                            onClick={() => handleEdit(terrain)}
                                            className="text-yellow-600 hover:text-yellow-700 cursor-pointer transition-colors"
                                        >
                                            <Pencil size={18} />
                                        </span>
                                        <span 
                                            onClick={() => handleDelete(terrain.id)}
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
                        Page {currentPage} sur {totalPages} ({filteredTerrains.length} résultats)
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