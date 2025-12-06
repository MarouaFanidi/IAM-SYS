'use client'

import { useEffect, useState } from 'react';
import { Building2, MapPin, Car, Briefcase, TrendingUp, Wallet, CreditCard, Banknote } from 'lucide-react';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        batiments: { count: 0, valeur: 0 },
        terrains: { count: 0, valeur: 0 },
        voitures: { count: 0, valeur: 0 },
        projetsEntreprise: { count: 0, investissement: 0 },
        projetsAgricole: { count: 0, investissement: 0 },
        actions: { count: 0, valeur: 0, gain: 0 },
        comptes: { count: 0, solde: 0 },
        credits: { count: 0, plafond: 0, utilise: 0 },
        prets: { count: 0, total: 0, restant: 0 }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [batiments, terrains, voitures, projetsE, projetsA, actions, comptes, credits, prets] = await Promise.all([
                    fetch('http://localhost:5000/batiments').then(r => r.json()),
                    fetch('http://localhost:5000/terrains').then(r => r.json()),
                    fetch('http://localhost:5000/voitures').then(r => r.json()),
                    fetch('http://localhost:5000/projetEntreprise').then(r => r.json()),
                    fetch('http://localhost:5000/projetAgricole').then(r => r.json()),
                    fetch('http://localhost:5000/actions').then(r => r.json()),
                    fetch('http://localhost:5000/comptesBancaires').then(r => r.json()),
                    fetch('http://localhost:5000/credits').then(r => r.json()),
                    fetch('http://localhost:5000/prets').then(r => r.json())
                ]);

                const totalValeurBatiments = batiments.reduce((sum: number, b: any) => sum + (b.valeurActuelle || 0), 0);
                const totalValeurTerrains = terrains.reduce((sum: number, t: any) => sum + (t.valeurActuelle || 0), 0);
                const totalValeurVoitures = voitures.reduce((sum: number, v: any) => sum + (v.valeurActuelle || 0), 0);
                const totalInvestE = projetsE.reduce((sum: number, p: any) => sum + (p.investissement || 0), 0);
                const totalInvestA = projetsA.reduce((sum: number, p: any) => sum + (p.investissement || 0), 0);
                
                const totalValeurActions = actions.reduce((sum: number, a: any) => sum + ((a.prixActuel || 0) * (a.quantite || 0)), 0);
                const totalGainActions = actions.reduce((sum: number, a: any) => {
                    return sum + (((a.prixActuel || 0) - (a.prixAchat || 0)) * (a.quantite || 0));
                }, 0);

                const totalSoldeComptes = comptes.reduce((sum: number, c: any) => sum + (c.solde || 0), 0);
                const totalPlafondCredits = credits.reduce((sum: number, c: any) => sum + (c.plafondCredit || 0), 0);
                const totalUtiliseCredits = credits.reduce((sum: number, c: any) => sum + (c.montantUtilise || 0), 0);
                const totalPrets = prets.reduce((sum: number, p: any) => sum + (p.montant || 0), 0);
                const totalRestantPrets = prets.reduce((sum: number, p: any) => sum + (p.montantRestant || 0), 0);

                setStats({
                    batiments: { count: batiments.length, valeur: totalValeurBatiments },
                    terrains: { count: terrains.length, valeur: totalValeurTerrains },
                    voitures: { count: voitures.length, valeur: totalValeurVoitures },
                    projetsEntreprise: { count: projetsE.length, investissement: totalInvestE },
                    projetsAgricole: { count: projetsA.length, investissement: totalInvestA },
                    actions: { count: actions.length, valeur: totalValeurActions, gain: totalGainActions },
                    comptes: { count: comptes.length, solde: totalSoldeComptes },
                    credits: { count: credits.length, plafond: totalPlafondCredits, utilise: totalUtiliseCredits },
                    prets: { count: prets.length, total: totalPrets, restant: totalRestantPrets }
                });
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, []);

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-3xl font-bold mb-6">Tableau de Bord</h1>
                <p className="text-gray-500">Chargement des données...</p>
            </div>
        );
    }

    const totalPatrimoine = stats.batiments.valeur + stats.terrains.valeur + stats.voitures.valeur + stats.actions.valeur;
    const totalInvestissements = stats.projetsEntreprise.investissement + stats.projetsAgricole.investissement;

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Tableau de Bord</h1>
                <p className="text-gray-600">Vue d'ensemble de votre patrimoine</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                    <h3 className="text-sm font-semibold mb-2 opacity-90">Patrimoine Total</h3>
                    <p className="text-3xl font-bold">{totalPatrimoine.toLocaleString()} DH</p>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                    <h3 className="text-sm font-semibold mb-2 opacity-90">Investissements</h3>
                    <p className="text-3xl font-bold">{totalInvestissements.toLocaleString()} DH</p>
                </div>
                <div className={`bg-gradient-to-br ${stats.actions.gain >= 0 ? 'from-emerald-500 to-emerald-600' : 'from-red-500 to-red-600'} rounded-lg shadow-lg p-6 text-white`}>
                    <h3 className="text-sm font-semibold mb-2 opacity-90">Gain/Perte Actions</h3>
                    <p className="text-3xl font-bold">{stats.actions.gain >= 0 ? '+' : ''}{stats.actions.gain.toLocaleString()} DH</p>
                </div>
            </div>

            {/* Patrimoines Section */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4">Patrimoines</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <Building2 className="text-blue-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.batiments.count} Bâtiments</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Bâtiments</h3>
                        <p className="text-2xl font-bold text-blue-600">{stats.batiments.valeur.toLocaleString()} DH</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <MapPin className="text-green-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.terrains.count} Terrains</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Terrains</h3>
                        <p className="text-2xl font-bold text-green-600">{stats.terrains.valeur.toLocaleString()} DH</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <Car className="text-orange-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.voitures.count} Véhicules</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Véhicules</h3>
                        <p className="text-2xl font-bold text-orange-600">{stats.voitures.valeur.toLocaleString()} DH</p>
                    </div>
                </div>
            </div>

            {/* Projets Section */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4">Projets</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <Briefcase className="text-purple-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.projetsEntreprise.count} Projets</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Projets d'Entreprise</h3>
                        <p className="text-2xl font-bold text-purple-600">{stats.projetsEntreprise.investissement.toLocaleString()} DH</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <Briefcase className="text-lime-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.projetsAgricole.count} Projets</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Projets Agricoles</h3>
                        <p className="text-2xl font-bold text-lime-600">{stats.projetsAgricole.investissement.toLocaleString()} DH</p>
                    </div>
                </div>
            </div>

            {/* Finance Section */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4">Finances</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <TrendingUp className="text-indigo-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.actions.count} Actions</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Actions</h3>
                        <p className="text-2xl font-bold text-indigo-600">{stats.actions.valeur.toLocaleString()} DH</p>
                        <p className={`text-sm mt-2 ${stats.actions.gain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {stats.actions.gain >= 0 ? '+' : ''}{stats.actions.gain.toLocaleString()} DH
                        </p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <Wallet className="text-cyan-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.comptes.count} Comptes</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Comptes Bancaires</h3>
                        <p className="text-2xl font-bold text-cyan-600">{stats.comptes.solde.toLocaleString()} DH</p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <CreditCard className="text-pink-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.credits.count} Crédits</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Crédits</h3>
                        <p className="text-xl font-bold text-pink-600">{stats.credits.utilise.toLocaleString()} / {stats.credits.plafond.toLocaleString()} DH</p>
                        <p className="text-sm text-gray-500 mt-2">
                            {stats.credits.plafond > 0 ? ((stats.credits.utilise / stats.credits.plafond * 100).toFixed(1)) : 0}% utilisé
                        </p>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <Banknote className="text-amber-600" size={32} />
                            <span className="text-sm font-semibold text-gray-500">{stats.prets.count} Prêts</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Prêts</h3>
                        <p className="text-2xl font-bold text-amber-600">{stats.prets.total.toLocaleString()} DH</p>
                        <p className="text-sm text-gray-500 mt-2">
                            Restant: {stats.prets.restant.toLocaleString()} DH
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
